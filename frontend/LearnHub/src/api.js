// The Vite development proxy forwards /gateway to Spring Cloud Gateway.
export const demo = import.meta.env.MODE === 'demo'
const assignments = '/api/assignments'
const courses = '/api/courses'
const lessons = '/api/lessons'
const enrollments = '/api/enrollments'

// Each entry contains the HTTP method and gateway path.
// :id is the resource id. :extra is the lesson id, status or trainer id.
export const routes = {
  login: ['POST', '/auth/login'],
  register: ['POST', '/auth/register'],
  forgot: ['POST', '/auth/forgot-password'],
  verify: ['POST', '/auth/verify-otp'],
  reset: ['POST', '/auth/reset-password'],
  profile: ['GET', '/student/profile'],
  updateProfile: ['PUT', '/student/profile'],
  students: ['GET', '/admin/students'],
  trainers: ['GET', '/admin/trainers'],
  addTrainer: ['POST', '/admin/trainers'],
  editTrainer: ['PUT', '/admin/trainers/:id'],
  removeTrainer: ['DELETE', '/admin/trainers/:id'],
  courses: ['GET', courses],
  addCourse: ['POST', courses],
  editCourse: ['PUT', courses + '/:id'],
  removeCourse: ['DELETE', courses + '/:id'],
  assignTrainer: ['PUT', courses + '/:id/assign-trainer/:extra'],
  courseStatus: ['PUT', courses + '/:id/status/:extra'],
  available: ['GET', courses + '/student/available'],
  assigned: ['GET', courses + '/trainer/assigned'],
  enroll: ['POST', enrollments],
  myCourses: ['GET', enrollments + '/my-courses'],
  enrollments: ['GET', enrollments],
  enrollmentStatus: ['PUT', enrollments + '/:id/status/:extra'],
  roster: ['GET', enrollments + '/trainer/course/:id'],
  teacherLessons: ['GET', lessons + '/trainer/course/:id'],
  addLesson: ['POST', lessons + '/trainer/course/:id'],
  editLesson: ['PUT', lessons + '/trainer/:id'],
  removeLesson: ['DELETE', lessons + '/trainer/:id'],
  studentLessons: ['GET', lessons + '/student/course/:id'],
  progress: ['GET', '/api/progress/course/:id'],
  complete: ['POST', '/api/progress/course/:id/lesson/:extra'],
  createTask: ['POST', assignments + '/trainer/create'],
  teacherTasks: ['GET', assignments + '/trainer/course/:id'],
  studentTasks: ['GET', assignments + '/student/course/:id'],
  submit: ['POST', assignments + '/student/submit/:id'],
  submissions: ['GET', assignments + '/trainer/submissions/:id'],
  grade: ['PUT', assignments + '/trainer/evaluate/:id'],
  result: ['GET', assignments + '/student/submission/:id'],
}

export async function request(action, { id, extra, body, token } = {}) {
  if (demo) {
    const { simulate } = await import('./demo')
    return simulate(action, id, extra, body)
  }
  const [method, pattern] = routes[action]
  const path = pattern
    .replace(':id', encodeURIComponent(id))
    .replace(':extra', encodeURIComponent(extra))
  const headers = { Accept: 'application/json, text/plain' }
  if (token) headers.Authorization = 'Bearer ' + token
  if (body) headers['Content-Type'] = 'application/json'
  let response
  try {
    response = await fetch('/gateway' + path, {
      method,
      headers,
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(20000),
    })
  } catch {
    throw Error(
      'Could not reach the API gateway. Check the connection and try again.',
    )
  }
  const text = await response.text()
  let data = text
  try {
    data = JSON.parse(text)
  } catch {
    /* Some endpoints return plain text */
  }
  if (!response.ok) {
    const messages = {
      400: 'Check the fields in your request.',
      401: 'Check your email and password.',
      403: 'Access denied.',
      404: 'Record or endpoint not found.',
      409: 'This record already exists.',
      500: 'Check the gateway and service logs.',
      502: 'Gateway unavailable.',
      503: 'Service unavailable.',
    }
    const message =
      data?.message ||
      (typeof data === 'string' &&
        !data.includes('<') &&
        data.length < 180 &&
        data) ||
      messages[response.status] ||
      response.statusText
    const error = Error(response.status + ' · ' + message)
    error.status = response.status
    if (response.status === 401 && token)
      window.dispatchEvent(new CustomEvent('expired', { detail: token }))
    throw error
  }
  if (text.trim().startsWith('<'))
    throw Error('Expected an API response. Check your gateway proxy.')
  return data
}
