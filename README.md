# MERN Internship Tasks

A collection of internship tasks covering MERN stack development (MongoDB, Express, React, Node.js) and an HTML, CSS & JavaScript practical assignment.

## Repository Structure

```text
.
├── portal task/
│   ├── day1-task1/   # Full MERN Project Init
│   ├── day1-task2/   # Express Server Architecture
│   ├── day2-task1/   # Schemas Design Mongoose
│   ├── day2-task2/   # React Dashboard Modular Views
│   ├── day3-task1/   # JWT Auth Middleware Guard
│   ├── day3-task2/   # Context State & Hook Sync
│   ├── day4-task1/   # Interactive REST CRM Model
│   │   ├── client/   # React UI: App, CompanyPanel, ContactForm, ContactList, useCrm hook, tests
│   │   └── server/   # Express routes (companies, contacts), Company/Contact models, Socket.IO, tests
│   ├── day4-task2/   # Production Bundler Optimize
│   │   ├── client/   # React Release Board, optimized Vite config, client tests
│   │   ├── server/   # Express API (health, releases), env/CORS mapping, server tests
│   │   ├── vercel.json
│   │   └── render.yaml
│   ├── day6-task1/   # Schemas Design Mongoose (Library Management System)
│   │   ├── models/   # Book, Member, Loan schemas with validation + virtuals
│   │   ├── middleware/ # Raw JSON type validation + global error handler
│   │   ├── routes/   # books, members, loans REST routes
│   │   └── test/     # 8 tests on mongodb-memory-server
│   └── day6-task2/   # React Dashboard Modular Views (Library Management System)
│       └── src/      # App, 9 modular components, validation utils, seed data, tests
└── Class Task/
    └── HTML-CSS-JS Practical/
        ├── q1-basic-webpage/
        ├── q2-portfolio/            # Also contains Q7-Q10 JavaScript tasks
        ├── q3-student-registration/
        ├── q4-css-selectors/
        ├── q5-navbar-hover/
        └── q6-responsive-cards/
```

## Portal Tasks

| Task | Focus | Highlights |
| ---- | ----- | ---------- |
| **Day 1 - Task 1** | Full MERN Project Init | Sibling `client/` (React + Vite) and `server/` (Express) projects, `concurrently` dev script, Vite proxy with `VITE_API_PROXY` env variable, README |
| **Day 1 - Task 2** | Express Server Architecture | Core routes, validation middleware, 404 and global error handlers, invalid JSON handling |
| **Day 2 - Task 1** | Schemas Design Mongoose | `User` and `Task` models with validation, virtuals (`initials`, `isDone`, `isOverdue`), clear input error messages |
| **Day 2 - Task 2** | React Dashboard Modular Views | State passed through functional components (`App` -> `TaskForm`, `TaskList`, `TaskItem`), Tailwind CSS, input validation, filters |
| **Day 3 - Task 1** | JWT Auth Middleware Guard | Register/login with bcrypt, JWT stored in an httpOnly cookie, protected Express routes, React `AuthContext`, automated server and client tests |
| **Day 3 - Task 2** | Context State & Hook Sync | `useTasks` hook using `useEffect` + Axios through the Vite proxy, loading/error/retry states, input validation, automated server and client tests |
| **Day 4 - Task 1** | Interactive REST CRM Model | Mongoose `Company` + `Contact` reference models with `populate`, Express REST routes, Socket.IO `crm:changed` real-time listing, React `useCrm` hook + Tailwind UI, automated server and client tests |
| **Day 4 - Task 2** | Production Bundler Optimize | Deploy-ready Release Board: Vite production build with `react-vendor` / `http-vendor` chunk splitting, sourcemaps off, Vercel (`vercel.json`) + Render (`render.yaml`) configs, mapped env variables (`VITE_API_URL`, `PORT`, `NODE_ENV`, `CLIENT_ORIGIN`), tests |
| **Day 6 - Task 1** | Schemas Design Mongoose (Library) | Mongoose `Book`, `Member`, `Loan` collections with validation, references and virtuals (`isAvailable`, `availabilityLabel`, `initials`, `membershipLabel`, `isReturned`, `isOverdue`, `overdueDays`, `fine`, `status`), Express REST API, edge-case tests for empty / very large / wrong-type input |
| **Day 6 - Task 2** | React Dashboard Modular Views (Library) | "Shelfwise" library dashboard: `App` owns state and passes it down to 9 functional components (Sidebar, Topbar, StatCards, BookTable, BookForm, MemberGrid, LoanForm, LoanList, ErrorBoundary), Tailwind CSS, catalogue/members/circulation views, input validation, edge-case tests |

### Task Descriptions

#### Day 1 - Task 1: Full MERN Project Init

- **Level:** 1
- **Folder:** `portal task/day1-task1`
- **About:** Create sibling `client/` and `server/` projects, configure `concurrently`, and wire baseline environmental proxies. Publish the code with a README explaining how to run it.
- **Implemented:**
  - React + Vite client in `client/` and Express server in `server/`
  - Root `npm run dev` starts both apps together using `concurrently`
  - Vite dev server proxies `/api` requests to the Express server using `VITE_API_PROXY` from `client/.env`
  - Health endpoint `GET /api/health`; the client fetches it through the proxy and displays the API status
  - `.env.example`, `.gitignore`, and README with setup and run instructions

#### Day 1 - Task 2: Express Server Architecture

- **Level:** 1
- **Folder:** `portal task/day1-task2`
- **About:** Craft Express.js core routes, validation middleware, and global server-side error handlers. Publish the code with a README explaining how to run it.
- **Implemented:**
  - Express routes: `GET /api/health`, `GET /api/items`, `GET /api/items/:id`, `POST /api/items`
  - Validation middleware (`middleware/validate.js`) checks that `title` is a non-empty string and returns a clear `400` error
  - Global 404 handler and error handler for validation errors and invalid JSON bodies
  - README with endpoint table and `curl` example

#### Day 2 - Task 1: Schemas Design Mongoose

- **Level:** 2
- **Folder:** `portal task/day2-task1`
- **About:** Establish structured collections, validation, and virtuals in MongoDB data models. Check the input and show a clear message when it is wrong. Keep a README.
- **Implemented:**
  - `User` model: `name`, `email`, `password` with required, minlength, regex, and unique validation, plus virtual `initials`
  - `Task` model: `title`, `description`, `status` enum, `dueDate`, and `owner` reference with validation, plus virtuals `isDone` and `isOverdue`
  - `GET/POST /api/users` and `GET/POST /api/tasks` routes (task list populates owner details)
  - Global error handler turns Mongoose validation errors into clear `400` messages and duplicate email into `409`
  - README with model details, endpoints, and examples

#### Day 2 - Task 2: React Dashboard Modular Views

- **Level:** 2
- **Folder:** `portal task/day2-task2`
- **About:** Draft a modular UI passing state down through functional components with Tailwind styling. Check the input and show a clear message when it is wrong. Keep a README.
- **Implemented:**
  - `App` owns task and filter state and passes props down to `TaskForm`, `TaskList`, and `TaskItem`
  - `TaskForm` validates required title and minimum length with clear inline error messages
  - Add, complete (checkbox with strikethrough), delete, filter (All/Active/Done), and task counter
  - Tailwind CSS styling via `@tailwindcss/vite`
  - README with component overview and run steps

#### Day 3 - Task 1: JWT Auth Middleware Guard

- **Level:** 3
- **Folder:** `portal task/day3-task1`
- **About:** Store user session state in React Context and protect Express API routes via JWT cookie headers. Add automated tests for the main cases. Keep a README and input checks.
- **Implemented:**
  - Express + Mongoose auth API: register, login, logout, `/api/auth/me`, and protected `/api/protected`
  - Passwords hashed with `bcryptjs`; JWT signed with `jsonwebtoken` and stored in an httpOnly cookie (`sameSite=lax`, 7 days)
  - `auth` middleware returns `401` for missing or invalid tokens
  - React `AuthContext` restores session via `/api/auth/me` and exposes `login`, `register`, `logout`; `AuthForm` handles validation and errors
  - Automated tests: 5 server integration tests (Node test runner + `mongodb-memory-server`) and 5 client tests (Vitest + Testing Library)
  - README with API table, run/test steps, and environment variables

#### Day 3 - Task 2: Context State & Hook Sync

- **Level:** 3
- **Folder:** `portal task/day3-task2`
- **About:** Connect frontend hooks (`useEffect`/Axios) to proxy calls, handling clean loaders and errors. Add automated tests for the main cases. Keep a README and input checks.
- **Implemented:**
  - `useTasks` hook loads tasks with `useEffect` + Axios (`GET /api/tasks`) and exposes `tasks`, `loading`, `error`, `reload`, `addTask`
  - Vite proxy forwards `/api` to the Express API; `TaskForm` validates input and shows server errors
  - UI shows a loader, error state with Retry button, empty state, and task list
  - Minimal Express API with in-memory tasks and validation on `POST /api/tasks`
  - Automated tests: server API test (Node test runner) and 5 client tests (Vitest + Testing Library)
  - README with API table, run/test steps, and environment variables

#### Day 4 - Task 1: Interactive REST CRM Model

- **Level:** 4
- **Folder:** `portal task/day4-task1`
- **About:** Combine React state and Express/Mongo queries to represent a complete relational real-time listing. New today: explain design choices in the README. Keep doing: README, input checks, tests.
- **Design choices:**
  - Two collections (`Company`, `Contact`) with a `Contact.company` `ObjectId` reference populated via `populate('company', 'name industry')`; contacts stay independent while the API returns relational data
  - Socket.IO `crm:changed` broadcast after every mutation; one simple event tells all clients to silently refetch both collections, while the acting client also updates React state directly from each response for instant feedback
  - `useCrm` hook owns server state (lists, loading, error, live status, mutations) with a request counter so older slow responses cannot overwrite newer data
  - Vite proxies both `/api` and `/socket.io` (WebSocket) to Express, so the client uses same-origin Axios and `io()` without CORS
  - Validation on both sides with matching messages: company/contact name min 2 chars, valid unique lowercase email, existing company (`Selected company does not exist`), status enum (`lead`, `active`, `inactive`)
- **Implemented:**
  - `server/models/Company.js` and `server/models/Contact.js` Mongoose schemas with validation
  - REST routes: `GET/POST /api/companies`, `GET/POST /api/contacts`, `PATCH/DELETE /api/contacts/:id`, `GET /api/health`; error handler for invalid JSON, validation errors, invalid ids (`400`), duplicate email (`409`), missing records (`404`)
  - `server.js` creates the HTTP server + Socket.IO and emits `crm:changed` on company/contact create, contact update, and delete
  - Tailwind CRM dashboard: stat cards, live sync badge, company panel with contact counts, new-contact form, contacts table with populated company, inline status change, delete, loader, error banner with Retry, empty states
  - Automated tests: 4 server integration tests (Node test runner + `mongodb-memory-server`, including a real Socket.IO broadcast test) and 7 client tests (Vitest + Testing Library)
  - README with design choices, project structure, API table, environment variables, and run/test steps

#### Day 4 - Task 2: Production Bundler Optimize

- **Level:** 4
- **Folder:** `portal task/day4-task2`
- **About:** Deploy web client and server to platforms with proper environment variables mapping. New today: explain design choices in the README. Keep doing: README, input checks, tests.
- **Design choices:**
  - **Bundler optimization:** Vite 8 production build splits `react-vendor` (React + scheduler) and `http-vendor` (Axios) from the small app `index` chunk via Rolldown `output.codeSplitting.groups`; content-hashed assets, CSS code splitting, gzip size reporting, `sourcemap: false`; Express API uses `compression`
  - **Environment mapping:** client `api.js` uses `VITE_API_URL || '/api'` (set in Vercel for production; Vite dev/preview proxy `VITE_API_PROXY` locally); server reads `PORT` (injected by Render), `NODE_ENV` (shown by `/api/health`), and comma-separated `CLIENT_ORIGIN` for CORS; `.env.example` and `client/.env.production.example` document every variable
  - **Platform configs:** `vercel.json` sets client install/build commands, `outputDirectory: client/dist`, and SPA rewrite; `render.yaml` describes the Render Node web service with health check and `CLIENT_ORIGIN` left as a dashboard secret; README explains deploying from the monorepo via Root Directory settings
- **Implemented:**
  - Release Board app: publish releases (`version`, `title`, `channel`, `notes`) and browse release history with channel badges, stats, dates, loader, error + Retry, and `API online · <NODE_ENV>` status pill
  - Express API with `createApp()`: `GET /api/health`, `GET /api/releases`, `POST /api/releases`, CORS from `CLIENT_ORIGIN`, compression, and validation (version format/uniqueness `409`, title 3-80 chars, notes max 300, channel enum, invalid JSON `400`, unknown route `404`)
  - Production build verified: `dist/assets` contains hashed `react-vendor`, `http-vendor`, `index` JS chunks and CSS; local `vite preview` on `http://localhost:4173` with `/api` proxy talks to the API running with `NODE_ENV=production`
  - Automated tests: 5 server tests (Node test runner: health/env mapping, seeded listing, CORS allow/deny, validation errors, create/defaults/duplicate, malformed JSON, 404) and 5 client tests (Vitest + Testing Library)
  - README with design choices, bundler details, env mapping table, Vercel/Render deployment steps, and run/build/test commands

#### Day 6 - Task 1: Schemas Design Mongoose — Library Management System

- **Level:** 6
- **Folder:** `portal task/day6-task1`
- **About:** Establish structured collections, validation, and virtuals in MongoDB data models for a Library Management System. New today: tests for edge cases — empty, very large and wrong-type input. Keep doing: README, input checks, tests, design choices explanation, error handling.
- **Design choices:**
  - Three collections — `Book`, `Member`, `Loan` — with `Loan.book` and `Loan.member` ObjectId references populated for relational responses
  - `availableCopies` is stored on `Book` so availability checks are atomic per loan request; returns are capped at `copies` so shelf counts never exceed the total
  - Clock-dependent fields (`isOverdue`, `fine`, `status`) are Mongoose virtuals computed on read via `toJSON: { virtuals: true }`, so they stay accurate without background jobs
  - Raw-JSON validation middleware runs before Mongoose because Mongoose silently casts wrong types (`title: 42` → `"42"`); clear `400` messages are returned for wrong types, empty values and over-long strings
  - Tests use `mongodb-memory-server` so unique indexes and `populate()` behave like a real MongoDB without a local install
  - Loan policy (`LOAN_DAYS`, `FINE_PER_DAY`) and runtime settings live in `.env` / `.env.example`, not in code
- **Implemented:**
  - `models/Book.js` — title 2–120, author 2–80, normalized unique ISBN, category enum, copies 0–500 whole number, virtuals `isAvailable` and `availabilityLabel`
  - `models/Member.js` — validated name, unique lowercase email, `membershipType` enum, `active`, `joinedAt`, virtuals `initials` and `membershipLabel`
  - `models/Loan.js` — required `book`/`member` refs, `borrowedAt`, `dueDate` (default 14 days), `returnedAt`, virtuals `isReturned`, `isOverdue`, `overdueDays`, `daysUntilDue`, `fine`, `status`
  - REST routes under `/api/books`, `/api/members`, `/api/loans` (list/get/create/delete, member loans, loan create/return with availability updates and conflict checks)
  - Global error handler: Mongoose validation `400`, cast errors `400`, duplicate keys `409`, malformed JSON `400`, payload over `20kb` `413`, unknown route `404`, structured JSON request logs
  - Automated tests: 4 model tests + 4 API integration tests (8 passing)
  - README with design choices, model/API tables, edge-case list, environment variables and test notes

#### Day 6 - Task 2: React Dashboard Modular Views — Library Management System

- **Level:** 6
- **Folder:** `portal task/day6-task2`
- **About:** Draft a modular UI passing state down through functional components with Tailwind styling for a Library Management System. New today: tests for edge cases — empty, very large and wrong-type input. Keep doing: README, input checks, tests, design choices explanation, error handling.
- **Design choices:**
  - Explicit prop drilling instead of Context: the tree is shallow and `App` is the single source of truth for `books`, `members`, `loans`, `view` and `search`; Day 7 introduces Context
  - `books` and `loans` are separate collections; availability is updated together with loan creation/return so catalogue and circulation views always agree
  - Pure validation utilities (`src/utils/validation.js`) hold the rules and are shared by the forms and the edge-case tests, including wrong-type inputs a browser form cannot easily produce
  - ISBNs are normalized (hyphens/spaces stripped) before duplicate checks, so `978-0-13-475759-9` matches `9780134757599`
  - Defensive components (`safeList`, guarded date formatting) plus an `ErrorBoundary` around `App` give two layers of protection against malformed data or render failures
  - Local seed data keeps the task focused on React composition and state flow; Day 7 swaps it for hook-based API calls
- **Implemented:**
  - 9 functional components: `Sidebar`, `Topbar`, `StatCards`, `BookTable`, `BookForm`, `MemberGrid`, `LoanForm`, `LoanList`, `ErrorBoundary`
  - Three views: Catalogue (search + availability + book form), Members (tier/status/open-loan counts), Circulation (loans with active/overdue/returned badges + lend/return forms)
  - Book input checks (title, author, ISBN, copies, category, duplicate ISBN) and loan checks (valid ids, existing records, active member, available copy, no duplicate open loan)
  - Tailwind CSS v4 via `@tailwindcss/vite`; loading-safe rendering of invalid dates and malformed list props
  - Automated tests: 9 Vitest + Testing Library tests covering stats, search, empty/over-long/wrong-type input, add/duplicate book, members, loan/return flow, validation utilities and ErrorBoundary recovery
  - README with design choices, component structure, run/test steps and edge-case list

### Screenshots

| Task | Screenshot |
| ---- | ---------- |
| Day 1 - Task 1 | <img src="portal%20task/day1-task1/screenshot.png" width="420" alt="Day 1 Task 1 screenshot" /> |
| Day 1 - Task 2 | <img src="portal%20task/day1-task2/screenshot.png" width="420" alt="Day 1 Task 2 screenshot" /> |
| Day 2 - Task 1 | <img src="portal%20task/day2-task1/screenshot.png" width="420" alt="Day 2 Task 1 screenshot" /> |
| Day 2 - Task 2 | <img src="portal%20task/day2-task2/screenshot.png" width="420" alt="Day 2 Task 2 screenshot" /> |
| Day 3 - Task 1 | <img src="portal%20task/day3-task1/screenshot.png" width="420" alt="Day 3 Task 1 screenshot" /> |
| Day 3 - Task 2 | <img src="portal%20task/day3-task2/screenshot.png" width="420" alt="Day 3 Task 2 screenshot" /> |
| Day 4 - Task 1 | <img src="portal%20task/day4-task1/screenshot.png" width="420" alt="Day 4 Task 1 screenshot" /> |
| Day 4 - Task 2 | <img src="portal%20task/day4-task2/screenshot.png" width="420" alt="Day 4 Task 2 screenshot" /> |
| Day 6 - Task 1 | <img src="portal%20task/day6-task1/screenshot.png" width="420" alt="Day 6 Task 1 screenshot" /> |
| Day 6 - Task 2 | <img src="portal%20task/day6-task2/screenshot.png" width="420" alt="Day 6 Task 2 screenshot" /> |

### Tech Stack

- **Backend:** Node.js, Express, MongoDB, Mongoose, JWT (`jsonwebtoken`), `bcryptjs`, `cookie-parser`, `dotenv`, Socket.IO, `cors`, `compression`
- **Frontend:** React, Vite (Rolldown production builds), Tailwind CSS, Axios, `socket.io-client`
- **Testing:** Node test runner, Vitest, Testing Library, `mongodb-memory-server`

### Prerequisites

- Node.js 20+ and npm
- MongoDB running locally for `day2-task1`, `day3-task1`, `day4-task1`, and `day6-task1` (or provide a `MONGODB_URI`)

### Run a Portal Task

Each task folder contains its own `README.md`. From the repository root:

```bash
# Full-stack tasks (Day 1 Task 1, Day 3 Task 1, Day 3 Task 2, Day 4 Task 1, Day 4 Task 2)
cd "portal task/day3-task1"
npm run install:all
npm run dev

# Single-project tasks (Day 1 Task 2, Day 2 Task 1, Day 2 Task 2, Day 6 Task 1, Day 6 Task 2)
cd "portal task/day2-task2"
npm install
npm run dev

# Day 6 Task 2 library dashboard
cd "portal task/day6-task2"
npm install
npm run dev
```

For the Day 4 Task 2 optimized build and local production check:

```bash
cd "portal task/day4-task2"
npm run install:all
npm run build
npm run preview   # serves client/dist on http://localhost:4173 with the /api proxy
```

Default URLs:

- Client: http://localhost:5173
- Server: http://localhost:5000

Copy `.env.example` to `.env` inside each project if an `.env` file is missing.

### Run Automated Tests

```bash
cd "portal task/day3-task1"
npm test

cd "portal task/day3-task2"
npm test

cd "portal task/day4-task1"
npm test

cd "portal task/day4-task2"
npm test

cd "portal task/day6-task1"
npm test

cd "portal task/day6-task2"
npm test
```

`day3-task1`, `day4-task1`, and `day6-task1` server tests use `mongodb-memory-server`, so a local MongoDB is not required for testing (the first run downloads and caches a MongoDB binary). `day4-task2`, `day6-task2` tests run without a database.

## HTML, CSS & JavaScript Practical Assignment

Located in `Class Task/HTML-CSS-JS Practical/`. All 10 questions are implemented:

| Question | Topic | Location |
| -------- | ----- | -------- |
| Q1 | Heading, paragraph, image, footer | `q1-basic-webpage/index.html` |
| Q2 | Personal portfolio (name, photo, hobbies, education) | `q2-portfolio/index.html` |
| Q3 | Student registration form | `q3-student-registration/index.html` |
| Q4 | CSS selectors and text styling | `q4-css-selectors/index.html` |
| Q5 | Navigation bar with hover effects | `q5-navbar-hover/index.html` |
| Q6 | Responsive card layout (CSS Grid) | `q6-responsive-cards/index.html` |
| Q7 | Variables of different data types | `q2-portfolio` -> JS Tasks |
| Q8 | Calculator with basic arithmetic | `q2-portfolio` -> JS Tasks |
| Q9 | Grades and multiplication tables | `q2-portfolio` -> JS Tasks |
| Q10 | To-Do List (add, complete, delete) | `q2-portfolio` -> JS Tasks |

Questions 7-10 are built directly inside the portfolio page. All pages are self-contained with local SVG images and no external libraries.

### Assignment Screenshots

| Question | Screenshot |
| -------- | ---------- |
| Q1 - Basic Webpage | <img src="Class%20Task/HTML-CSS-JS%20Practical/q1-basic-webpage/screenshot.png" width="420" alt="Q1 Basic Webpage screenshot" /> |
| Q2 - Portfolio | <img src="Class%20Task/HTML-CSS-JS%20Practical/q2-portfolio/screenshot.png" width="420" alt="Q2 Portfolio screenshot" /> |
| Q3 - Student Registration | <img src="Class%20Task/HTML-CSS-JS%20Practical/q3-student-registration/screenshot.png" width="420" alt="Q3 Student Registration screenshot" /> |
| Q4 - CSS Selectors | <img src="Class%20Task/HTML-CSS-JS%20Practical/q4-css-selectors/screenshot.png" width="420" alt="Q4 CSS Selectors screenshot" /> |
| Q5 - Navbar Hover | <img src="Class%20Task/HTML-CSS-JS%20Practical/q5-navbar-hover/screenshot.png" width="420" alt="Q5 Navbar Hover screenshot" /> |
| Q6 - Responsive Cards | <img src="Class%20Task/HTML-CSS-JS%20Practical/q6-responsive-cards/screenshot.png" width="420" alt="Q6 Responsive Cards screenshot" /> |
| Q7 - Variables & Data Types | <img src="Class%20Task/HTML-CSS-JS%20Practical/q2-portfolio/q7-screenshot.png" width="420" alt="Q7 Data Types screenshot" /> |
| Q8 - Calculator | <img src="Class%20Task/HTML-CSS-JS%20Practical/q2-portfolio/q8-screenshot.png" width="420" alt="Q8 Calculator screenshot" /> |
| Q9 - Grades & Tables | <img src="Class%20Task/HTML-CSS-JS%20Practical/q2-portfolio/q9-screenshot.png" width="420" alt="Q9 Grades and Tables screenshot" /> |
| Q10 - To-Do List | <img src="Class%20Task/HTML-CSS-JS%20Practical/q2-portfolio/q10-screenshot.png" width="420" alt="Q10 To-Do List screenshot" /> |

### Run the Assignment

Open any `index.html` in a browser, or serve the folder:

```bash
cd "Class Task/HTML-CSS-JS Practical"
npx serve .
```

## Notes

- `.env` files and `node_modules/` are intentionally not committed; `.env.example` files are included.
- Each task was verified with automated tests and/or browser testing.
