# CollabHub

## 1. Project Name and Description

**CollabHub – Collaborative Project & Internship Management Platform**

CollabHub is a full-stack MERN web application that helps students collaborate on projects, find team members, manage project activity and explore internship opportunities through one centralized platform. Students can showcase their skills, discover projects, join teams and apply for internships. Recruiters can post internships, review applicants and manage application statuses.

**Problem it solves:** Student project teams usually form through scattered WhatsApp groups and word of mouth, and internship applications get lost in email threads. CollabHub gives both a single searchable place, with clear application statuses, GitHub-based collaboration and notifications.

---

## 2. Features and Functionality

| Area | What it does |
|---|---|
| User authentication | Secure registration and login with JWT and bcrypt-hashed passwords; role-based authorization for `student` and `recruiter` |
| Project management | Create, edit, delete, search (text, skill and status filters) and paginate projects; each project links its GitHub repository |
| Team collaboration | Students apply to join; the owner accepts or rejects, removes members, and members can leave; team-size limit enforced |
| GitHub collaboration | Students add a GitHub profile link; the owner sees it on every applicant and, after accepting, is guided to the repository's access settings to invite them as a collaborator |
| Internship management | Recruiters publish internships with a **number of openings**, edit, close or delete them; an internship closes automatically when all openings are filled |
| Application management | Recruiters review applicants (profile and GitHub link) and accept or reject; students track all project and internship applications on one page |
| Profiles | View-first profile with an **Edit profile** button; shows projects a student is currently working on and has worked on; owners and recruiters can open an applicant's profile |
| Notification system | In-app notifications for applications, decisions, team changes and skill-matched internships; unread badge, mark read, delete |
| Customizable settings | Toggle email, project, internship and application notifications (the backend respects these toggles) |

**Main user workflows**
- *Student:* register → add skills and GitHub link → create or join a project → apply to internships → track statuses.
- *Project owner:* create project with repo link → review applicants → accept → invite on GitHub.
- *Recruiter:* post internship with openings → view applicants and their profiles → accept or reject.

---

## 3. Technologies Used

| Layer | Technology |
|---|---|
| Database | MongoDB, Mongoose (schemas, indexes, text search) |
| Backend | Node.js, Express.js, express-validator, helmet, cors, morgan |
| Frontend | React 18 (Vite), React Router 6, Axios |
| Auth and security | JWT (`jsonwebtoken`), `bcryptjs` |
| Testing | Jest, Supertest, mongodb-memory-server |
| Tools | VS Code, Code0 extension, Postman, Git and GitHub |

---

## 4. Application Architecture

```
collabhub/
├── backend/
│   ├── server.js / app.js        # entry point / Express app (exported for tests)
│   ├── config/db.js              # MongoDB connection
│   ├── models/                   # User, Project, ProjectApplication, Internship,
│   │                             # InternshipApplication, Notification
│   ├── routes/                   # URLs + validation rules
│   ├── controllers/              # business logic
│   ├── middleware/               # auth (protect/authorize), validate, error handler
│   ├── utils/                    # ApiError, asyncHandler, notify, github validators,
│   │                             # escapeRegex, seed script
│   └── tests/api.test.js         # integration tests
└── frontend/
    └── src/
        ├── api/client.js         # Axios instance + token interceptor
        ├── context/AuthContext   # session state
        ├── components/           # Navbar, ProtectedRoute, shared UI + useFetch hook
        └── pages/                # one file per screen
```

**Request flow:** `React page → Axios (/api, JWT header) → route (validators) → protect / authorize → controller → Mongoose → JSON`. All errors go to one central error handler and return `{ success: false, message, details? }`.

**Data model**
- **User:** role, bio, skills, college or company, `githubLink`, notification settings
- **Project:** owner, `members[]` (includes owner), `maxMembers`, status, `githubRepo`
- **Internship:** recruiter, company, `openings`, stipend, deadline, status
- **ProjectApplication / InternshipApplication:** unique index on (target, applicant) to prevent duplicates
- **Notification:** user, category, message, link, read

**Key API endpoints**

| Method | Endpoint | Access |
|---|---|---|
| POST | `/api/auth/register`, `/api/auth/login` | public |
| GET / PUT | `/api/auth/me`, `/api/auth/profile` | logged in |
| GET | `/api/users/:id` (profile and project history) | logged in |
| GET / POST | `/api/projects` | public / student |
| GET / PUT / DELETE | `/api/projects/:id` | public / owner / owner |
| POST | `/api/projects/:id/apply` | student |
| GET | `/api/projects/:id/applications` | owner |
| PATCH | `/api/projects/applications/:appId` | owner |
| GET / POST | `/api/internships` | public / recruiter |
| POST | `/api/internships/:id/apply` | student |
| GET | `/api/internships/:id/applications` | recruiter |
| PATCH | `/api/internships/applications/:appId` | recruiter |
| GET / PUT | `/api/notifications`, `/api/notifications/settings` | logged in |

---

## 5. Setup and Installation Instructions

**Prerequisites:** Node.js 18+, npm, and MongoDB (local install or a MongoDB Atlas connection string).

```bash
# 1. Clone the repository
git clone <your-repo-url> collabhub
cd collabhub

# 2. Install backend dependencies and configure environment
cd backend
npm install
cp .env.example .env

# 3. Install frontend dependencies
cd ../frontend
npm install
```

Edit `backend/.env`:

```
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/collabhub
JWT_SECRET=<a long random string>
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
```

*(Optional)* Load demo data: `cd backend && npm run seed` creates `student@demo.com` and `recruiter@demo.com` with password `password123`.

---

## 6. Instructions to Run the Application

Make sure MongoDB is running, then open two terminals:

```bash
# Terminal 1 – backend API (http://localhost:5000)
cd backend
npm run dev

# Terminal 2 – frontend (http://localhost:5173)
cd frontend
npm run dev
```

Open **http://localhost:5173** in the browser. The frontend proxies `/api` requests to the backend.

**Run the tests**

```bash
cd backend
npm test
```

The tests cover authentication and role guards, the project apply/accept flow, GitHub link rules, internship openings limits, profile project history, and notification preferences.

**Known limitations**
- Collaborators are not added on GitHub automatically; the owner is guided to the repo's access settings and sends the invite manually (automation needs GitHub OAuth and the GitHub API).
- Email notifications are logged to the console; no email provider is connected.
- Notifications use 30-second polling, not WebSockets.
- Accepting applicants is not transactional, so simultaneous accepts could exceed a team size or the openings count.
- No password reset, email verification or file upload (resume is a link).
- JWT is kept in `localStorage`; an httpOnly cookie would be safer in production.

---

## 7. Screenshots

> Add your screenshots to `docs/screenshots/` using the file names below.

| Screen | Screenshot |
|---|---|
| Login and register | `![Auth](docs/screenshots/auth.png)` |
| Projects list and search | `![Projects](docs/screenshots/projects.png)` |
| Project detail with GitHub repo | `![Project detail](docs/screenshots/project-detail.png)` |
| Manage applicants and Invite on GitHub | `![Manage](docs/screenshots/manage.png)` |
| Internships (with openings) | `![Internships](docs/screenshots/internships.png)` |
| Recruiter dashboard and applicants | `![Recruiter](docs/screenshots/recruiter.png)` |
| Profile (view and edit) | `![Profile](docs/screenshots/profile.png)` |
| Notifications and settings | `![Notifications](docs/screenshots/notifications.png)` |

**Demo video:** `<add your demo link here>`

---

## 8. AI Development Experience – Code0

I used the **Code0 VS Code extension** as a pair-programming assistant throughout development: to understand the codebase, review logic, debug problems, write tests and build features. For every task I reviewed what Code0 produced, tested it myself (Postman, the browser and `npm test`), and kept only code I could explain. The data model, role rules, folder structure and workflows were my own decisions.

**What I gained from using Code0**
- Faster exploration of the request flow and faster drafting of repetitive validation, test and UI code.
- Code0 did not replace verification: each suggestion was run against edge cases and adjusted before I kept it.
- I can explain each component, including why `app.js` is separate from `server.js`, why applications have a unique compound index, and how `notify()` respects user preferences.

---

## 9. Specific Tasks Where I Used Code0

| # | Task | How Code0 helped | What I verified independently | Outcome |
|---|---|---|---|---|
| 1 | **Understanding the request flow** | Explained how a student applying to a project travels from the React page to MongoDB, file by file | Opened each file it named and traced route → `protect` → `authorize` → validators → controller → model; confirmed with console logs | Clear mental model, documented in the architecture section |
| 2 | **Reviewing the internship openings logic** | Reviewed `apply` and `decide` in `internshipController.js` for edge cases around openings and status | Postman: accepting beyond openings returns 400, deciding twice returns 400, applying to a closed internship returns 400 | Openings enforced and internship auto-closes when full; race condition listed under limitations |
| 3 | **Debugging the skill filter crash** | Diagnosed why searching skills such as `C++` failed and suggested a fix | Reproduced the error before the fix (500) and confirmed 200 after | Added `utils/escapeRegex.js` and trimmed skill input in both controllers |
| 4 | **Writing integration tests** | Drafted Supertest tests for openings, profile project history and GitHub rules | Ran `npm test`; removed the openings check on purpose to confirm the test fails; fixed test data for the new GitHub rules | Test suite covers auth, roles, workflows, openings, GitHub rules and notifications |
| 5 | **Building GitHub collaboration** | Helped add `githubRepo` to projects and `githubLink` to profiles, with URL validation and an invite flow for owners | Tested valid and invalid links, applying without a profile link (blocked), and the Invite on GitHub link after accepting | Required repo link, GitHub link on profiles, invite helper on the Manage page |

---

**Author:** Diksha Rajendra Mohite
