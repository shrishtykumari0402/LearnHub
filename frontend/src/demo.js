// Local sample data only. Excluded from the live production build.
const date = (days = 0) =>
  new Date(Date.now() + 86400000 * days).toISOString().slice(0, 10)
const first = {
  students: [{ id: 1, name: 'Shrishty Kumari', email: 'student@example.com' }],
  trainers: [{ id: 3, name: 'Aarav Rao', email: 'trainer@example.com' }],
  courses: [
    'Java Full Stack Development',
    'Database Foundations',
    'React Essentials',
  ].map((courseName, i) => ({
    id: i + 1,
    courseName,
    courseStatus: 'ACTIVE',
    trainerId: 3,
    courseDuration: ['4 Months', '6 Weeks', '8 Weeks'][i],
    courseFee: [6000, 2000, 3000][i],
    courseDescription: [
      'Build applications with Java, Spring Boot, MySQL and React.',
      'Design relational tables, write queries and work with joins.',
      'Create responsive interfaces using components, state and hooks.',
    ][i],
  })),
  enrollments: [
    {
      id: 1,
      studentId: 1,
      courseId: 1,
      enrollmentStatus: 'ACTIVE',
      enrollmentDate: date(-18),
    },
  ],
  lessons: [
    'Java Programming Basics',
    'Variables and Data Types',
    'Inheritance and Overriding',
    'Introduction to Spring Boot',
  ].map((lessonTitle, i) => ({
    id: i + 1,
    courseId: 1,
    lessonOrder: i + 1,
    lessonTitle,
    lessonDescription: [
      'Learn the structure of a Java program and the main method.',
      'Choose the right type to store each value.',
      'Extend a base class and override an inherited method.',
      'Explore controllers, services and repositories.',
    ][i],
  })),
  tasks: [
    'Java Fundamentals',
    'Java Programming Assignment',
    'Build a REST API',
  ].map((assignmentTitle, i) => ({
    id: i + 1,
    courseId: 1,
    assignmentTitle,
    description: [
      'Explain primitive types.',
      'Write a Java program to demonstrate inheritance and method overriding.',
      'Create a simple API for managing books.',
    ][i],
    dueDate: date(i * 4 - 2),
    totalMarks: 20,
  })),
  results: [
    {
      id: 1,
      studentId: 1,
      assignmentId: 1,
      submissionDate: date(-3),
      answer: 'Examples of primitive types include int and double.',
      marks: 18,
      feedback: 'Clear examples. Add a boolean example too.',
      submissionStatus: 'EVALUATED',
    },
  ],
  done: [1],
}
const key = 'learnhub-sample'
export function simulate(action, id, extra, body = {}) {
  const d = JSON.parse(sessionStorage.getItem(key)) || first
  const match = (x) => x.id === Number(id)
  const byCourse = (x) => x.courseId === Number(id)
  const save = (value) => {
    sessionStorage.setItem(key, JSON.stringify(d))
    return value
  }
  const next = (list) => Math.max(0, ...list.map((x) => x.id)) + 1
  const add = (list, fields) => {
    const item = { ...fields, id: next(list) }
    list.push(item)
    return save(item)
  }
  const change = (list, fields) => save(Object.assign(list.find(match), fields))
  function remove(list) {
    d[list] = d[list].filter((x) => !match(x))
    return save(true)
  }
  const clean = { ...body }
  delete clean.password
  switch (action) {
    case 'profile':
      return d.students[0]
    case 'updateProfile':
      return save(Object.assign(d.students[0], clean))
    case 'students':
    case 'trainers':
    case 'courses':
    case 'enrollments':
      return d[action]
    case 'addTrainer':
      return add(d.trainers, clean)
    case 'editTrainer':
      return change(d.trainers, clean)
    case 'removeTrainer':
      if (d.courses.some((x) => x.trainerId === id))
        throw Error('Reassign this trainer’s courses first.')
      return remove('trainers')
    case 'addCourse':
      return add(d.courses, { courseStatus: 'ACTIVE', ...body })
    case 'editCourse':
      return change(d.courses, body)
    case 'assignTrainer':
      return change(d.courses, { trainerId: Number(extra) })
    case 'courseStatus':
      return change(d.courses, { courseStatus: extra })
    case 'removeCourse':
      if (
        d.enrollments.some(byCourse) ||
        d.tasks.some(byCourse) ||
        d.lessons.some(byCourse)
      )
        throw Error('This course has records. Deactivate it instead.')
      return remove('courses')
    case 'available':
      return d.courses.filter((x) => x.courseStatus === 'ACTIVE')
    case 'assigned':
      return d.courses.filter((x) => x.trainerId === 3)
    case 'enroll':
      return add(d.enrollments, {
        ...body,
        studentId: 1,
        enrollmentDate: date(),
        enrollmentStatus: 'ACTIVE',
      })
    case 'myCourses':
      return d.enrollments.filter((x) => x.studentId === 1)
    case 'roster':
      return d.enrollments
        .filter(byCourse)
        .map((x) => ({ ...x, studentName: d.students[0].name }))
    case 'enrollmentStatus':
      return change(d.enrollments, { enrollmentStatus: extra })
    case 'teacherLessons':
    case 'studentLessons':
      return d.lessons.filter(byCourse)
    case 'addLesson':
      return add(d.lessons, { ...body, courseId: id })
    case 'editLesson':
      return change(d.lessons, body)
    case 'removeLesson':
      d.done = d.done.filter((n) => n !== id)
      return remove('lessons')
    case 'progress':
      return {
        completedLessonIds: d.lessons
          .filter(byCourse)
          .filter((x) => d.done.includes(x.id))
          .map((x) => x.id),
      }
    case 'complete':
      d.done.push(extra)
      return save(true)
    case 'studentTasks':
    case 'teacherTasks':
      return d.tasks.filter(byCourse)
    case 'createTask':
      return add(d.tasks, body)
    case 'result':
      return (
        d.results.find((x) => x.assignmentId === id && x.studentId === 1) ||
        null
      )
    case 'submissions':
      return d.results.filter((x) => x.assignmentId === id)
    case 'submit':
      return add(d.results, {
        ...body,
        assignmentId: id,
        studentId: 1,
        submissionDate: date(),
        submissionStatus: 'SUBMITTED',
      })
    case 'grade':
      return change(d.results, { ...body, submissionStatus: 'EVALUATED' })
    default:
      throw Error(
        'Use a sample role in demo mode. Authentication requires the live gateway.',
      )
  }
}

// The preview uses the same records as the three demo dashboards.
export function previewStats(role) {
  const d = JSON.parse(sessionStorage.getItem(key)) || first
  if (role === 'Admin') {
    const total = d.courses.length
    const active = d.courses.filter((c) => c.courseStatus === 'ACTIVE').length
    return [
      'Course availability',
      active,
      total,
      'courses active',
      d.enrollments.length + ' enrollments on record',
    ]
  }
  if (role === 'Trainer') {
    const assigned = d.courses.filter((c) => c.trainerId === 3)
    const tasks = d.tasks.filter((t) =>
      assigned.some((c) => c.id === t.courseId),
    )
    const results = d.results.filter((r) =>
      tasks.some((t) => t.id === r.assignmentId),
    )
    const graded = results.filter((r) => r.marks != null).length
    return [
      'Submission review',
      graded,
      results.length,
      'submissions graded',
      tasks.length + ' assignments published',
    ]
  }
  const course = d.courses.find(
    (c) =>
      c.courseStatus === 'ACTIVE' &&
      d.enrollments.some(
        (e) =>
          e.studentId === 1 &&
          e.courseId === c.id &&
          e.enrollmentStatus === 'ACTIVE',
      ),
  )
  const lessons = d.lessons
    .filter((l) => l.courseId === course?.id)
    .sort((a, b) => a.lessonOrder - b.lessonOrder)
  const done = lessons.filter((l) => d.done.includes(l.id)).length
  const next = lessons.find((l) => !d.done.includes(l.id))
  return [
    course?.courseName || 'Explore courses',
    done,
    lessons.length,
    'lessons complete',
    next
      ? 'Next · ' + next.lessonTitle
      : lessons.length
        ? 'All lessons complete'
        : 'No lessons available',
  ]
}
