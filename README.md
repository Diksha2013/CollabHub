# CollabHub – Collaborative Project & Internship Management Platform

CollabHub is a MERN-stack web app where students find teammates for projects and apply for internships, and recruiters publish internships and manage applicants, all in one place.

**Problem it solves:** Student project teams form through scattered WhatsApp groups and word of mouth, and internship applications get lost in email threads. CollabHub gives both a single searchable place, with clear application statuses and notifications.

## Features

| Area | What it does |
|---|---|
| Authentication | Register/login with JWT, bcrypt-hashed passwords, role-based access (`student`, `recruiter`) |
| Projects | Create, edit, delete, search (text + skill + status filters), paginate |
| Team collaboration | Apply to join, owner accepts/rejects, owner removes members, members can leave, team-size cap enforced |
| Internships | Recruiters publish (with **number of openings**)/edit/close/delete; internship auto-closes when all openings are filled; students search and apply with cover letter and resume link |
| Application management | Recruiters review applicants and accept/reject; students track all their applications in one page |
| Notifications | In-app notifications for applications, decisions, team changes and skill-matched internships; unread badge; mark read / delete |
| Profile | View-first profile page with an **Edit profile** button; shows projects a student is *currently working on* and has *worked on* (completed). Recruiters see an applicant's profile from the applicants list |
| Settings | Toggle email, project, internship and application notifications (backend respects the toggles) |

## Technologies

- **MongoDB** + Mongoose (schemas, indexes, text search)
- **Express.js** + express-validator, helmet, cors, morgan
- **React 18** (Vite), React Router 6, Axios
- **Node.js**, JWT (`jsonwebtoken`), `bcryptjs`
- **Testing:** Jest, Supertest, mongodb-memory-server

## Architecture

```
collabhub/
├── backend/
│   ├── server.js / app.js        # entry point / Express app (app is exported for tests)
│   ├── config/db.js              # Mongo connection
│   ├── models/                   # User, Project, ProjectApplication, Internship,
│   │                             # InternshipApplication, Notification
│   ├── routes/                   # URL + validation rules only
│   ├── controllers/              # business logic
│   ├── middleware/               # auth (protect/authorize), validate, error handler
│   ├── utils/                    # ApiError, asyncHandler, notify, seed script
│   └── tests/api.test.js         # integration tests
└── frontend/
    └── src/
        ├── api/client.js         # Axios instance + token interceptor
        ├── context/AuthContext   # session state
        ├── components/           # Navbar, ProtectedRoute, shared UI + useFetch hook
        └── pages/                # one file per screen
```

Request flow: `React page → Axios (/api, JWT header) → route (validators) → protect/authorize → controller → Mongoose → JSON`. Every error flows into one error middleware and returns `{ success:false, message, details? }`.

### Data model
- **User** – role, skills, `settings.notifications.{email,project,internship,application}`
- **Project** – owner, `members[]` (includes owner), `maxMembers`, status
- **ProjectApplication / InternshipApplication** – unique index on (target, applicant) so duplicates are impossible
- **Notification** – user, category, message, link, read

### API summary
| Method | Endpoint | Access |
|---|---|---|
| POST | `/api/auth/register`, `/api/auth/login` | public |
| GET / PUT | `/api/auth/me`, `/api/auth/profile` | logged in |
| GET | `/api/users/:id` (profile + project history) | logged in |
| GET | `/api/projects?q=&skill=&status=&page=` | public |
| POST | `/api/projects` | student |
| GET | `/api/projects/:id` | public |
| PUT / DELETE | `/api/projects/:id` | owner |
| POST | `/api/projects/:id/apply` | student |
| GET | `/api/projects/:id/applications` | owner |
| PATCH | `/api/projects/applications/:appId` | owner (`accepted`/`rejected`) |
| DELETE | `/api/projects/:id/members/:userId` · POST `/api/projects/:id/leave` | owner · member |
| GET | `/api/projects/mine`, `/api/projects/applications/mine` | student |
| GET | `/api/internships?q=&location=&skill=` | public |
| POST / PUT / DELETE | `/api/internships[/:id]` | recruiter (owner) |
| POST | `/api/internships/:id/apply` | student |
| GET | `/api/internships/:id/applications`, `/api/internships/mine` | recruiter |
| PATCH | `/api/internships/applications/:appId` | recruiter |
| GET | `/api/internships/applications/mine` | student |
| GET / PATCH / DELETE | `/api/notifications`, `/read-all`, `/:id/read`, `/:id` | logged in |
| GET / PUT | `/api/notifications/settings` | logged in |

## Setup

**Prerequisites:** Node.js 18+, MongoDB running locally (or a MongoDB Atlas URI).

```bash
git clone <your-repo-url> collabhub && cd collabhub

# Backend
cd backend
npm install
cp .env.example .env        # then edit JWT_SECRET (and MONGO_URI if needed)

# Frontend
cd ../frontend
npm install
```

## Run

```bash
# terminal 1 – API on http://localhost:5000
cd backend && npm run dev

# terminal 2 – UI on http://localhost:5173 (proxies /api to the backend)
cd frontend && npm run dev
```

Optional demo data: `cd backend && npm run seed` → `student@demo.com` / `recruiter@demo.com`, password `password123`.

## Testing

```bash
cd backend && npm test
```
Integration tests (Supertest + in-memory MongoDB) cover:

registration and login validation, role guards, missing or invalid tokens
project create → apply → duplicate apply → unauthorised decision → accept → membership and search
GitHub rules: repository link required and validated, applicants blocked until they add a GitHub profile link
internship post → apply → reject; openings limit enforcement and auto-close
recruiter viewing a student's current and completed projects
notification preferences and 404 / invalid-id handling

Manual test checklist

Register two students and one recruiter (use separate browsers or profiles).
Student A creates a project with a GitHub repo link.
Student B (with a GitHub profile link) applies, then A accepts and uses the Invite on GitHub button.
B sees the accepted notification and status.
Recruiter posts an internship with 1 opening; a student applies; the recruiter opens the applicant's profile, accepts, and the internship closes.
Edit your profile, confirm it returns to the profile view; turn off "Application status" in Settings and confirm no new notification arrives.

## Screenshots

### 1. Home Page
![Home Page](screenshots/Home%20Page.png)

### 2. Authentication (Login / Register)
![Authentication](screenshots/Register.png)

### 3. Projects List and Search
![Projects](screenshots/Projects.png)

### 4. Internships
![Internships](screenshots/Internship.png)

### 5. My Projects
![My Project](screenshots/MyProjects.png)

### 6. My Applications
![My Application](screenshots/MyApplications.png)

### 8.Internship Applicants
![Internship Applicants](screenshots/InternshipApplicants.png)

### 7. Student Profile
![Student Profile](screenshots/Student%20Profile.png)

### 8. Notifications and Settings
![Notifications](screenshots/Notification.png)

## Known limitations
- Collaborators are not added on GitHub automatically; the owner is guided to the repo's access settings and sends the invite manually (automating it would need GitHub OAuth and the GitHub API).
- Email notifications are logged to the server console; no real email provider (Nodemailer/SendGrid) is wired up.
- Notifications are fetched by polling every 30 seconds, not pushed with WebSockets.
- Accepting applicants is not transactional, so two simultaneous accepts could exceed a team size or the openings count; an atomic conditional update would fix this.
- No password reset, email verification or file upload (resume is a link).
- JWT is stored in localStorage for simplicity; an httpOnly cookie would be safer in production.
- No rate limiting on auth endpoints.

## AI Development Experience – Code0

I used the Code0 VS Code extension as a pair-programming assistant throughout development: to understand the codebase, review logic, debug, write tests and build features. For each task I reviewed what Code0 produced, tested it myself (Postman, the browser and npm test), and kept only the code I could explain. The decisions about the data model, role rules, folder structure and workflows were mine.

Tasks where I used Code0
#	Task	How Code0 helped	What I verified independently	Outcome
1	Understanding the request flow and architecture	Asked Code0 to explain how a student applying to a project travels from the React page to MongoDB, file by file	Opened every file it named and traced route → protect → authorize → validators → controller → model; confirmed the order with console logs	Clear mental model of the app; documented in the Architecture section
2	Reviewing the internship openings and application logic	Asked Code0 to review decide and apply in internshipController.js for edge cases around openings and application status	In Postman: accepting beyond the openings returns 400, deciding an application twice returns 400, applying to a closed internship returns 400	Openings enforced, internship auto-closes when full; race condition documented under Known Limitations
3	Debugging the skill filter crash	Asked Code0 why searching skills like C++ failed and how to fix it	Reproduced the error before the fix (invalid regular expression → 500) and confirmed 200 after	Added utils/escapeRegex.js, used in both the project and internship controllers; also trimmed skill input
4	Writing integration tests	Asked Code0 to draft Supertest tests for the openings limit, project history on profiles and GitHub link rules	Ran npm test; deliberately broke the code (removed the openings check) to confirm the tests fail; corrected test data where the new GitHub rules required it	Tests cover auth, roles, workflows, openings, GitHub rules and notification preferences
5	Building the GitHub collaboration feature	Asked Code0 to help add githubRepo to projects and githubLink to profiles, with URL validation and a flow for owners to invite accepted members	Tested valid and invalid links (https://github.com/user, wrong host, missing repo), applied without a profile link (blocked), and followed the Invite on GitHub link after accepting	Required repo link on projects, GitHub link on profiles, invite helper on the Manage page
Reflection
Code0 sped up exploring the codebase, drafting tests and writing repetitive validation and UI code.
It did not replace verification. Every suggestion was run, tested against edge cases and adjusted before I kept it.
I understand each component well enough to explain it, including why app.js is separate from server.js, why applications have a unique compound index, and how notify() respects user preferences.