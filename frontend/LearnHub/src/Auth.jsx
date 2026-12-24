import React, { useState } from 'react'
import { Link, Navigate, useNavigate, useLocation } from 'react-router-dom'
import { Brand, Form } from './ui'
import { request, demo } from './api'
const email = ['email', 'Email address', 'email', { autoComplete: 'email' }]
const password = [
  'password',
  'Password',
  'password',
  { autoComplete: 'current-password' },
]
const fresh = { minLength: 8, autoComplete: 'new-password' }
const pages = {
  login: [
    'Welcome back',
    'Sign in to your learning space.',
    [email, password],
    'Sign in',
  ],
  register: [
    'Create a student account',
    'Join LearnHub to enroll in courses.',
    [
      ['name', 'Full name', 'text', { maxLength: 100 }],
      email,
      ['password', 'Password (8+ characters)', 'password', fresh],
    ],
    'Create account',
  ],
  forgot: [
    'Forgot password?',
    'Enter your registered email to receive a six-digit code.',
    [email],
    'Send code',
  ],
  verify: [
    'Verify your email',
    'Enter the code sent to your email. It expires in five minutes.',
    [
      [
        'otp',
        'Verification code',
        'text',
        {
          pattern: '[0-9]{6}',
          inputMode: 'numeric',
          maxLength: 6,
          autoComplete: 'one-time-code',
        },
      ],
    ],
    'Verify code',
  ],
  reset: [
    'Reset password',
    'Choose a new password of at least eight characters.',
    [
      ['newPassword', 'New password', 'password', fresh],
      ['repeat', 'Confirm password', 'password', fresh],
    ],
    'Save new password',
  ],
}
export default function Auth({ login, message }) {
  const nav = useNavigate()
  const { pathname, state } = useLocation()
  const mode = pathname.slice(1)
  const [recovery, setRecovery] = useState({})
  if (
    !pages[mode] ||
    (mode === 'verify' && !recovery.email) ||
    (mode === 'reset' && !recovery.resetToken)
  )
    return <Navigate to="/login" replace />
  const [title, description, fields, button] = pages[mode]
  async function submit(body) {
    if (mode === 'login') return login(await request('login', { body }))
    if (mode === 'register') {
      await request('register', { body })
      nav('/login', { state: 'Account created. Sign in to continue.' })
    }
    if (mode === 'forgot') {
      await request('forgot', { body })
      setRecovery({ email: body.email })
      nav('/verify')
    }
    if (mode === 'verify') {
      const value = await request('verify', {
        body: { email: recovery.email, otp: body.otp },
      })
      const resetToken =
        value?.resetToken ||
        value?.token ||
        (typeof value === 'string' && value)
      if (!resetToken) throw Error('No reset token was returned.')
      setRecovery({ ...recovery, resetToken })
      nav('/reset')
    }
    if (mode === 'reset') {
      if (body.newPassword !== body.repeat) throw Error('Passwords must match.')
      await request('reset', {
        body: {
          resetToken: recovery.resetToken,
          newPassword: body.newPassword,
        },
      })
      setRecovery({})
      nav('/login', { state: 'Password changed. Sign in again.' })
    }
  }
  function sample(role) {
    const names = {
      STUDENT: 'Shrishty Kumari',
      TRAINER: 'Aarav Rao',
      ADMIN: 'Admin',
    }
    login({
      role,
      token: 'demo',
      name: names[role],
      email: role.toLowerCase() + '@example.com',
    })
  }
  return (
    <div className="auth">
      <div className="art">
        <Brand />
        <div>
          <h1>
            Learn at your
            <br />
            own pace.
          </h1>
          <p>Courses, assignments and feedback in one place.</p>
        </div>
        <img src="/course.png" alt="" />
      </div>
      <div className="entry">
        <div>
          <Brand />
          {demo ? (
            <>
              <h1>Explore LearnHub</h1>
              <p>
                Demo mode uses sample records in this tab. Choose a role to
                preview its dashboard.
              </p>
              {['STUDENT', 'TRAINER', 'ADMIN'].map((role) => (
                <button key={role} onClick={() => sample(role)}>
                  Enter as {role.toLowerCase()}
                </button>
              ))}
              <button
                className="plain"
                onClick={() => {
                  sessionStorage.removeItem('learnhub-sample')
                  location.reload()
                }}
              >
                Reset sample data
              </button>
            </>
          ) : (
            <>
              <h1>{title}</h1>
              <p>{description}</p>
              {(state || message) && <p role="status">{state || message}</p>}
              <Form key={mode} fields={fields} submit={submit} button={button}>
                {mode === 'login' && <Link to="/forgot">Forgot password?</Link>}
              </Form>
              {mode === 'login' ? (
                <p>
                  New to LearnHub?{' '}
                  <Link to="/register">Register as a student</Link>
                </p>
              ) : (
                <p>
                  <Link to="/login">Back to sign in</Link>{' '}
                  {mode === 'verify' && (
                    <Link to="/forgot"> · Request another code</Link>
                  )}
                </p>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  )
}
