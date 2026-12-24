import React, { useState, useEffect, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Menu,
  LibraryBig,
  Send,
  MessageSquareText,
  X,
  BookOpen,
  ClipboardCheck,
  ChartNoAxesCombined,
  ShieldCheck,
  ArrowUp,
} from "lucide-react";
import "./landing.css";

export function HubLogo() {
  return (
    <svg
      width="36"
      height="36"
      viewBox="0 0 36 36"
      aria-hidden="true"
      fill="none"
    >
      <rect width="36" height="36" rx="9" fill="#0b3540" />
      <path
        d="M8 8v20h20"
        stroke="white"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <path
        d="M14 21v-4m6 4v-9m6 9V7"
        stroke="#f2a93b"
        strokeWidth="3.3"
        strokeLinecap="round"
      />
    </svg>
  );
}
export function Wordmark() {
  return (
    <Link className="word" to="/">
      <HubLogo />
      LearnHub
    </Link>
  );
}

const roles = {
  Student: {
    stats: [
      ["4", "Courses"],
      ["17", "Lessons done"],
      ["2", "Tasks due"],
    ],
    label: "Java Spring Boot course",
    from: 60,
    to: 70,
    change: [1, 1, 1],
    rows: [
      ["Lesson: REST controllers", "In progress", "Completed"],
      ["Assignment: CRUD API", "Submitted", "Graded 18/20"],
    ],
  },
  Trainer: {
    stats: [
      ["3", "Courses"],
      ["42", "Students"],
      ["7", "To review"],
    ],
    label: "Submissions reviewed",
    from: 65,
    to: 80,
    change: [2, -1, 3],
    rows: [
      ["Lesson: Java basics", "In preparation", "Published"],
      ["Review: CRUD API", "Pending", "Graded 18/20"],
    ],
  },
  Admin: {
    stats: [
      ["120", "Students"],
      ["8", "Trainers"],
      ["14", "Courses"],
    ],
    label: "Active courses",
    from: 79,
    to: 86,
    change: [],
    rows: [
      ["React basics", "Unassigned", "Trainer assigned"],
      ["Course status", "Inactive", "Active"],
    ],
  },
};

const features = [
  [
    BookOpen,
    "Course lessons",
    "Follow lessons in order and pick up where you left off.",
  ],
  [
    ClipboardCheck,
    "Assignments",
    "Check due dates, submit work and read trainer feedback.",
  ],
  [
    ChartNoAxesCombined,
    "Progress tracking",
    "See which lessons you’ve finished and how much is left.",
  ],
  [
    ShieldCheck,
    "Role-based access",
    "Students, trainers and admins each get their own dashboard.",
  ],
];

const learningSteps = [
  [
    LibraryBig,
    "Join a course",
    "Browse courses and enrol in one that fits your goals.",
  ],
  [
    BookOpen,
    "Complete lessons",
    "Work through the material and mark each lesson complete.",
  ],
  [Send, "Submit your work", "Send your assignment before the due date."],
  [
    MessageSquareText,
    "Review feedback",
    "Check your grade and read your trainer’s comments.",
  ],
];

const people = [
  ["Student", ["Enrol in courses", "Complete lessons", "Submit assignments"]],
  [
    "Trainer",
    ["Manage assigned courses", "Publish lessons", "Evaluate assignments"],
  ],
  [
    "Admin",
    ["Manage trainers", "Create and activate courses", "Manage enrolments"],
  ],
];

const faqs = [
  [
    "What is LearnHub?",
    "LearnHub is a learning management platform that connects students, trainers and administrators in one workspace."
  ],
  [
    "How do I enrol in a course?",
    "Sign in as a student, browse available courses and select the course you want to enrol in."
  ],
  [
    "Can I access LearnHub on mobile devices?",
    "Yes. LearnHub supports mobile, tablet and desktop browsers."
  ],
  [
    "How can I track my learning progress?",
    "Visit the Progress section to view completed lessons and your course completion percentage."
  ],
  [
    "Can I upload assignments as PDF files?",
    "Yes. Students can submit written answers, upload PDF documents or provide document links."
  ],
  [
    "How do I view my grades and feedback?",
    "Open the Assignments section to view evaluated submissions, marks and trainer feedback."
  ],
  [
    "What can trainers manage on LearnHub?",
    "Trainers can manage lessons, create assignments, review submissions and evaluate student performance."
  ],
  [
    "What if I forget my password?",
    "Use the Forgot password option on the sign-in page to securely reset your password."
  ],
];

function useInView() {
  const ref = useRef(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    if (!window.IntersectionObserver) {
      setSeen(true);
      return;
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setSeen(true);
          observer.disconnect();
        }
      },
      { threshold: 0.15 },
    );
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);
  return [ref, seen];
}

function Reveal({ children }) {
  const [ref, seen] = useInView();
  return (
    <div ref={ref} className={seen ? "reveal seen" : "reveal"}>
      {children}
    </div>
  );
}

function Dashboard() {
  const [role, setRole] = useState("Student");
  const [step, setStep] = useState(0);
  const [ref, seen] = useInView();
  const data = roles[role];

  useEffect(() => {
    if (!seen || step >= 3) return;
    const reduced =
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      setStep(3);
      return;
    }
    const timer = setTimeout(() => setStep(step + 1), 1400);
    return () => clearTimeout(timer);
  }, [seen, step, role]);

  const choose = (name) => {
    setRole(name);
    setStep(0);
  };
  const percent = step >= (role === "Student" ? 1 : 3) ? data.to : data.from;

  return (
    <div className="dash" ref={ref}>
      <div className="tabs">
        {Object.keys(roles).map((name) => (
          <button
            key={name}
            aria-pressed={name === role}
            onClick={() => choose(name)}
          >
            {name}
          </button>
        ))}
      </div>
      <div className="stats" key={role}>
        {data.stats.map(([value, label], index) => {
          const [target, amount, at] = data.change;
          const shown =
            index === target && step >= at ? Number(value) + amount : value;
          return (
            <div key={label}>
              <b>{shown}</b>
              <small>{label}</small>
            </div>
          );
        })}
      </div>
      <div className="row" style={{ border: 0, padding: 0 }}>
        <span>{data.label}</span>
        <b>{percent}%</b>
      </div>
      <div
        className="track"
        role="progressbar"
        aria-label={data.label}
        aria-valuenow={percent}
      >
        <div
          className="fill"
          style={{ transform: `scaleX(${seen ? percent / 100 : 0})` }}
        ></div>
      </div>
      {data.rows.map(([title, before, after], index) => {
        const done = step >= (index === 0 ? 1 : 3);
        const style = done ? (index === 0 ? "tag done" : "tag graded") : "tag";
        return (
          <div className="row" key={title}>
            <span>{title}</span>
            <span className={style}>{done ? after : before}</span>
          </div>
        );
      })}
    </div>
  );
}

function Navbar({ go }) {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [active, setActive] = useState("");
  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 10);
      const passed = ["features", "how", "faq"].filter(
        (id) => document.getElementById(id)?.getBoundingClientRect().top < 120,
      );
      const atBottom =
        window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
      setActive(atBottom && window.scrollY > 0 ? "faq" : passed.pop() || "");
    };
    const onKey = (event) => {
      if (event.key === "Escape") setOpen(false);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("keydown", onKey);
    };
  }, []);
  return (
    <header className={scrolled ? "nav scrolled" : "nav"}>
      <nav className="wrap bar">
        <a href="#top" className="logo">
          <HubLogo />
          LearnHub
        </a>
        <button
          className="menu"
          aria-expanded={open}
          onClick={() => setOpen(!open)}
          aria-label="Menu"
        >
          {open ? <X /> : <Menu />}
        </button>
        <div
          className={open ? "links open" : "links"}
          onClick={() => setOpen(false)}
        >
          <a href="#features" className={active === "features" ? "active" : ""}>
            Features
          </a>
          <a href="#how" className={active === "how" ? "active" : ""}>
            How it works
          </a>
          <a href="#faq" className={active === "faq" ? "active" : ""}>
            FAQs
          </a>
          <button onClick={() => go("/login")}>Log in</button>
          <button className="btn" onClick={() => go("/register")}>
            Get started
          </button>
        </div>
      </nav>
    </header>
  );
}

export default function LandingPage() {
  const go = useNavigate();
  const headline = "Better learning. Smarter teaching. Clear progress.".split(" ");

  return (
    <div
      id="top"
      className="lh landing"
      onClick={(event) => {
        // Keep section links inside the current page, including in hash-based previews.
        const anchor = event.target.closest('a[href^="#"]');
        if (!anchor) return;
        const target = document.getElementById(anchor.hash.slice(1));
        if (target) {
          event.preventDefault();
          if (target.id === "top") window.scrollTo(0, 0);
          else target.scrollIntoView();
        }
      }}
    >
      <Navbar go={go} />
      <main>
        <div className="hero">
          <div className="wrap heroGrid">
            <div>
              <h1>
                {headline.map((word, i) => (
                  <span key={i} style={{ animationDelay: `${i * 0.1}s` }}>
                    {word}
                    {i < headline.length - 1 ? " " : ""}
                  </span>
                ))}
              </h1>
              <p className="lead">
                LearnHub brings courses, assignments and progress into one place
                for students, trainers and admins.
              </p>
              <div className="actions">
                <button className="btn" onClick={() => go("/register")}>
                  Get started
                </button>
                <a className="btn ghost" href="#how">
                  See how it works
                </a>
              </div>
            </div>
            <Dashboard />
          </div>
        </div>

        <section
          id="features"
          className="wrap featureSection"
          aria-labelledby="feature-title"
        >
          <h2 id="feature-title">Everything you need to learn</h2>
          <p>
            From your first lesson to your final grade, keep your coursework in
            one place.
          </p>
          <div className="featureGrid">
            {features.map(([Icon, title, text]) => (
              <Reveal key={title}>
                <article className="feature">
                  <Icon size={22} strokeWidth={1.8} aria-hidden="true" />
                  <h3>{title}</h3>
                  <p>{text}</p>
                </article>
              </Reveal>
            ))}
          </div>
        </section>

        <section id="how" className="band">
          <div className="wrap">
            <Reveal>
              <h2>How it works</h2>
              <ol className="steps">
                {learningSteps.map(([Icon, title, text], index) => (
                  <li key={title} style={{ "--delay": index * 360 + "ms" }}>
                    <span className="stepIcon" aria-hidden="true">
                      <Icon size={26} strokeWidth={1.8} />
                      <b>{index + 1}</b>
                    </span>
                    <h3>{title}</h3>
                    <p>{text}</p>
                  </li>
                ))}
              </ol>
            </Reveal>
          </div>
        </section>

        <section className="wrap">
          <Reveal>
            <h2>Roles and responsibilities</h2>
            <div className="roles">
              {people.map(([name, list]) => (
                <div key={name}>
                  <h3>{name}</h3>
                  <ul>
                    {list.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </Reveal>
        </section>

        <section id="faq" className="wrap">
          <h2>Frequently Asked Questions</h2>
          <p>Everything you need to know about courses, progress and your LearnHub account.</p>
          <div className="faq-columns">
            {[0, 1].map((column) => (
              <div key={column}>
                {faqs
                  .filter((_, i) => i % 2 === column)
                  .map(([question, answer]) => (
                    <details key={question} name="learnhub-faq">
                      <summary>{question}</summary>
                      <p>{answer}</p>
                    </details>
                  ))}
              </div>
            ))}
          </div>
        </section>
      </main>

      <footer>
        <div className="wrap bar">
          <span className="logo">
            <HubLogo />
            LearnHub
          </span>
          <small>© {new Date().getFullYear()} LearnHub</small>
          <a href="#features">Features</a>
          <a href="#how">How it works</a>
          <button onClick={() => go("/login")}>Log in</button>
          <a href="#top">
            Back to top <ArrowUp size={15} aria-hidden="true" />
          </a>
        </div>
      </footer>
    </div>
  );
}
