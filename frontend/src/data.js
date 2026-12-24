import { request } from './api'
export function today() {
  const d = new Date()
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 10)
}
export function safeLink(url) {
  try {
    const parsed = new URL(url)
    if (['http:', 'https:'].includes(parsed.protocol)) return parsed.href
  } catch {}
  return ''
}
export function percent(n, total) {
  return total ? Math.round((100 * n) / total) : 0
}
export async function loadData(user) {
  const errors = []
  const missing = new Set()
  async function get(action, id) {
    try {
      return await request(action, { id, token: user.token })
    } catch (e) {
      if (action === 'result' && e.status === 404) return null
      missing.add(action)
      errors.push(action + ' ' + (id || '') + ' · ' + e.message)
    }
  }
  async function list(action, id) {
    const value = await get(action, id)
    if (Array.isArray(value)) return value
    if (Array.isArray(value?.content)) return value.content
    if (value !== undefined) {
      missing.add(action)
      errors.push(action + ' · Expected a list. Check the API response.')
    }
    return []
  }
  const student = user.role === 'STUDENT'
  const admin = user.role === 'ADMIN'
  const trainer = user.role === 'TRAINER'
  const data = {
    student,
    trainer,
    admin,
    errors,
    missing,
    lessons: [],
    tasks: [],
    results: [],
    enrollments: [],
    students: [],
    trainers: [],
    profile: user,
  }
  if (admin) {
    ;[data.students, data.trainers, data.courses, data.enrollments] =
      await Promise.all(
        ['students', 'trainers', 'courses', 'enrollments'].map((a) => list(a)),
      )
    return data
  }
  if (student) {
    const [profile, available, mine] = await Promise.all([
      get('profile'),
      list('available'),
      list('myCourses'),
    ])
    if (profile?.name) data.profile = profile
    data.enrollments = mine
    data.courses = available.filter((c) => c.courseStatus !== 'INACTIVE')
    for (const entry of mine) {
      if (!data.courses.some((c) => c.id === entry.courseId)) {
        data.courses.push({
          id: entry.courseId,
          courseName: entry.courseName || 'Course #' + entry.courseId,
          courseStatus: entry.courseStatus || 'UNAVAILABLE',
        })
      }
    }
  } else data.courses = await list('assigned')
  const groups = await Promise.all(
    data.courses.map(async (c) => {
      const membership = data.enrollments.find((x) => x.courseId === c.id)
      c.membership = membership
      c.access =
        trainer ||
        (membership?.enrollmentStatus === 'ACTIVE' &&
          c.courseStatus !== 'UNAVAILABLE' &&
          c.courseStatus !== 'INACTIVE')
      if (!c.access) return null
      const [lessons, tasks, info] = await Promise.all([
        list(student ? 'studentLessons' : 'teacherLessons', c.id),
        list(student ? 'studentTasks' : 'teacherTasks', c.id),
        student ? get('progress', c.id) : list('roster', c.id),
      ])
      lessons.sort((a, b) => a.lessonOrder - b.lessonOrder)
      if (student) {
        const ids =
          info?.completedLessonIds ||
          info?.completedLessonsIds ||
          (Array.isArray(info?.completedLessons)
            ? info.completedLessons
            : Array.isArray(info)
              ? info
              : [])
        for (const l of lessons)
          l.done =
            l.completed === true ||
            ids.some((item) =>
              typeof item === 'object'
                ? item.lessonId === l.id && item.completed !== false
                : item === l.id,
            )
        c.count =
          typeof info?.completedLessons === 'number'
            ? info.completedLessons
            : (info?.completedLessonCount ??
              lessons.filter((l) => l.done).length)
        c.total = info?.totalLessons ?? lessons.length
        c.percent = info?.progressPercentage ?? percent(c.count, c.total)
      }
      const rows = await Promise.all(
        tasks.map(async (t) => {
          if (trainer) return list('submissions', t.id)
          const result = await get('result', t.id)
          t.unknown = result === undefined
          return result ? [result] : []
        }),
      )
      return {
        lessons,
        tasks,
        results: rows.flat(),
        roster: trainer ? info : [],
      }
    }),
  )
  for (const group of groups.filter(Boolean)) {
    for (const key of ['lessons', 'tasks', 'results'])
      data[key].push(...group[key])
    data.enrollments.push(...group.roster)
  }
  data.tasks.sort((a, b) => a.dueDate.localeCompare(b.dueDate))
  return data
}
