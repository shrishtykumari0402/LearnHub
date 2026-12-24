import React from 'react'
import './admin-dashboard.css'
import { Link } from 'react-router-dom'
import {
  Users,
  ArrowUpRight,
  UserPlus,
  CalendarDays,
  GraduationCap,
  BookOpen,
  ClipboardList,
  Plus,
  Pencil,
  Trash2,
} from 'lucide-react'
import { useApp, Row, Panel, Empty, Stats, Badge } from './ui'
const person = [
  ['name', 'Full name', 'text', { maxLength: 100 }],
  ['email', 'Email address', 'email'],
]
function useAdminForms() {
  const { edit } = useApp()
  function trainer(item) {
    edit({
      title: item ? 'Edit trainer' : 'Add trainer',
      action: item ? 'editTrainer' : 'addTrainer',
      id: item?.id,
      initial: item,
      fields: item ? person : [
        ...person,
        ['password', 'Password (8+ characters)', 'password',
          { minLength: 8, autoComplete: 'new-password' }],
      ],
    })
  }
  function course(item) {
    edit({
      title: item ? 'Edit course' : 'Add course',
      action: item ? 'editCourse' : 'addCourse',
      id: item?.id,
      initial: item,
      fields: [
        ['courseName', 'Course name', 'text', { maxLength: 255 }],
        ['courseDescription', 'Description', 'textarea', { maxLength: 2000 }],
        ['courseDuration', 'Duration', 'text', { placeholder: '4 Months' }],
        ['courseFee', 'Course fee (₹)', 'number', { min: 0, step: 0.01 }],
      ],
    })
  }
  return { trainer, course }
}
export function AdminHome() {
  const { trainer, course } = useAdminForms()
  const { students, trainers, courses, enrollments, missing, profile } = useApp()
  const active = courses.filter((c) => c.courseStatus === 'ACTIVE').length
  const counts = [
    ['Students', students, Users, 'students'],
    ['Trainers', trainers, GraduationCap, 'trainers'],
    ['Courses', courses, BookOpen, 'courses'],
    ['Enrollments', enrollments, ClipboardList, 'enrollments'],
  ]
  return (
    <>
      <section className="adminWelcome">
        <div>
          <div className="adminDate">
            <CalendarDays size={16} />
            {new Date().toLocaleDateString('en-GB', {
              weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
            })}
          </div>
          <h1>Welcome back, {profile?.name?.trim().split(' ')[0] || 'Admin'}!</h1>
        </div>
        <div className="adminActions">
          <button onClick={() => course()}><Plus />Add course</button>
          <button onClick={() => trainer()}><UserPlus />Add trainer</button>
        </div>
      </section>
      <Stats
        items={counts.map(([label, list, icon, key]) => [
          label,
          missing.has(key) ? '—' : list.length,
          icon,
        ])}
      />
      <div className="adminOverview">
        <AdminList type="courses" compact />
        <Panel title="Course statistics">
          {missing.has('courses') ? <Empty>Course data unavailable.</Empty> : (
            <div className="chart">
              <div className="donut" style={{
                '--angle': (active / (courses.length || 1)) * 360 + 'deg',
                backgroundColor: '#edf3f2',
                backgroundImage: courses.length ? undefined : 'none',
              }}>
                <b>{courses.length}<small>Total courses</small></b>
              </div>
              <div className="adminLegend">
                <span>Active <strong>{active}</strong></span>
                <span>Inactive <strong>{courses.length - active}</strong></span>
              </div>
            </div>
          )}
        </Panel>
      </div>
      <div className="adminRecent">
        <AdminList type="enrollments" compact />
      </div>
    </>
  )
}
export function AdminList({ type, compact = false }) {
  const app = useApp()
  const { edit, trainers, courses, students } = app
  const rows = compact && type === 'enrollments'
    ? [...app.enrollments].sort((a,b) => (b.enrollmentDate || '').localeCompare(a.enrollmentDate || ''))
    : app[type]
  function studentLabel(entry) {
    const student = students.find(s => String(s.id) === String(entry.studentId))
    const name = student?.name || entry.studentName
    if (!name) return 'Student #' + entry.studentId
    const duplicate = students.some(s => s !== student && s.name === name)
    return duplicate ? name + ' · ID ' + entry.studentId : name
  }
  function enrollmentDate(value) {
    const date = new Date(String(value).slice(0, 10) + 'T00:00:00')
    return Number.isNaN(date.getTime()) ? '' : ' · ' + date.toLocaleDateString('en-GB', {
      day: 'numeric', month: 'short', year: 'numeric',
    })
  }
  const { trainer, course } = useAdminForms()
  function toggle(row, kind) {
    const extra = row[kind + 'Status'] === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE'
    const label = extra === 'ACTIVE' ? 'Activate' : 'Deactivate'
    return (
      <button
        className="soft"
        onClick={() =>
          edit({
            title: label + ' ' + kind + ' #' + row.id + '?',
            button: label,
            action: kind + 'Status',
            id: row.id,
            extra,
          })
        }
      >
        {label}
      </button>
    )
  }
  function controls(item, kind, open) {
    return (
      <>
        <button
          className="plain"
          aria-label={'Edit ' + kind}
          onClick={() => open(item)}
        >
          <Pencil />
        </button>
        <button
          className="plain danger"
          aria-label={'Delete ' + kind}
          onClick={() =>
            edit({
              title: 'Delete ' + kind + '?',
              note: item.name || item.courseName,
              button: 'Delete',
              action: kind === 'trainer' ? 'removeTrainer' : 'removeCourse',
              id: item.id,
            })
          }
        >
          <Trash2 />
        </button>
      </>
    )
  }
  const titles = {
    courses: 'Course management',
    students: 'Students',
    trainers: 'Trainers',
    enrollments: compact ? 'Recent enrollments' : 'Enrollments',
  }
  const action = compact ? (
    <Link to={'/' + type}>View all <ArrowUpRight size={16} aria-hidden="true" /></Link>
  ) : type === 'trainers' ? (
    <button onClick={() => trainer()}>
      <Plus />
      Add trainer
    </button>
  ) : type === 'courses' ? (
    <button onClick={() => course()}>
      <Plus />
      Add course
    </button>
  ) : null
  return (
    <Panel title={titles[type]} action={action}>
      {!rows.length && <Empty>No records to show.</Empty>}
      {(compact ? rows.slice(0, 4) : rows).map((x) => {
        if (type === 'courses')
          return (
            <Row
              key={x.id}
              icon={BookOpen}
              title={<Link to={'/courses/' + x.id}>{x.courseName}</Link>}
              sub={
                trainers.find((t) => t.id === x.trainerId)?.name || 'Unassigned'
              }
            >
              <Badge value={x.courseStatus} />
              {!compact && (
                <div className="actions">
                  <button
                    className="soft"
                    onClick={() =>
                      edit({
                        title: 'Assign trainer',
                        action: 'assignTrainer',
                        id: x.id,
                        initial: x,
                        fields: [
                          ['trainerId', 'Trainer', 'select', {}, trainers],
                        ],
                        prepare: (v) => ({ extra: v.trainerId }),
                      })
                    }
                  >
                    Assign trainer
                  </button>
                  {toggle(x, 'course')}
                  {controls(x, 'course', course)}
                </div>
              )}
            </Row>
          )
        if (type === 'enrollments')
          return (
            <Row
              key={x.id}
              title={studentLabel(x)}
              sub={
                (courses.find((c) => c.id === x.courseId)?.courseName ||
                  'Course #' + x.courseId) +
                enrollmentDate(x.enrollmentDate)
              }
            >
              <Badge value={x.enrollmentStatus} />
              {!compact && toggle(x, 'enrollment')}
            </Row>
          )
        return (
          <Row key={x.id} icon={Users} title={x.name} sub={x.email}>
            {type === 'trainers' && controls(x, 'trainer', trainer)}
          </Row>
        )
      })}
    </Panel>
  )
}
