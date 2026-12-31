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
│   ├── day5-task1/   # Full MERN Project Init (Library Management System)
│   │   ├── client/   # React + Vite + Tailwind catalogue UI with error/retry states
│   │   └── server/   # Express API, JSON logger, process guards, error handler, tests
│   ├── day4-task2/   # Production Bundler Optimize
│   │   ├── client/   # React Release Board, optimized Vite config, client tests
│   │   ├── server/   # Express API (health, releases), env/CORS mapping, server tests
│   │   ├── vercel.json
│   │   └── render.yaml
│   ├── day5-task2/   # Express Server Architecture (Library Management System)
│   │   └── (routes, validation middleware, logger, process guards, tests)
│   ├── day6-task1/   # Schemas Design Mongoose (Library Management System)
│   │   ├── models/   # Book, Member, Loan schemas with validation + virtuals
│   │   ├── middleware/ # Raw JSON type validation + global error handler
│   │   ├── routes/   # books, members, loans REST routes
│   │   └── test/     # 8 tests on mongodb-memory-server
│   ├── day6-task2/   # React Dashboard Modular Views (Library Management System)
│   │   └── src/      # App, 9 modular components, validation utils, seed data, tests
│   ├── day7-task1/   # JWT Auth Middleware Guard (Library Management System)
│   │   ├── client/   # AuthContext, auth screens, protected catalogue, tests
│   │   └── server/   # JWT cookie auth API, role guards, config module, tests
│   ├── day7-task2/   # Context State & Hook Sync (Library Management System)
│   │   ├── client/   # LibraryContext, resource/debounce hooks, dashboard panels, tests
│   │   └── server/   # Express API with env-driven policy, store, validation, tests
│   ├── day8-task1/   # Interactive REST CRM Model (Library Management System)
│   │   ├── client/   # React + Socket.IO real-time relational UI, tests
│   │   └── server/   # Express + Mongoose + Socket.IO CRM API, tests
?   ??? day8-task2/   # Production Bundler Optimize (Library Management System)
?   ?   ??? client/   # Optimized Vite build (vendor chunk split), tests
?   ?   ??? server/   # Express API with CORS/compression/env mapping, tests
?   ?   ??? vercel.json
?   ?   ??? render.yaml
?   ??? day9-task1/   # Full MERN Project Init (Hospital Appointment Booking)
?   ?   ??? client/   # React booking UI, Vite proxy, tests
?   ?   ??? server/   # Express API, validation, logger/error handler, tests
?   ??? day9-task2/   # Express Server Architecture (Hospital Appointment Booking)
?   ??? day10-task1/  # Mongoose Schemas (Hospital Appointment Booking)
?   ??? day10-task2/  # React Dashboard Modular Views (Hospital Appointment Booking)
?   ??? day11-task1/  # JWT Auth Middleware Guard (Hospital Appointment Booking)
?   ??? day11-task2/  # Context State & Hook Sync (Hospital Appointment Booking)
?   ??? day12-task1/  # Interactive REST CRM Model (Hospital Appointment Booking)
?   ??? day12-task2/  # Production Bundler Optimize (Hospital Appointment Booking)
?       ??? routes/   # Appointment/doctor routes
?       ??? middleware/ # Validation + global error handler
?       ??? lib/      # Logger
?       ??? test/     # Node tests
├── .github/workflows/ci.yml   # Runs task tests on every push/PR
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
| **Day 5 - Task 1** | Full MERN Project Init (Library) | Sibling `client/` (React + Vite + Tailwind) and `server/` (Express) with `concurrently`, Vite `/api` proxy, seeded catalogue + search, structured JSON logger, process guards, global error handler, server + client tests |
| **Day 5 - Task 2** | Express Server Architecture (Library) | Server-only Express API: CRUD routes with search/category filters, layered validation middleware, normalized ISBN + duplicate `409`, structured JSON logging, no-crash process guards, `400`/`413`/`404`/`500` error mapping, tests |
| **Day 7 - Task 1** | JWT Auth Middleware Guard (Library) | JWT sessions in httpOnly cookies, bcrypt hashing, `auth` + `requireRole` middleware guards, React `AuthContext` session restore, reader vs librarian permissions, all settings in env config (`JWT_SECRET`, `COOKIE_*`, `BCRYPT_ROUNDS`), server + client tests |
| **Day 7 - Task 2** | Context State & Hook Sync (Library) | `LibraryContext` shares synced state; `useLibraryResource` hook (Axios + `useEffect`) with loaders, abort/stale-response guards, retry; debounced search, per-panel error recovery, env-driven policy on both sides (`BORROW_DAYS`, `FINE_PER_DAY`, `VITE_SEARCH_DEBOUNCE_MS`), server + client tests |
| **Day 8 - Task 1** | Interactive REST CRM Model (Library) | Relational `Shelf` + `Book` (ObjectId ref + `populate`), REST CRUD/search, Socket.IO `library:changed` real-time refetch, React hook with optimistic updates, validation + edge-case tests, env config |
| **Day 8 - Task 2** | Production Bundler Optimize (Library) | Vite production build with `react-vendor`/`http-vendor` chunk split, hashed assets, no sourcemaps; Express API with CORS allowlist + compression + env mapping; Vercel/Render configs; tests + CI on push |
| **Day 9 - Task 1** | Full MERN Project Init (Hospital Appointment Booking) | Sibling client/server MERN init with `concurrently`, env-driven config/proxy, validated booking API, in-memory store, structured logging + safe error handling, tests, and measured timing numbers in README |
| **Day 9 - Task 2** | Express Server Architecture (Hospital Appointment Booking) | Layered Express API with routing, validation middleware, global JSON error handler, env config, doctor/day capacity rules, status updates, edge-case tests, and measured timing numbers in README |
| **Day 10 - Task 1** | Schemas Design Mongoose (Hospital Appointment Booking) | Mongoose Doctor/Patient/Appointment schemas with validation, virtuals, indexes, env config, tests, one-command Docker run, and timing numbers |
| **Day 10 - Task 2** | React Dashboard Modular Views (Hospital Appointment Booking) | Modular React dashboard (state down via components) + Tailwind + validated Express API, Docker one-command run, tests, timing numbers |
| **Day 11 - Task 1** | JWT Auth Middleware Guard (Hospital Appointment Booking) | JWT cookie auth, AuthContext session restore, protected routes, rate limiting, security check, Docker one-command run, tests, timing numbers |
| **Day 11 - Task 2** | Context State & Hook Sync (Hospital Appointment Booking) | useEffect/Axios hook sync with loaders/errors, validated API, helmet/rate-limit/CORS hardening, security check, Docker one-command run, tests, timing numbers |
| **Day 12 - Task 1** | Interactive REST CRM Model (Hospital Appointment Booking) | Relational Mongoose models + REST + Socket.IO real-time refetch CRM, security check, trade-off report, Docker one-command run, tests, timing numbers |
| **Day 12 - Task 2** | Production Bundler Optimize (Hospital Appointment Booking) | Vite vendor chunk split + env-mapped deploy (Vercel/Render/Docker), compression/helmet/rate-limit, security check, trade-off report, tests, timing numbers |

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

#### Day 5 - Task 1: Full MERN Project Init — Library Management System

- **Level:** 5
- **Folder:** `portal task/day5-task1`
- **About:** Create sibling `client/` and `server/` projects for a Library Management System, configure `concurrently`, and wire baseline environmental proxies. New today: handle errors without crashing and log what went wrong. Keep doing: README, input checks, tests, design choices explanation.
- **Design choices:**
  - A tiny injectable JSON logger instead of a logging library: greppable single-line entries, testable without console patching
  - Centralised logging in the global error handler so every failure (bad JSON, 404, validation, 500) leaves a structured trace with method/path/status
  - Process guards log `uncaughtException`/`unhandledRejection` and keep the server responding; guards return a cleanup function so tests can detach them
  - Validation lives in middleware, rejecting wrong types explicitly instead of relying on coercion; an injected in-memory store lets a Mongoose store replace it later without route changes
  - Client treats any API failure as recoverable (banner + Retry), so an offline API never blanks the page
- **Implemented:**
  - Sibling `client/` (React + Vite + Tailwind) and `server/` (Express), root `npm run dev` via `concurrently`, `install:all` script
  - Vite proxies `/api` to `VITE_API_PROXY`; library endpoints: health, seeded catalogue, `?search=`, single book, add book
  - Input checks: title/author lengths, whole-number copies 0–500, category enum, clear `400` messages for empty/wrong-type/very large input, `413` over `20kb`
  - UI: status pill, stat cards, search validation, add-book form, category badges, loading/error/empty states
  - Automated tests: 7 server tests (including error-handler and process-guard tests) and 5 client tests
  - README with design choices, structure, API/env tables, run/test steps

#### Day 5 - Task 2: Express Server Architecture — Library Management System

- **Level:** 5
- **Folder:** `portal task/day5-task2`
- **About:** Craft Express.js core routes, validation middleware, and global server-side error handlers for a Library Management System. New today: handle errors without crashing and log what went wrong. Keep doing: README, input checks, tests, design choices explanation.
- **Design choices:**
  - Layered validation middleware shared by create and update keeps route handlers small and messages consistent; errors flow to one central handler via `next()`
  - Global error handler maps malformed JSON (`400`), oversized bodies (`413`), unknown routes (`404`) and unexpected throws (`500` with details only in logs)
  - `20kb` JSON limit rejects oversized payloads before validation runs
  - In-memory injected store keeps the task about architecture; a Mongoose layer can replace it without touching routes
  - ISBN normalization (strip hyphens/spaces) makes `978-0-13-475759-9` and `9780134757599` the same book, preventing duplicates
- **Implemented:**
  - Core routes: health, list with `search`/`category` filters, get, create, `PATCH` partial update, delete under `/api/books`
  - `validateCreateBook`/`validateUpdateBook` middleware: required fields, types, lengths, ISBN format, numeric ranges, category enum
  - Business checks: duplicate ISBN `409`, invalid numeric id `400`, empty patch `400 No valid fields to update`
  - Structured JSON logger with `LOG_LEVEL`; no-crash process guards with cleanup functions
  - Automated tests: 5 server tests covering CRUD flow, validation edge cases, duplicate `409`, malformed JSON, 404 and a route exception returning a clean `500`
  - README with design choices, structure, API/validation tables, run/test steps

#### Day 7 - Task 1: JWT Auth Middleware Guard — Library Management System

- **Level:** 7
- **Folder:** `portal task/day7-task1`
- **About:** Store user session state in React Context and protect Express API routes via JWT cookie headers. New today: move settings out of code into config files or environment variables. Keep doing: README, input checks, tests, design choices, error handling, edge-case tests.
- **Design choices:**
  - httpOnly cookies instead of localStorage JWTs: JavaScript cannot read the cookie, removing the most common XSS token-theft path; the browser attaches it to `/api` automatically via the Vite proxy
  - `sameSite=lax` blocks cross-site POSTs from carrying the cookie (basic CSRF protection); `secure` is driven by `NODE_ENV` through config
  - `config.js` with `loadConfig(env)` centralises parsing, defaults and production validation (`JWT_SECRET` must be ≥16 chars in production); tests call it directly without mutating global env
  - `role` is signed into the JWT so `requireRole` can reject unauthorized mutations without a DB lookup; `/auth/me` still loads the fresh user document
  - `select: false` + `toJSON` transform guarantee password hashes are never returned; login opts in with `.select('+password')` only for comparison
  - Client validation mirrors the server's messages for immediate feedback while the server stays authoritative
- **Implemented:**
  - Auth API: register (bcrypt with `BCRYPT_ROUNDS`), login, logout (clears cookie with matching options), protected `/auth/me`
  - `auth` middleware (missing `401 Not authenticated`, malformed/expired `401 Invalid or expired token`) and `requireRole('librarian')` (`403`)
  - Protected `/api/books`: any session can list/search; librarian-only create/delete with populated `addedBy`
  - React `AuthContext` restores the session via `/auth/me` (`user`, `checking`, `login`, `register`, `logout`); session loader, split auth screen, dashboard with user chip/role pill/sign-out; readers get read-only views
  - Env/config: server `JWT_SECRET`, `JWT_EXPIRES_IN`, `COOKIE_NAME`, `COOKIE_MAX_AGE_MS`, `BCRYPT_ROUNDS`, `LOG_LEVEL`, `MONGODB_URI`; client `VITE_API_BASE`, `VITE_API_PROXY`, `VITE_APP_NAME`
  - Automated tests: 8 server integration tests (`mongodb-memory-server`) + 7 client tests
  - README with design choices, structure, API/env tables, run/test steps

#### Day 7 - Task 2: Context State & Hook Sync — Library Management System

- **Level:** 7
- **Folder:** `portal task/day7-task2`
- **About:** Connect frontend hooks (`useEffect`/Axios) to proxy calls with clean loaders and errors. New today: move settings out of code into config files or environment variables. Keep doing: README, input checks, tests, design choices, error handling, edge-case tests.
- **Design choices:**
  - Context replaces Day 6's prop drilling because four panels need the same data and mutations must refresh several views at once
  - One generic `useLibraryResource` hook centralises loader/error/retry/cancellation logic; each list only supplies a `useCallback` fetcher whose dependency array drives when the effect re-runs
  - `AbortController` + request-id guards prevent the classic hook race where a slow older response overwrites a newer one during fast filter changes
  - `useDebouncedValue` delays search queries (`VITE_SEARCH_DEBOUNCE_MS`); a "Syncing..." chip shows while stale rows stay visible instead of flashing a spinner
  - Separate `loaded` flag keeps first-load spinners distinct from background refreshes so lists never flash empty
  - Server policy (`BORROW_DAYS`, `FINE_PER_DAY`, `MAX_COPIES`) lives in env, is published via `/api/health` and shown in the header pill — the client never hardcodes a duplicate
- **Implemented:**
  - `LibraryContext` + `useLibraryResource` + `useDebouncedValue`: synced health/members/books/loans, actions that validate, call the API, then resync affected hooks
  - Express API with env-driven config: health (policy), books search/category + create with duplicate `409`, members, loans with status filter and decorated `status`/`overdueDays`/`fine`, return with availability restore; inactive member/no copies/duplicate open loan conflicts as `409`
  - UI: API policy pill, stat cards, debounced catalogue search with Syncing chip, Clear-filters/no-match/empty states, issue-loan form (available books + active members only), loans panel with status tabs and Return buttons, per-panel error banners with Retry, ErrorBoundary
  - Automated tests: 6 server tests + 10 client tests
  - README with design choices, structure, API/env tables, edge cases, run/test steps

#### Day 8 - Task 1: Interactive REST CRM Model — Library Management System

- **Level:** 8 (Intermediate)
- **Folder:** `portal task/day8-task1`
- **About:** Combine React state and Express/Mongo queries for a complete relational real-time listing. New today: run tests automatically on every push (GitHub Actions). Keep doing: README, input checks, tests, design choices, error handling, edge-case tests, settings outside code.
- **Design choices:**
  - Two collections (`Shelf`, `Book`) with `Book.shelf` as an ObjectId reference; `populate('shelf', 'name location')` returns joined rows so the UI renders relational data directly
  - Socket.IO emits a single `library:changed` event after every mutation; clients silently refetch both lists (simple, drift-free) while the acting client also applies the API response optimistically
  - A `useLibraryCrm` hook owns server state (loading/loaded/error/live/lists/mutations) with a request-id guard to prevent stale refetches from overwriting newer data
  - Vite proxies `/api` and `/socket.io` (WebSocket) to Express so the client uses same-origin requests with no hardcoded CORS URLs in dev
  - Validation on both sides with matching messages; server enforces real constraints (existing shelf, duplicate ISBN `409`, invalid id `400`)
  - Settings in env/config (`PORT`, `MONGODB_URI`, `LOG_LEVEL`, `JSON_LIMIT`, `CLIENT_ORIGIN`, `VITE_*`)
- **Implemented:**
  - Models: `Shelf` (name/location + `bookCount` virtual) and `Book` (title/author/isbn/category/copies + `shelf` ref + `isAvailable` virtual)
  - Routes: shelf list/create, book list/search/filter/create/patch/delete, health; global error handler maps validation/cast/duplicate/JSON/size/404 errors
  - React UI: stat cards, live-sync badge, shelf panel with counts, book form, relational table with remove, loader/error+Retry/empty states
  - Automated tests: 5 server tests (Node + `mongodb-memory-server`, including real Socket.IO broadcast) and 7 client tests (Vitest + Testing Library)
  - GitHub Actions CI (`.github/workflows/ci.yml`) runs task tests on every push/PR

#### Day 8 - Task 2: Production Bundler Optimize — Library Management System

- **Level:** 8 (Intermediate)
- **Folder:** `portal task/day8-task2`
- **About:** Deploy web client and server to platforms with proper environment variable mapping. New today: run tests automatically on every push (GitHub Actions). Keep doing: README, input checks, tests, design choices, error handling, edge-case tests, settings outside code.
- **Design choices:**
  - Vite 8 / Rolldown production build splits vendor code into long-term-cacheable chunks (`react-vendor`, `http-vendor`) via `codeSplitting.groups`; app code stays small; hashed assets, `sourcemap: false`, `cssCodeSplit: true`, gzip size reporting
  - `VITE_API_URL` maps the client to `/api` locally (proxy) or a real Render URL in production without code changes
  - Server CORS allowlist is driven by comma-separated `CLIENT_ORIGIN` env so only the deployed Vercel frontend is allowed; `PORT`/`NODE_ENV`/`APP_NAME`/`JSON_LIMIT` are env-mapped and surfaced by `/api/health`
  - `compression()` reduces payload size; validation and JSON error mapping stay consistent
  - Platform configs included: `vercel.json` (build client, SPA rewrite) and `render.yaml` (Node web service, health check)
- **Implemented:**
  - Library Catalogue app: health status pill (env-mapped), search, validated add-book form, catalogue table, loader/error+Retry states
  - Production build verified (`npm run build`): separate `react-vendor` (217.50 kB / 68.01 kB gzip), `http-vendor` (62.17 kB / 22.54 kB gzip), app chunk (9.69 kB / 3.28 kB gzip), hashed CSS
  - Server: `/api/health`, `/api/books` list/search/create with validation, duplicate ISBN `409`, CORS allow/deny, bad JSON/oversized body handling
  - Automated tests: 5 server tests + 5 client tests
  - README with build output, env mapping table, Vercel/Render deployment steps

#### Day 9 - Task 1: Full MERN Project Init ? Hospital Appointment Booking

- **Level:** 9 (Intermediate)
- **Folder:** `portal task/day9-task1`
- **About:** Start MERN project with clear folder structure and dependency setup. New today: measure how long it takes and put the numbers in README. Keep doing: README, input checks, tests, design choices, error handling, edge-case tests, settings outside code, run tests automatically on every push.
- **Design choices:**
  - Root `concurrently` runs sibling `client` (Vite/React) + `server` (Express) together; `install:all` installs all packages
  - Settings live outside code: `server/config.js` loads `.env` (PORT/NODE_ENV/LOG_LEVEL/JSON_LIMIT/CLIENT_ORIGIN/APP_NAME/SLOT_MINUTES); client reads `VITE_API_PROXY`/`VITE_API_URL`/`VITE_APP_NAME`; `.env.example` committed, real `.env` ignored
  - Appointment API validates required fields, types, phone format, doctor id, ISO date, and future-date rule; store blocks double-booked doctor slots (409)
  - Global JSON error handler + structured logger; `uncaughtException`/`unhandledRejection` are logged so the process stays alive
  - Node tests + Vitest UI tests cover config, validation, invalid JSON, 404, booking flow, and edge cases
- **Tests:** `npm test` (5 server + 5 client tests)

#### Day 9 - Task 2: Express Server Architecture ? Hospital Appointment Booking

- **Level:** 9 (Intermediate)
- **Folder:** `portal task/day9-task2`
- **About:** Set up Express server and define core routes. New today: measure how long it takes and put the numbers in README. Keep doing: README, input checks, tests, design choices, error handling, edge-case tests, settings outside code, run tests automatically on every push.
- **Design choices:**
  - Layered Express architecture: config/env -> app wiring -> routes -> validation middleware -> store (business rules) -> global error handler/logger
  - Routes: health, doctors, list/create/get appointments, and PATCH status (`booked|completed|cancelled`)
  - Validation middleware enforces required fields/types/lengths/phone/ids/dates/future-date/status enum; store enforces doctor slot conflicts and per-doctor-per-day capacity (`MAX_APPOINTMENTS_PER_DOCTOR_DAY`)
  - Central error handler returns JSON for 400/404/409/413/500, handles malformed JSON, and logs request context; process-level handlers keep server alive
  - Node built-in tests cover config, happy path, validation, conflict/capacity, invalid ids, status transitions, and 404
- **Tests:** `npm test` (5 tests)

#### Day 10 - Task 1: Schemas Design Mongoose ? Hospital Appointment Booking

- **Level:** 10 (Intermediate)
- **Folder:** `portal task/day10-task1`
- **About:** Establish structured collections, validation, and virtuals in Mongoose data models. New today: make it production-ready (package/deploy so anyone can run it with one command). Keep doing: README, input checks, tests, design notes, error handling, edge-case tests, settings outside code, tests on every push, timings.
- **Design notes:** Doctor/Patient/Appointment schemas with required-field/format validation, virtuals (`label`, `age`, `isUpcoming`), indexes (unique email, doctor+slot), env-driven config, safe JSON error handling/logging.
- **One-command run:** `docker compose up --build`
- **Tests:** `npm test` (4 tests, mongodb-memory-server)

#### Day 10 - Task 2: React Dashboard Modular Views ? Hospital Appointment Booking

- **Level:** 10 (Intermediate)
- **Folder:** `portal task/day10-task2`
- **About:** Draft a modular UI passing state down through functional components with Tailwind styling. New today: make it production-ready (one command). Keep doing: README, input checks, tests, design notes, error handling, edge-case tests, settings outside code, tests on every push, timings.
- **Design notes:** `App` owns state; modular `StatsCards`/`DoctorList`/`AppointmentForm`/`AppointmentList` components receive props/callbacks; validated API + env config; Docker serves built client + API.
- **One-command run:** `docker compose up --build`
- **Tests:** server 4 + client 3

#### Day 11 - Task 1: JWT Auth Middleware Guard ? Hospital Appointment Booking

- **Level:** 11 (Intermediate)
- **Folder:** `portal task/day11-task1`
- **About:** Store user session state in React Context and protect Express API routes via JWT cookie headers. New today: security check (secrets, unsafe input, open permissions). Keep doing: README, input checks, tests, design notes, error handling, edge-case tests, settings outside code, tests on every push, timings, one-command run.
- **Design notes:** bcrypt + JWT httpOnly cookie auth, `AuthContext` session restore, protected appointment routes, rate-limited auth, env-configured secrets/CORS.
- **Security check:** no secrets in code, validated input, restricted CORS, server-assigned role, safe errors, body/rate limits.
- **One-command run:** `docker compose up --build`
- **Tests:** server 3 + client 1

#### Day 11 - Task 2: Context State & Hook Sync ? Hospital Appointment Booking

- **Level:** 11 (Intermediate)
- **Folder:** `portal task/day11-task2`
- **About:** Connect frontend hooks (useEffect/Axios) to proxy calls, handling clean loaders and errors. New today: security check. Keep doing: README, input checks, tests, design notes, error handling, edge-case tests, settings outside code, tests on every push, timings, one-command run.
- **Design notes:** `useAppointments` hook syncs filters to API with loading/error/retry states; validated server inputs; helmet/CORS allowlist/rate limit/body limit.
- **Security check:** no secrets in code, input validation, safe JSON errors, hardened headers/rate limits/CORS.
- **One-command run:** `docker compose up --build`
- **Tests:** server 4 + client 1

#### Day 12 - Task 1: Interactive REST CRM Model ? Hospital Appointment Booking

- **Level:** 12 (Intermediate)
- **Folder:** `portal task/day12-task1`
- **About:** Combine React state and Express/Mongo queries to represent a complete relational real-time listing. New today: trade-off/limits/next-improvements report. Keep doing: README, input checks, tests, design notes, error handling, edge-case tests, settings outside code, tests on every push, timings, one-command run, security check.
- **Design notes:** relational `Doctor`/`Appointment` (ObjectId + populate), REST CRUD/search/filter, Socket.IO `appointment:changed` refetch, Docker one-command run.
- **Security check:** no secrets in code, validation, helmet/CORS/rate limit/body limit, safe errors.
- **Trade-offs:** simple refetch-on-event over delta sync; demo conflict guard over distributed transactions; next: auth/pagination/audit/reminders.
- **Tests:** server 3 + client 1

#### Day 12 - Task 2: Production Bundler Optimize ? Hospital Appointment Booking

- **Level:** 12 (Intermediate)
- **Folder:** `portal task/day12-task2`
- **About:** Deploy web client and server to platforms with proper environment variables mapping. New today: trade-off/limits/next-improvements report. Keep doing: README, input checks, tests, design notes, error handling, edge-case tests, settings outside code, tests on every push, timings, one-command run, security check.
- **Design notes:** Vite manual vendor chunks (`react-vendor`, `http-vendor`), env mapping, compression/caching/static serve, Vercel+Render+Docker deploy configs.
- **Security check:** no secrets in code, validation, helmet/CORS allowlist/rate limit/body limit, safe errors.
- **Trade-offs:** explicit chunking vs framework defaults; split Vercel/Render vs single-origin Docker; next: DB/auth/CSP tuning/monitoring/E2E.
- **Tests:** server 3 + client 1; production build verified.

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
| Day 5 - Task 1 | <img src="portal%20task/day5-task1/screenshot.png" width="420" alt="Day 5 Task 1 screenshot" /> |
| Day 5 - Task 2 | <img src="portal%20task/day5-task2/screenshot.png" width="420" alt="Day 5 Task 2 screenshot" /> |
| Day 7 - Task 1 | <img src="portal%20task/day7-task1/screenshot.png" width="420" alt="Day 7 Task 1 screenshot" /> |
| Day 7 - Task 2 | <img src="portal%20task/day7-task2/screenshot.png" width="420" alt="Day 7 Task 2 screenshot" /> |
| Day 8 - Task 1 | <img src="portal%20task/day8-task1/screenshot.png" width="420" alt="Day 8 Task 1 screenshot" /> |
| Day 8 - Task 2 | <img src="portal%20task/day8-task2/screenshot.png" width="420" alt="Day 8 Task 2 screenshot" /> |
| Day 9 - Task 1 | <img src="portal%20task/day9-task1/screenshot.png" width="420" alt="Day 9 Task 1 screenshot" /> |
| Day 9 - Task 2 | <img src="portal%20task/day9-task2/screenshot.png" width="420" alt="Day 9 Task 2 screenshot" /> |
| Day 10 - Task 1 | <img src="portal%20task/day10-task1/screenshot.png" width="420" alt="Day 10 Task 1 screenshot" /> |
| Day 10 - Task 2 | <img src="portal%20task/day10-task2/screenshot.png" width="420" alt="Day 10 Task 2 screenshot" /> |
| Day 11 - Task 1 | <img src="portal%20task/day11-task1/screenshot.png" width="420" alt="Day 11 Task 1 screenshot" /> |
| Day 11 - Task 2 | <img src="portal%20task/day11-task2/screenshot.png" width="420" alt="Day 11 Task 2 screenshot" /> |
| Day 12 - Task 1 | <img src="portal%20task/day12-task1/screenshot.png" width="420" alt="Day 12 Task 1 screenshot" /> |
| Day 12 - Task 2 | <img src="portal%20task/day12-task2/screenshot.png" width="420" alt="Day 12 Task 2 screenshot" /> |

### Tech Stack

- **Backend:** Node.js, Express, MongoDB, Mongoose, JWT (`jsonwebtoken`), `bcryptjs`, `cookie-parser`, `dotenv`, Socket.IO, `cors`, `compression`
- **Frontend:** React, Vite (Rolldown production builds), Tailwind CSS, Axios, `socket.io-client`
- **Testing:** Node test runner, Vitest, Testing Library, `mongodb-memory-server`

### Prerequisites

- Node.js 20+ and npm
- MongoDB running locally for `day2-task1`, `day3-task1`, `day4-task1`, `day6-task1`, `day7-task1`, and `day8-task1` (or provide a `MONGODB_URI`). Day 9/10/11/12 tasks use in-memory stores or mongodb-memory-server for tests; Docker Compose files provide Mongo where needed for one-command runs.

### Run a Portal Task

Each task folder contains its own `README.md`. From the repository root:

```bash
# Full-stack tasks (Day 1 Task 1, Day 3 Task 1, Day 3 Task 2, Day 4 Task 1, Day 4 Task 2,
#                  Day 5 Task 1, Day 7 Task 1, Day 7 Task 2, Day 8 Task 1, Day 8 Task 2, Day 9 Task 1)
cd "portal task/day3-task1"
npm run install:all
npm run dev

# Single-project tasks (Day 1 Task 2, Day 2 Task 1, Day 2 Task 2, Day 5 Task 2, Day 6 Task 1, Day 6 Task 2)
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

cd "portal task/day5-task1"
npm test

cd "portal task/day5-task2"
npm test

cd "portal task/day7-task1"
npm test

cd "portal task/day7-task2"
npm test

cd "portal task/day8-task1"
npm test

cd "portal task/day8-task2"
npm test

cd "portal task/day9-task1"
npm test

cd "portal task/day9-task2"
npm install
npm test

# Day 10-12 tasks (Hospital Appointment Booking)
cd "portal task/day10-task1" && npm run install:all && npm test
cd "portal task/day10-task2" && npm run install:all && npm test
cd "portal task/day11-task1" && npm run install:all && npm test
cd "portal task/day11-task2" && npm run install:all && npm test
cd "portal task/day12-task1" && npm run install:all && npm test
cd "portal task/day12-task2" && npm run install:all && npm test
```

`day3-task1`, `day4-task1`, `day6-task1`, `day7-task1`, and `day8-task1` server tests use `mongodb-memory-server`, so a local MongoDB is not required for testing (the first run downloads and caches a MongoDB binary). `day4-task2`, `day5-task2`, `day6-task2`, `day7-task2`, `day8-task2`, `day9-task1`, and `day9-task2` tests run without a database.

GitHub Actions also runs these task test suites on every push/PR (`.github/workflows/ci.yml`).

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
