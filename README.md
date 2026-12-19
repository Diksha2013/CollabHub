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
Integration tests (Supertest + in-memory MongoDB) cover: registration/login validation, role guards, project create → apply → duplicate-apply → unauthorised decision → accept → membership/search, internship post → apply → reject, notification preferences, 404 and invalid-id handling.

**Manual test checklist** (run in the browser): register a student and a recruiter in two browsers → student creates project → second student applies → owner accepts → applicant sees notification and status → recruiter posts internship → student applies → recruiter accepts → toggle "Application status" off in Settings and confirm no new notification.

## Screenshots

> Add screenshots here (`docs/screenshots/*.png`): login, projects list, project detail, manage applicants, internships, recruiter dashboard, notifications, settings.

## Known limitations
- Email notifications are logged to the server console; a real provider (Nodemailer/SendGrid) is not wired up.
- Notifications are fetched by polling every 30 seconds, not pushed with WebSockets.
- No password reset, email verification or file upload (resume is a link).
- JWT is stored in `localStorage` for simplicity; an httpOnly cookie would be safer in production.
- No rate limiting on auth endpoints.

## AI development experience – Code0

> **Fill this section in with your own real usage.** Replace every line below with what you actually did in the Code0 VS Code extension. Reviewers check that you can explain it.

Summary: _(2–3 sentences: how you used Code0 across the project and what you did yourself.)_

| # | Task | How Code0 helped | What I verified independently | Outcome |
|---|---|---|---|---|
| 1 | _e.g. Designing the application-status workflow_ | _prompt you gave and what it produced_ | _e.g. tried duplicate apply, wrong role, already-decided application in Postman_ | _what shipped / what you changed_ |
| 2 | _e.g. Notification preference filtering in `utils/notify.js`_ | | | |
| 3 | _e.g. Debugging a 400/CastError on invalid ObjectIds_ | | | |
| 4 | _e.g. Writing Supertest integration tests_ | | | |
