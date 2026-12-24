import React, { useRef, useState, useEffect } from 'react'
import {
  ChevronLeft,
  ChevronRight,
  GraduationCap,
  Presentation,
  Layers3,
  ArrowRight,
  CircleHelp,
  RotateCcw,
  X,
} from 'lucide-react'
import { Brand } from './ui'
import { demo } from './api'
import './portal.css'

const roles = [
  [
    'Student',
    GraduationCap,
    'Access lessons, submit assignments and view your grades.',
  ],
  [
    'Trainer',
    Presentation,
    'Publish lessons, create assignments and review student work.',
  ],
  ['Admin', Layers3, 'Manage users, course access and enrollments.'],
]

function Snapshot({ role, change }) {
  const [read, setRead] = useState(null)
  useEffect(() => {
    import('./demo').then((module) => setRead(() => module.previewStats))
  }, [])
  if (!read) return null
  const [title, n, total, label, detail] = read(role)
  const percent = total ? Math.round((100 * n) / total) : 0
  return (
    <div className="snapshot">
      <div className="previewBar">
        <strong>{role} preview</strong>
        <button aria-label="Previous role" onClick={() => change(-1)}>
          <ChevronLeft />
        </button>
        <button aria-label="Next role" onClick={() => change(1)}>
          <ChevronRight />
        </button>
      </div>
      <div className="sampleBody" aria-live="polite">
        <div className="sampleRing" style={{ '--progress': percent + '%' }}>
          <span>{total ? percent + '%' : '—'}</span>
        </div>
        <div className="sampleDetails">
          <b>{title}</b>
          <small>
            {n} of {total} {label}
          </small>
        </div>
      </div>
      <div className="sampleFoot">{detail}</div>
    </div>
  )
}
function Intro({ index, setIndex }) {
  return (
    <section className="intro">
      <svg
        className="waves"
        aria-hidden="true"
        viewBox="0 0 1000 320"
        preserveAspectRatio="none"
      >
        {Array.from({ length: 36 }, (_, i) => (
          <path
            key={i}
            d={`M 0 ${330 + i * 6} C 450 ${470 - i * 12}, 625 ${-90 + i * 16}, 1040 ${20 + i * 3}`}
          />
        ))}
      </svg>
      <div className="introText">
        <div className="introKicker">Learning management system</div>
        <h1>
          Welcome to <span>LearnHub</span>
        </h1>
        <p>
          {demo
            ? 'Choose a workspace to explore LearnHub with sample data. Switch roles anytime.'
            : 'Sign in to access your courses, assignments and learning progress.'}
        </p>
      </div>
      {demo && (
        <Snapshot
          role={roles[index][0]}
          change={(step) => setIndex((index + step + 3) % 3)}
        />
      )}
    </section>
  )
}
export function Portal({ sample, children }) {
  const [index, setIndex] = useState(0)
  const help = useRef(null)
  const reset = useRef(null)
  return (
    <div className={'portal ' + (demo ? 'preview' : 'signin')}>
      <div className="portalNav">
        <div className="between portalWidth">
          <Brand />
          <div className="actions">
            {demo && <span className="modeFlag">Demo mode</span>}
            <button
              className="plain"
              aria-label="How it works"
              onClick={() => help.current.showModal()}
            >
              <CircleHelp />
              How it works
            </button>
          </div>
        </div>
      </div>
      <div className="portalWidth portalBody">
        <Intro index={index} setIndex={setIndex} />
        {demo ? (
          <section className="chooser">
            <div className="between">
              <h2>Choose your workspace</h2>
              <button
                className="plain"
                onClick={() => reset.current.showModal()}
              >
                <RotateCcw />
                Reset sample data
              </button>
            </div>
            <div className="roleGrid">
              {roles.map(([title, Icon, text], i) => (
                <button
                  className="roleChoice"
                  key={title}
                  onMouseEnter={() => setIndex(i)}
                  onFocus={() => setIndex(i)}
                  onClick={() => sample(title.toUpperCase())}
                >
                  <span className="roleTitle">
                    <span>
                      <Icon />
                    </span>
                    {title}
                  </span>
                  <span className="roleInfo">{text}</span>
                  <span className="enter">
                    <span>Enter as {title.toLowerCase()}</span>
                    <ArrowRight />
                  </span>
                </button>
              ))}
            </div>
          </section>
        ) : (
          <section className="loginBox">{children}</section>
        )}
      </div>
      <dialog ref={help} aria-label="How it works">
        <div className="between">
          <h2>How it works</h2>
          <button
            className="plain"
            aria-label="Close"
            onClick={() => help.current.close()}
          >
            <X />
          </button>
        </div>
        {demo ? (
          <>
            <p>
              This preview uses sample data that stays in this tab. No password
              or server is needed.
            </p>
            <ol>
              <li>Enter as a student and submit an assignment.</li>
              <li>
                Choose Switch role, then enter as a trainer to grade the
                submission.
              </li>
              <li>
                Switch back to the student dashboard to read the feedback.
              </li>
            </ol>
            <p>
              Use the admin workspace to manage courses and enrollments. Open
              the menu on small screens to switch roles.
            </p>
          </>
        ) : (
          <p>
            Use your registered email and password. Your account determines
            which dashboard opens. New students can register from the sign-in
            page. Trainers and administrators use their assigned accounts.
          </p>
        )}
      </dialog>
      <dialog ref={reset} aria-label="Reset preview">
        <h2>Reset sample data?</h2>
        <p>
          This clears your demo changes in this tab. Your live account is
          unaffected.
        </p>
        <div className="actions">
          <button className="soft" onClick={() => reset.current.close()}>
            Cancel
          </button>
          <button
            onClick={() => {
              sessionStorage.removeItem('learnhub-sample')
              location.reload()
            }}
          >
            Reset demo
          </button>
        </div>
      </dialog>
    </div>
  )
}
