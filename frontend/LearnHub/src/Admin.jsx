import React from 'react'
import { Link } from 'react-router-dom'
import {
  Users,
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
export function AdminHome() {
  const { students, trainers, courses, enrollments, missing } = useApp()
  const active = courses.filter((c) => c.courseStatus === 'ACTIVE').length
  const counts = [
    ['Students', students, Users, 'students'],
    ['Trainers', trainers, GraduationCap, 'trainers'],
    ['Courses', courses, BookOpen, 'courses'],
    ['Enrollments', enrollments, ClipboardList, 'enrollments'],
  ]
  return (
    <>
      <Stats
        items={counts.map(([label, list, icon, key]) => [
          label,
          missing.has(key) ? '—' : list.length,
          icon,
        ])}
      />
      <AdminList type="courses" compact />
      <div className="duo">
        <Panel title="Course statistics">
          <div className="chart">
            <div
              className="donut"
              style={{
                '--angle': (active / (courses.length || 1)) * 360 + 'deg',
              }}
            >
              <b>{courses.length}</b>
            </div>
            <div>
              <strong>{active} active</strong>
              <p>{courses.length - active} inactive</p>
            </div>
          </div>
        </Panel>
        <AdminList type="enrollments" compact />
      </div>
    </>
  )
}
export function AdminList({ type, compact = false }) {
  const app = useApp()
  const { edit, trainers, courses, students } = app
  const rows = app[type]
  function trainer(item) {
    edit({
      title: item ? 'Edit trainer' : 'Add trainer',
      action: item ? 'editTrainer' : 'addTrainer',
      id: item?.id,
      initial: item,
      fields: [
        ...person,
        [
          'password',
          item ? 'New password (optional)' : 'Password (8+ characters)',
          'password',
          { minLength: 8, required: !item, autoComplete: 'new-password' },
        ],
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
        [
          'trainerId',
          'Assigned trainer',
          'select',
          { required: false },
          trainers,
        ],
      ],
    })
  }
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
    enrollments: 'Enrollments',
  }
  const action = compact ? (
    <Link to={'/' + type}>View all ↗</Link>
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
              title={
                students.find((s) => s.id === x.studentId)?.name ||
                'Student #' + x.studentId
              }
              sub={
                (courses.find((c) => c.id === x.courseId)?.courseName ||
                  'Course #' + x.courseId) +
                ' · ' +
                x.enrollmentDate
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
