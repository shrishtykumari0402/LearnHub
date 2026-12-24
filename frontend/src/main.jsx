import React, { useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import {
  HashRouter,
  BrowserRouter,
  Link,
  NavLink,
  Routes,
  Route,
  Navigate,
  useNavigate,
  useLocation,
  useParams,
} from 'react-router-dom'
import {
  LayoutDashboard,
  LibraryBig,
  BookOpen,
  ClipboardList,
  ChartColumn,
  UserRound,
  Users,
  GraduationCap,
  LogOut,
  Search,
  Menu,
  X,
  RotateCw,
  ScrollText,
  Bell,
} from 'lucide-react'
import '@fontsource-variable/dm-sans'
import './style.css'
import './LearnHub-Soft.css'
import { demo, request } from './api'
import { loadData } from './data'
import { Context, useApp, Brand, Modal, Panel, Row, Empty } from './ui'
import Auth from './Auth'
import {
  LearningHome,
  Catalog,
  Detail,
  LessonList,
  Lesson,
  Roster,
} from './Learning'
import { Tasks, Reviews } from './Tasks'
import { AdminHome, AdminList } from './Admin'

const storage = demo ? 'learnhub-preview-user' : 'learnhub-user'
const menu = {
  ADMIN: [
    ['courses', 'Courses', LibraryBig],
    ['students', 'Students', Users],
    ['trainers', 'Trainers', GraduationCap],
    ['enrollments', 'Enrollments', ScrollText],
  ],
  TRAINER: [
    ['courses', 'My Courses', LibraryBig],
    ['roster', 'Enrolled Students', Users],
    ['lessons', 'Lessons', BookOpen],
    ['assignments', 'Assignments', ClipboardList],
    ['submissions', 'Submissions', ScrollText],
  ],
  STUDENT: [
    ['courses', 'Browse Courses', LibraryBig],
    ['my-courses', 'My Courses', BookOpen],
    ['assignments', 'Assignments', ClipboardList],
    ['progress', 'Progress', ChartColumn],
    ['notifications', 'Notifications', Bell],
    ['profile', 'My Profile', UserRound],
  ],
}
function Profile() {
  const { profile, edit } = useApp()
  return (
    <Panel title="Student profile">
      <h2>{profile.name}</h2>
      <p>{profile.email}</p>
      <button
        onClick={() =>
          edit({
            title: 'Edit profile',
            action: 'updateProfile',
            initial: profile,
            fields: [
              ['name', 'Name', 'text', { maxLength: 100 }],
              ['email', 'Email address', 'email'],
            ],
          })
        }
      >
        Edit profile
      </button>
    </Panel>
  )
}
function Notices() {
  const { tasks, results } = useApp()
  return (
    <Panel title="Assignment updates">
      {!tasks.length && <Empty>No updates.</Empty>}
      {tasks.map((t) => {
        const r = results.find((s) => s.assignmentId === t.id)
        return (
          <Row
            key={t.id}
            to="/assignments"
            title={t.assignmentTitle}
            sub={
              t.unknown
                ? 'Status unavailable'
                : r
                  ? r.marks != null
                    ? 'Graded · ' + r.marks + '/' + t.totalMarks
                    : 'Submission received'
                  : 'Due ' + t.dueDate
            }
          />
        )
      })}
    </Panel>
  )
}
function ReviewPage() {
  return <Reviews taskId={useParams().id} />
}
function Pages() {
  const { admin, trainer, student } = useApp()
  return (
    <Routes>
      <Route path="/" element={admin ? <AdminHome /> : <LearningHome />} />
      <Route path="/courses/:id" element={<Detail />} />
      {admin &&
        ['students', 'courses', 'trainers', 'enrollments'].map((type) => (
          <Route
            key={type}
            path={'/' + type}
            element={<AdminList type={type} />}
          />
        ))}
      {!admin && (
        <>
          <Route path="/courses" element={<Catalog />} />
          <Route path="/lessons/:id" element={<Lesson />} />
          <Route path="/assignments" element={<Tasks />} />
        </>
      )}
      {student && (
        <>
          <Route path="/my-courses" element={<Catalog mine />} />
          <Route path="/progress" element={<Catalog mine progress />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/notifications" element={<Notices />} />
        </>
      )}
      {trainer && (
        <>
          <Route path="/roster" element={<Roster />} />
          <Route path="/lessons" element={<LessonList />} />
          <Route path="/submissions/:id?" element={<ReviewPage />} />
        </>
      )}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
function Workspace({ user, logout }) {
  const [data, setData] = useState(null)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [modal, setModal] = useState(null)
  const [open, setOpen] = useState(false)
  const [search, setSearch] = useState('')
  const [version, setVersion] = useState(0)
  const [loading, setLoading] = useState(true)
  const { pathname } = useLocation()
  const role = user.role[0] + user.role.slice(1).toLowerCase()
  const links = [['', 'Dashboard', LayoutDashboard], ...menu[user.role]]
  const name = data?.profile.name || user.name || role
  function reload() {
    setVersion((n) => n + 1)
  }
  useEffect(() => {
    let active = true
    setLoading(true)
    setError('')
    loadData(user)
      .then((d) => {
        if (active) setData(d)
      })
      .catch((e) => {
        if (active) setError(e.message)
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [user, version])
  useEffect(() => {
    setOpen(false)
    setSearch('')
    window.scrollTo(0, 0)
  }, [pathname])
  useEffect(() => {
    const timer = setTimeout(() => setNotice(''), 4000)
    return () => clearTimeout(timer)
  }, [notice])
  function edit({
    action,
    id,
    extra,
    fields = [],
    prepare,
    button = 'Save',
    ...rest
  }) {
    setModal({
      ...rest,
      fields,
      button,
      submit: async (values) => {
        const params = prepare
          ? prepare(values)
          : fields.length
            ? { body: values }
            : {}
        await request(action, { id, extra, token: user.token, ...params })
        setModal(null)
        setNotice(
          button === 'Delete'
            ? 'Deleted successfully.'
            : 'Changes saved successfully.',
        )
        reload()
      },
    })
  }
  const matches =
    data?.courses.filter((c) =>
      c.courseName.toLowerCase().includes(search.trim().toLowerCase()),
    ) || []
  return (
    <div className="workspace">
      {open && (
        <button
          className="shade"
          aria-label="Close navigation"
          onClick={() => setOpen(false)}
        />
      )}
      <aside className={open ? 'open' : ''}>
        <Brand />
        <span className="eyebrow">Workspace</span>
        <nav>
          {links.map(([path, label, Icon]) => (
            <NavLink key={path} to={'/' + path} onClick={() => setOpen(false)}>
              <Icon />
              {label}
            </NavLink>
          ))}
        </nav>
        <button className="plain exit" onClick={() => logout()}>
          <LogOut />
          {demo ? 'Switch role' : 'Log out'}
        </button>
      </aside>
      <main>
        <header>
          <button
            className="plain mobile"
            aria-label="Open navigation"
            onClick={() => setOpen(true)}
          >
            <Menu />
          </button>
          <b>{role} Dashboard</b>
          <div className="search">
            <Search />
            <input
              aria-label="Search courses"
              placeholder="Search courses"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Escape') setSearch('')
              }}
            />
            {search && (
              <div className="matches">
                {matches.length ? (
                  matches.map((c) => (
                    <Link
                      key={c.id}
                      to={'/courses/' + c.id}
                      onClick={() => setSearch('')}
                    >
                      {c.courseName}
                    </Link>
                  ))
                ) : (
                  <small>No courses found</small>
                )}
                <button className="plain" onClick={() => setSearch('')}>
                  Close
                </button>
              </div>
            )}
          </div>
          <button
            className="plain"
            aria-label="Refresh data"
            disabled={loading}
            onClick={reload}
          >
            <RotateCw />
          </button>
          {data?.student && (
            <Link aria-label="Notifications" to="/notifications">
              <Bell />
            </Link>
          )}
          <div className="identity">
            <span className="avatar">
              {name
                .split(' ')
                .slice(0, 2)
                .map((s) => s[0])
                .join('')}
            </span>
            <div>
              <strong>{name}</strong>
              <small>{role}</small>
            </div>
          </div>
        </header>
        <article>
          {demo && <small className="demo">Demo mode · Sample data only</small>}
          {notice && (
            <div className="success" role="status">
              {notice}
            </div>
          )}
          {error && (
            <div className="error" role="alert">
              {error}
            </div>
          )}
          {loading && <p role="status">Loading workspace…</p>}
          {data?.errors.length > 0 && (
            <details className="error">
              <summary>Some data could not load. View details</summary>
              {[...new Set(data.errors)].map((msg) => (
                <p key={msg}>{msg}</p>
              ))}
            </details>
          )}
          {data && (
            <Context.Provider value={{ ...data, edit, token: user.token }}>
              {pathname === '/' && (
                <div className="between welcome">
                  <h1>Welcome back, {name.split(' ')[0]}!</h1>
                  <small>
                    {new Date().toLocaleDateString('en-IN', {
                      weekday: 'long',
                      month: 'long',
                      day: 'numeric',
                      year: 'numeric',
                    })}
                  </small>
                </div>
              )}
              <Pages />
            </Context.Provider>
          )}
        </article>
      </main>
      {modal && <Modal details={modal} close={() => setModal(null)} />}
    </div>
  )
}
function App() {
  const nav = useNavigate()
  const [message, setMessage] = useState('')
  const [user, setUser] = useState(() => {
    try {
      const u = JSON.parse(sessionStorage.getItem(storage))
      return u?.token && Object.hasOwn(menu, u.role) ? u : null
    } catch {
      return null
    }
  })
  function login(value) {
    const { role, name, email, token } = value
    if (!token || !Object.hasOwn(menu, role))
      throw Error('Expected a token and a valid user role.')
    const u = { role, name, email, token }
    sessionStorage.setItem(storage, JSON.stringify(u))
    setMessage('')
    setUser(u)
    nav('/', { replace: true })
  }
  function logout(msg = '') {
    sessionStorage.removeItem(storage)
    setUser(null)
    setMessage(msg)
    nav('/login', { replace: true })
  }
  useEffect(() => {
    function expired(event) {
      if (user && user.token === event.detail)
        logout('Session expired. Sign in again.')
    }
    window.addEventListener('expired', expired)
    return () => window.removeEventListener('expired', expired)
  }, [user])
  return user ? (
    <Workspace user={user} logout={logout} />
  ) : (
    <Auth login={login} message={message} />
  )
}
const Router = demo ? HashRouter : BrowserRouter
createRoot(document.getElementById('root')).render(
  <Router>
    <App />
  </Router>,
)
