# LearnHub • React frontend

A student, trainer and administrator interface for the Spring Boot LMS. The project uses JavaScript, React functional components, Hooks, React Router DOM, Fetch, Vite, Lucide icons, DM Sans and plain CSS. The live app opens on the teal and amber landing page. Its role preview uses sample data. Sign In and Get Started open the real account forms.

## See the design immediately

After npm ci, run npm run offline to generate the preview. Open Open-Demo.html in Chrome or Edge. Choose a role. This standalone preview uses fictional records in the current tab and requires no server. It skips authentication and sends no emails. Do not enter real credentials in the demo. Switch role keeps the sample records in that tab. Reset sample data restores the original examples.

Try Student → Assignments → Submit. Switch to Trainer → Submissions → Grade. Switch back to Student → Assignments → My answer and feedback. Use Admin → Courses to assign a trainer or change course status. The demo trainer has ID 3 and the demo student has ID 1. The sample data is independent of MySQL.

## Run the editable project on Windows

1. Install Node.js 22.12+ or 24 and open the extracted LearnHub folder in VS Code. Check that package.json is visible at the top level.
2. Open Terminal → New Terminal. Run npm ci once. If Windows blocks npm.ps1, use npm.cmd ci and npm.cmd run demo.
3. Run npm run demo to work with sample data, or npm run dev to use the gateway. Open the local URL printed in the terminal. Stop with Ctrl+C.
4. For live mode start Eureka, your Spring services and your API Gateway. The default gateway is http://localhost:9000. If it uses another port, copy .env.example to .env, edit GATEWAY_URL and restart Vite. Never place a JWT signing secret, email password or MySQL password in React.
5. Run npm run build for production. npm run preview tests the build locally. npm run offline regenerates Open-Demo.html from the current source.

For deployment serve dist with SPA fallback to index.html. Reverse proxy /gateway/* to Spring Cloud Gateway, stripping the /gateway prefix. The Vite proxy does this during local development. Host the live build over HTTPS. Keep the sample HTML separate from the live site.

## Source guide
 
Live landing and authentication use src/Landing.jsx and src/Auth.jsx. Portal.jsx is the separate demo chooser. The preview uses the current tab’s sample records. Hover over a role, use Tab or select the preview arrows to change the summary.

| File | Responsibility |
| --- | --- |
| src/main.jsx | Session, logout, role navigation, dashboards, profile, updates and forms |
| src/Auth.jsx | Login, registration, forgot password, OTP verification and reset |
| src/Admin.jsx | Students, trainers, course management, trainer assignment, statistics and enrollment status |
| src/Learning.jsx | Dashboards, catalogs, enrollment, lesson CRUD, materials, roster and progress |
| src/Tasks.jsx | Assignments, answer or document submission, grading, marks and feedback |
| src/ui.jsx | Reusable form validation, dialog, badges, cards and safe external links |
| src/api.js | Every API method and route, bearer headers and errors |
| src/data.js | Joins courses, lessons, progress, submissions and enrollment responses |
| src/demo.js | Sample records and offline actions |
| src/style.css | Desktop, tablet and phone styles |

## Live integration checklist

This is the frontend only. Your Spring source and running gateway were unavailable for end-to-end testing. Match the route table in src/api.js to Postman before presenting. A missing route can show a partial dashboard. Expand the error banner to identify the failed request. Do not remove server-side security to fix a 403.

- POST /auth/login expects email and password and returns token, name, email and role (ADMIN, TRAINER or STUDENT). Login state uses sessionStorage. Protected requests include the Bearer token. The frontend clears it on logout and protected 401 responses. Spring must enforce role, ownership, course status and active enrollment.
- Verify registration, profile, admin user management and recovery paths. Recovery assumes JSON bodies {email}, {email, otp}, then {resetToken, newPassword}. Verification must return a resetToken or token. The server must handle five-minute expiry, reset authorization and email delivery. The reset token stays in memory, so refreshing that flow requires starting again.
- Confirm course CRUD, trainer assignment, status, lesson paths, roster and progress against your controllers. The roster assumes GET /api/enrollments/trainer/course/{courseId} returning an array with courseId, studentId, enrollmentStatus and optional studentName. Implement or remap this route if missing.
- Course lists use id, courseName, courseDescription, courseDuration, courseFee, trainerId and courseStatus. Student available courses should include enrolled active courses, or return courseName and courseStatus on each enrollment. Enrollment uses POST /api/enrollments with {courseId}. Lists should be JSON arrays or objects with a content array. Dashboard totals assume full lists.
- Progress expects completedLessonIds, completedLessons (count), totalLessons and optionally progressPercentage. Return individual IDs to display completion marks and choose the next lesson correctly. If only totals exist, the dashboard cannot identify the next unfinished lesson. Document and video links open in new tabs. PDF download depends on the document host. The UI accepts HTTP and HTTPS links.
- All seven assignment paths follow the Step 166 controller. A 404 for a single student's submission is interpreted as no submission. Confirm the gateway routes /api/assignments/** correctly. The API must reject late submissions, duplicates, invalid marks and unauthorized access.
- Student notifications summarize assignment status from the existing endpoints. Actual welcome, OTP, enrollment and submission emails belong to the backend Notification Service.

## Checks performed

The Vite production build passed. Chromium tests used sample records to check enrollment, lesson completion, submission, grading, feedback and trainer creation. Dashboard widths were checked at 390, 1024 and 1440 pixels. Registration, recovery, login, submission and logout were exercised with simulated gateway responses. Screenshots use demo data except for the live login screen. Verify with real accounts and your own services for the final submission.
