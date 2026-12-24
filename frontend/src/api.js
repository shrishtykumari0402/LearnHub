
export const demo = import.meta.env.MODE === 'demo'
const assignments = '/api/assignments'
const courses = '/api/courses'
const lessons = '/api/lessons'
const enrollments = '/api/enrollments'

export const routes = {
  login: ['POST', '/auth/login'],
  register: ['POST', '/auth/register'],
  forgot: ['POST', '/auth/forgot-password'],
  verify: ['POST', '/auth/verify-otp'],
  reset: ['POST', '/auth/reset-password'],
  profile: ['GET', '/profile'],
  updateProfile: ['PUT', '/profile'],
  students: ['GET', '/admin/students'],
  trainers: ['GET', '/admin/trainers'],
  addTrainer: ['POST', '/admin/trainers'],
  editTrainer: ['PUT', '/admin/trainers/:id'],
  removeTrainer: ['DELETE', '/admin/trainers/:id'],
  courses: ['GET', courses],
  addCourse: ['POST', courses],
  editCourse: ['PUT', courses + '/:id'],
  removeCourse: ['DELETE', courses + '/:id'],
  assignTrainer: ['PUT', courses + '/:id/assign-trainer'],
  courseStatus: ['PUT', courses + '/:id/status/:extra'],
  available: ['GET', courses + '/student/available'],
  assigned: ['GET', courses + '/trainer/assigned'],
  enroll: ['POST', enrollments],
  myCourses: ['GET', enrollments + '/my-courses'],
  enrollments: ['GET', enrollments],
  enrollmentStatus: ['PUT', enrollments + '/:id/status/:extra'],
  roster: ['GET', enrollments + '/trainer/course/:id'],
  teacherLessons: ['GET', lessons + '/course/:id'],
  addLesson: ['POST', lessons + '/course/:id'],
  editLesson: ['PUT', lessons + '/:id'],
  removeLesson: ['DELETE', lessons + '/:id'],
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
  // The Assign trainer modal passes the selected numeric ID as extra.
  if (action === 'assignTrainer') {
    const trainerId = Number(body?.trainerId ?? extra)
    if (!Number.isSafeInteger(trainerId) || trainerId <= 0)
      throw Error('Select a trainer.')
    body = { trainerId }
  }
  const [method, pattern] = routes[action]
  const path = pattern
    .replace(':id', encodeURIComponent(id))
    .replace(':extra', encodeURIComponent(extra))
  const headers = { Accept: 'application/json, text/plain' }
  if (token) headers.Authorization = 'Bearer ' + token
  if (body && !(body instanceof FormData)) headers['Content-Type'] = 'application/json'
  let response
  try {
    response = await fetch('/gateway' + path, {
      method,
      headers,
      body: body instanceof FormData ? body : JSON.stringify(body),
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
  const friendlyMessage =
  action === 'register' && response.status === 409
    ? 'This email is already registered. Please sign in or use a different email address.'
    : action === 'login' && response.status === 401
      ? 'Incorrect email or password. Please try again.'
      : action === 'verify' && response.status === 400
        ? 'Invalid or expired verification code. Please check your code or request a new one.'
        : action === 'reset' && response.status === 400
          ? 'Unable to reset your password. Please check your details or restart the password reset process.'
          : message

const error = Error(friendlyMessage)
    error.status = response.status
    if (response.status === 401 && token)
      window.dispatchEvent(new CustomEvent('expired', { detail: token }))
    throw error
  }
  if (text.trim().startsWith('<'))
    throw Error('Expected an API response. Check your gateway proxy.')
  return data
}

export async function downloadAssignment(id, trainer, token) {
  const response = await fetch('/gateway/api/assignments/' + (trainer ? 'trainer' : 'student') + '/document/' + encodeURIComponent(id), { headers: { Authorization: 'Bearer ' + token } })
  if (!response.ok) throw Error('Unable to download PDF (' + response.status + ').')
  const url = URL.createObjectURL(await response.blob())
  const a = document.createElement('a')
  a.href = url
  a.download = 'assignment.pdf'
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 60000)
}
