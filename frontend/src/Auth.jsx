import Landing, { HubLogo } from "./Landing";
import { Portal } from "./Portal";
import React, { useState } from "react";
import { Link, Navigate, useNavigate, useLocation } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { Form } from "./ui";
import { request, demo } from "./api";
import "./auth.css";
const email = [
  "email",
  "Email address",
  "email",
  { autoComplete: "email", placeholder: "you@example.com" },
];
const password = [
  "password",
  "Password",
  "password",
  { autoComplete: "current-password", placeholder: "Enter your password" },
];
const fresh = { minLength: 8, autoComplete: "new-password" };
const pages = {
  login: [
    "Welcome back",
    "Sign in to your LearnHub dashboard.",
    [email, password],
    "Sign in",
  ],
  register: [
    "Create a student account",
    "Sign up to enrol in courses and track your progress.",
    [
      [
        "name",
        "Full name",
        "text",
        {
          maxLength: 100,
          placeholder: "Enter your full name",
          autoComplete: "name",
        },
      ],
      email,
      [
        "password",
        "Password",
        "password",
        {
          ...fresh,
          placeholder: "Create a password",
          hint: "Use at least 8 characters.",
        },
      ],
      [
        "confirmPassword",
        "Confirm password",
        "password",
        { ...fresh, placeholder: "Re-enter your password" },
      ],
    ],
    "Create account",
  ],
  forgot: [
    "Forgot password?",
    "Enter your registered email to receive a six-digit code.",
    [email],
    "Send code",
  ],
  verify: [
    "Verify your email",
    "If your email is registered with LearnHub, you will receive a six-digit verification code.",
    [
      [
        "otp",
        "Verification code",
        "text",
        {
          pattern: "[0-9]{6}",
          inputMode: "numeric",
          maxLength: 6,
          autoComplete: "one-time-code",
        },
      ],
    ],
    "Verify code",
  ],
  reset: [
    "Reset password",
    "Choose a new password of at least eight characters.",
    [
      ["newPassword", "New password", "password", fresh],
      ["repeat", "Confirm password", "password", fresh],
    ],
    "Save new password",
  ],
};
export default function Auth({ login, message }) {
  const nav = useNavigate();
  const { pathname, state } = useLocation();
  const mode = pathname.slice(1);
  const [recovery, setRecovery] = useState({});
  if (!demo && !mode) return <Landing />;
  const Shell = demo ? Portal : Account;
  if (
    !pages[mode] ||
    (mode === "verify" && !recovery.email) ||
    (mode === "reset" && !recovery.resetToken)
  )
    return <Navigate to="/login" replace />;
  const [title, description, fields, button] = pages[mode];
  async function submit(body) {
    if (mode === "login") return login(await request("login", { body }));
    if (mode === "register") {
      const { confirmPassword, ...registration } = body;
      if (registration.password !== confirmPassword)
        throw Error("Passwords do not match.");
      await request("register", { body: registration });
      nav("/login", { state: "Account created. Sign in to continue." });
    }
    if (mode === "forgot") {
      await request("forgot", { body });
      setRecovery({ email: body.email });
      nav("/verify");
    }
    if (mode === "verify") {
      const value = await request("verify", {
        body: { email: recovery.email, otp: body.otp },
      });
      const resetToken =
        value?.passwordResetToken ||
        value?.resetToken ||
        value?.token ||
        (typeof value === "string" && value.trim());
      if (!resetToken) throw Error("No reset token was returned.");
      setRecovery({ ...recovery, resetToken });
      nav("/reset");
    }
    if (mode === "reset") {
      if (body.newPassword !== body.repeat)
        throw Error("Passwords must match.");

      await request("reset", {
        body: {
          email: recovery.email,
          passwordResetToken: recovery.resetToken,
          newPassword: body.newPassword,
        },
      });
      setRecovery({});

      nav("/login", {
        state: "Password changed. Sign in again.",
      });
    }
  }
  function sample(role) {
    const names = {
      STUDENT: "Shrishty Kumari",
      TRAINER: "Aarav Rao",
      ADMIN: "Admin",
    };
    login({
      role,
      token: "demo",
      name: names[role],
      email: role.toLowerCase() + "@example.com",
    });
  }
  return (
    <Shell sample={sample}>
      <h1>{title}</h1>
      <p>{description}</p>
      {(state || message) && <p role="status">{state || message}</p>}
      <Form
        key={mode}
        fields={fields}
        submit={submit}
        button={button}
        reveal={!demo}
      >
        {mode === "login" && <Link to="/forgot">Forgot password?</Link>}
      </Form>
      {mode === "login" ? (
        <p>
          New to LearnHub? <Link to="/register">Register as a student</Link>
        </p>
      ) : mode === "register" ? (
        <p>
          Already have an account? <Link to="/login">Sign in</Link>
        </p>
      ) : (
        <p>
          <Link to="/login">Back to sign in</Link>{" "}
          {mode === "verify" && (
            <Link to="/forgot"> · Request another code</Link>
          )}
        </p>
      )}
    </Shell>
  );
}
function Account({ children }) {
  const { pathname } = useLocation();
  const mode = pathname.slice(1);

  React.useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <div className={`lhAuth lhAuth--${mode}`}>
      <div className="lhBackground"></div>
      <div className="lhTexture"></div>

      <div className="lhShell">
        <aside className="lhBrand">
          <div className="lhTop">
            <Link to="/" className="lhLogo">
              <HubLogo />
              LearnHub
            </Link>
          </div>

          <div className="lhHero">
            <small>YOUR LEARNING WORKSPACE</small>

            <h2>
              Make every
              <br />
              lesson <em>count.</em>
            </h2>

            <p>
              Connect with knowledge, build your skills
              and move forward with confidence.
            </p>
          </div>

          <div className="lhBrandFooter">
            LEARNING MANAGEMENT SYSTEM
          </div>
        </aside>

        <main className="lhMain">
          <Link to="/" className="lhHome">
            <ArrowLeft size={15} />
            Back to home
          </Link>

          <div className="lhCard" key={pathname}>
            {children}
          </div>
        </main>
      </div>

      <footer className="lhFooter">
        © LearnHub · Learning Management System
      </footer>
    </div>
  );
}