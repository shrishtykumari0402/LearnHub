import React from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  BookOpen,
  Users,
  NotebookPen,
  ClipboardCheck,
  ChartNoAxesCombined,
  CheckCircle2,
  PlayCircle,
  Plus,
  Trash2,
  Pencil,
  ArrowRight,
  FileText,
} from 'lucide-react'
import { useApp, Row, Panel, Badge, Empty, Stats, External } from './ui'
import { percent, today } from './data'
import { Tasks, Reviews } from './Tasks'
export function LearningHome() {
  const { student, lessons, courses, results, tasks, enrollments, missing } =
    useApp()
  const active = courses.filter((c) => c.access)
  const count = active.reduce((n, c) => n + (c.count || 0), 0)
  const total = active.reduce((n, c) => n + (c.total || 0), 0)
  const chosen = active.find((c) => c.percent !== 100) || active[0]
  const next = lessons.find((l) => l.courseId === chosen?.id && !l.done)
  const pending = tasks.filter(
    (t) =>
      !results.some((r) => r.assignmentId === t.id) && t.dueDate >= today(),
  )
  const stats = student
    ? [
        ['Enrolled courses', active.length, BookOpen],
        ['Completed lessons', count, CheckCircle2],
        ['Pending assignments', pending.length, NotebookPen],
        ['Overall progress', percent(count, total) + '%', ChartNoAxesCombined],
      ]
    : [
        ['Assigned courses', active.length, BookOpen],
        [
          'Enrolled students',
          new Set(
            enrollments
              .filter((x) => x.enrollmentStatus !== 'INACTIVE')
              .map((x) => x.studentId),
          ).size,
          Users,
        ],
        ['Assignments', tasks.length, NotebookPen],
        [
          'To grade',
          results.filter((r) => r.submissionStatus === 'SUBMITTED').length,
          ClipboardCheck,
        ],
      ]
  const unavailable = student
    ? [
        ['myCourses', 'available'],
        ['progress', 'studentLessons'],
        ['studentTasks', 'result'],
        ['progress', 'studentLessons'],
      ]
    : [
        ['assigned'],
        ['roster'],
        ['teacherTasks'],
        ['submissions', 'teacherTasks'],
      ]
  return (
    <>
      <Stats
        items={stats.map(([label, n, icon], i) => [
          label,
          unavailable[i].some((k) => missing.has(k)) ? '—' : n,
          icon,
        ])}
      />
      <div className="duo">
        <div className="stack">
          <section className="hero">
            <div>
              <span className="eyebrow">
                {student ? 'Continue learning' : 'Teaching space'}
              </span>
              <h2>
                {chosen?.courseName ||
                  (student ? 'Find your first course' : 'Your courses')}
              </h2>
              <p>
                {student
                  ? next?.lessonTitle || 'Explore course materials'
                  : chosen?.courseDuration || 'No courses assigned yet'}
              </p>
              <Link
                className="button"
                to={
                  !chosen
                    ? '/courses'
                    : !student
                      ? '/roster'
                      : next
                        ? '/lessons/' + next.id
                        : '/courses/' + chosen.id
                }
              >
                {!chosen
                  ? 'View courses'
                  : student
                    ? next
                      ? 'Resume lesson'
                      : 'Open course'
                    : 'View students'}{' '}
                <ArrowRight />
              </Link>
            </div>
            <img src="/course.png" alt="" />
          </section>
          {chosen && <Lessons course={chosen} compact />}
        </div>
        <div className="stack">
          <Tasks compact />
          <Reviews compact />
        </div>
      </div>
    </>
  )
}
export function Catalog({ mine = false, progress = false }) {
  const { courses, student, trainer } = useApp()
  const shown = courses.filter((c) => !mine || c.membership)
  return (
    <>
      <h2>
        {progress
          ? 'Learning progress'
          : mine
            ? 'My courses'
            : trainer
              ? 'Assigned courses'
              : 'Browse courses'}
      </h2>
      {!shown.length && (
        <Empty>
          No courses here yet.{' '}
          {mine && <Link to="/courses">Browse courses</Link>}
        </Empty>
      )}
      <div className="grid">
        {shown.map((c) => (
          <section className="panel card" key={c.id}>
            <div className="cover">
              <BookOpen />
              <span>{c.courseDuration}</span>
            </div>
            <h2>{c.courseName}</h2>
            <p>{c.courseDescription}</p>
            {student && c.membership && (
              <Badge
                value={
                  c.access
                    ? 'ENROLLED'
                    : c.membership.enrollmentStatus === 'INACTIVE'
                      ? 'INACTIVE'
                      : 'UNAVAILABLE'
                }
              />
            )}
            {trainer && <Badge value={c.courseStatus} />}
            {student && c.access && (
              <>
                <p>
                  {c.count ?? 0} of {c.total ?? 0} lessons completed
                </p>
                <progress value={c.percent || 0} max="100" />
                <strong>{Math.round(c.percent || 0)}%</strong>
              </>
            )}
            <div className="between">
              <b>
                {c.courseFee != null
                  ? '₹' + Number(c.courseFee).toLocaleString('en-IN')
                  : ''}
              </b>
              <Link className="inline" to={'/courses/' + c.id}>
                View course <ArrowRight />
              </Link>
            </div>
          </section>
        ))}
      </div>
    </>
  )
}
export function Detail() {
  const { id } = useParams()
  const { courses, student, edit } = useApp()
  const c = courses.find((x) => x.id === Number(id))
  if (!c) return <Empty>Course unavailable.</Empty>
  return (
    <>
      <Panel title={c.courseName}>
        <p>{c.courseDescription}</p>
        <p>
          {c.courseDuration} {c.courseFee != null && ' · ₹' + c.courseFee}
        </p>
        {student && !c.membership && (
          <button
            onClick={() =>
              edit({
                title: 'Enroll in ' + c.courseName + '?',
                action: 'enroll',
                button: 'Enroll',
                prepare: () => ({ body: { courseId: c.id } }),
              })
            }
          >
            Enroll now
          </button>
        )}
        {student && c.membership && !c.access && (
          <p>Access is inactive or unavailable. Contact your administrator.</p>
        )}
      </Panel>
      {c.access && (
        <>
          <Lessons course={c} />
          <Tasks course={c} />
        </>
      )}
    </>
  )
}
export function LessonList() {
  const { courses } = useApp()
  const list = courses.filter((c) => c.access)
  return list.length ? (
    list.map((c) => <Lessons key={c.id} course={c} />)
  ) : (
    <Empty>No assigned courses.</Empty>
  )
}
export function Lessons({ course, compact }) {
  const { lessons, trainer, edit } = useApp()
  const rows = lessons.filter((l) => l.courseId === course.id)
  function change(l) {
    edit({
      title: l ? 'Edit lesson' : 'Add lesson',
      action: l ? 'editLesson' : 'addLesson',
      id: l?.id ?? course.id,
      initial: l || { lessonOrder: rows.length + 1 },
      fields: [
        ['lessonTitle', 'Lesson title', 'text', { maxLength: 255 }],
        ['lessonDescription', 'Description', 'textarea', { maxLength: 2000 }],
        ['lessonOrder', 'Lesson order', 'number', { min: 1 }],
        [
          'videoUrl',
          'Video URL (optional)',
          'url',
          { required: false, maxLength: 1000 },
        ],
        [
          'documentUrl',
          'Document URL (optional)',
          'url',
          { required: false, maxLength: 1000 },
        ],
      ],
    })
  }
  return (
    <Panel
      title={compact ? 'Course lessons' : course.courseName + ' · Lessons'}
      action={
        compact ? (
          <Link to={'/courses/' + course.id}>View all ↗</Link>
        ) : trainer ? (
          <button onClick={() => change()}>
            <Plus />
            Add lesson
          </button>
        ) : null
      }
    >
      {!rows.length && <Empty>No lessons available.</Empty>}
      {rows.slice(0, compact ? 4 : undefined).map((l) => (
        <Row
          key={l.id}
          icon={l.done ? CheckCircle2 : PlayCircle}
          title={<Link to={'/lessons/' + l.id}>{l.lessonTitle}</Link>}
          sub={'Lesson ' + l.lessonOrder + (l.done ? ' · Completed' : '')}
        >
          <External url={l.videoUrl}>Video</External>
          <External url={l.documentUrl}>PDF</External>
          {trainer && !compact && (
            <div className="actions">
              <button
                className="plain"
                aria-label="Edit lesson"
                onClick={() => change(l)}
              >
                <Pencil />
              </button>
              <button
                aria-label="Delete lesson"
                className="plain danger"
                onClick={() =>
                  edit({
                    title: 'Delete lesson?',
                    note: l.lessonTitle,
                    button: 'Delete',
                    action: 'removeLesson',
                    id: l.id,
                  })
                }
              >
                <Trash2 />
              </button>
            </div>
          )}
        </Row>
      ))}
    </Panel>
  )
}
export function Lesson() {
  const { lessons, student, edit } = useApp()
  const { id } = useParams()
  const l = lessons.find((x) => x.id === Number(id))
  if (!l) return <Empty>Lesson unavailable.</Empty>
  return (
    <>
      <Link to={'/courses/' + l.courseId}>← Back to course</Link>
      <Panel title={l.lessonTitle}>
        <p className="text">{l.lessonDescription}</p>
        <div className="actions">
          <External url={l.videoUrl}>
            <PlayCircle />
            Watch video
          </External>
          <External url={l.documentUrl}>
            <FileText />
            Open / download PDF
          </External>
        </div>
        {student &&
          (l.done ? (
            <Badge value="COMPLETED" />
          ) : (
            <button
              onClick={() =>
                edit({
                  action: 'complete',
                  id: l.courseId,
                  extra: l.id,
                  title: 'Mark lesson complete?',
                  button: 'Complete lesson',
                })
              }
            >
              Mark as completed
            </button>
          ))}
      </Panel>
    </>
  )
}
export function Roster() {
  const { courses, enrollments } = useApp()
  return courses.length ? (
    courses.map((c) => {
      const members = enrollments.filter((x) => x.courseId === c.id)
      return (
        <Panel key={c.id} title={c.courseName}>
          {members.length ? (
            members.map((x) => (
              <Row
                key={x.id ?? x.studentId}
                title={x.studentName || x.name || 'Student #' + x.studentId}
                sub={x.email || x.enrollmentDate}
              >
                <Badge value={x.enrollmentStatus} />
              </Row>
            ))
          ) : (
            <Empty>No enrollments to show.</Empty>
          )}
        </Panel>
      )
    })
  ) : (
    <Empty>No assigned courses.</Empty>
  )
}
