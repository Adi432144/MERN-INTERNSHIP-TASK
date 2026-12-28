# Day 7 - Task 1: JWT Auth Middleware Guard — Library Management System

A full-stack library workspace secured with **JWT sessions in httpOnly cookies**. The Express API issues and verifies signed tokens, a `requireRole` middleware guards librarian-only mutations, and the React client restores session state through `AuthContext`.

**New today (Level 7):** every runtime setting — port, Mongo URI, JWT secret/expiry, cookie name/age/secure flag, bcrypt rounds, logger level and client API config — comes from environment variables via `config.js` / `.env` files instead of hardcoded values.

## Features

- **Auth API**
  - `POST /api/auth/register` — validates name/email/password/role, hashes password with `bcryptjs` (`BCRYPT_ROUNDS`), creates user, sets JWT cookie, returns user without password
  - `POST /api/auth/login` — case-insensitive email lookup, bcrypt compare, `401 Invalid email or password` on mismatch
  - `POST /api/auth/logout` — clears the cookie with matching path/httpOnly/secure/sameSite options
  - `GET /api/auth/me` — protected; restores the current user from the cookie
- **JWT middleware guard** (`middleware/auth.js`)
  - Reads the token from the configured cookie name (not localStorage)
  - Verifies signature/expiry; missing → `401 Not authenticated`, malformed/expired → `401 Invalid or expired token`
  - `requireRole('librarian')` returns `403 Librarian access required` for readers
- **Protected library routes** (`/api/books`)
  - `GET /api/books` — any authenticated session (`?search=` supported), populated `addedBy`
  - `POST /api/books` — librarian only; validates and normalizes book input; duplicate ISBN → `409`
  - `DELETE /api/books/:id` — librarian only; invalid id → `400 Invalid _id`, missing → `404`
- **React session state (`AuthContext`)**
  - On load calls `GET /api/auth/me` to restore the session, exposing `user`, `checking`, `login`, `register`, `logout`
  - Session loader while checking, split-screen auth screen (Sign in / Register tabs), protected dashboard with user chip, initials avatar, role pill, sign-out
  - Readers see a read-only catalogue notice and no add/delete controls; librarians get the add-book form and remove buttons
- **Client error handling:** inline form validation, API error banners, catalogue loader, empty state, Retry on load failure, add/remove errors
- **Config outside code**
  - Server: `server/config.js` with `loadConfig(env)`; production throws if `JWT_SECRET` is missing or under 16 characters; `cookieSecure` is automatically true in production
  - Client: `client/src/config.js` reads `VITE_API_BASE`, `VITE_API_PROXY`, `VITE_APP_NAME`; Vite proxies `/api` to `VITE_API_PROXY`
- **Tests:** 8 server integration tests + 7 client tests

## Design Choices

- **Why httpOnly cookies instead of storing JWTs in localStorage?** JavaScript cannot read an httpOnly cookie, which removes the most common XSS token-theft path. The browser attaches the cookie to `/api` requests automatically through the Vite proxy (`withCredentials: true` on Axios), and logout can actually invalidate the browser session by clearing it.
- **Why `sameSite: 'lax'` and `secure` in production?** `Lax` blocks cross-site POST requests from carrying the cookie (basic CSRF protection) while allowing normal top-level navigation. `Secure` ensures the cookie only travels over HTTPS in production; it is driven by `NODE_ENV` in config.
- **Why a `config.js` module instead of reading `process.env` everywhere?** Centralising parsing (number coercion, defaults, production secret validation) means routes, models and session helpers share one source of truth. Tests can call `loadConfig({...})` directly to verify mapping and failure modes without mutating global env.
- **Why sign `role` into the JWT too?** The guard can reject unauthorized mutations without an extra database lookup on every request. `/auth/me` still loads the fresh user document so the UI shows current profile data and a deleted user's stale token is rejected.
- **Why let registration pick a role?** This is a self-contained demo: there is no admin invitation flow, so the Register form exposes `reader` and `librarian` to make the role guard testable end-to-end. In a real library, librarian role assignment would be an admin-only action; the server validator restricts the value to those two options.
- **Why include `bcryptRounds` in config?** Tests and low-power demos can lower it, production can raise it, and the schema pre-save hook uses the configured cost every time.
- **Why `select: false` + `toJSON` transform on password?** Password hashes are never returned by any endpoint, even if a route forgets an explicit projection; the login route opts in with `.select('+password')` only for comparison.
- **Why client-side validation when the server validates too?** Immediate feedback in the form avoids round trips; the server remains authoritative with identical messages, and tests cover both layers.

## Project Structure

```text
day7-task1/
├── package.json                       # install:all, dev (concurrently), test
├── client/
│   ├── .env / .env.example            # VITE_API_PROXY, VITE_API_BASE, VITE_APP_NAME
│   ├── vite.config.js                 # React + Tailwind + /api proxy + Vitest
│   └── src/
│       ├── config.js                  # client env mapping
│       ├── axios.js                   # Axios instance with credentials + errorMessage
│       ├── api.js                     # auth + books API calls
│       ├── bookValidation.js          # pure client validation (testable edge cases)
│       ├── context/AuthContext.jsx    # session state, login/register/logout
│       ├── components/AuthForm.jsx    # tabs, validation, role select, errors
│       ├── components/Dashboard.jsx   # header, user chip, logout, role notice
│       ├── components/BookPanel.jsx   # protected catalogue + librarian actions
│       ├── App.jsx                    # AuthProvider + checking/user routing
│       └── App.test.jsx               # 7 Vitest + Testing Library tests
└── server/
    ├── .env / .env.example            # PORT, MONGODB_URI, JWT_*, COOKIE_*, BCRYPT_ROUNDS...
    ├── config.js                      # loadConfig(env) + production secret check
    ├── app.js                         # createApp(): cookie parser, JSON limit, routes
    ├── server.js                      # connects Mongo using config + process guards
    ├── lib/logger.js                  # JSON logger (LOG_LEVEL)
    ├── lib/session.js                 # signToken + cookie set/clear helpers
    ├── middleware/auth.js             # auth + requireRole guards
    ├── middleware/validate.js         # raw-type validation for auth/books
    ├── middleware/errorHandler.js     # Mongoose/JWT/JSON error mapping + logs
    ├── models/User.js                 # hashed password, roles, initials virtual
    ├── models/Book.js                 # library book schema + availability virtuals
    ├── routes/auth.js                 # register / login / logout / me
    ├── routes/books.js                # protected library routes
    └── test/auth.test.js              # 8 Node test runner integration tests
```

## API

| Method | Route                 | Auth         | Description                                                 |
| ------ | --------------------- | ------------ | ----------------------------------------------------------- |
| GET    | `/api/health`         | Public       | Service/env + non-secret auth config (`cookieName`, TTL)    |
| POST   | `/api/auth/register`  | Public       | `{ name, email, password, role? }` → `201` + JWT cookie      |
| POST   | `/api/auth/login`     | Public       | `{ email, password }` → `200` + JWT cookie                   |
| POST   | `/api/auth/logout`    | Public       | Clears session cookie                                       |
| GET    | `/api/auth/me`        | JWT cookie   | Current user                                                |
| GET    | `/api/books`          | JWT cookie   | List books, optional `?search=`                             |
| POST   | `/api/books`          | Librarian    | Create book `{ title, author, isbn, copies?, category? }`   |
| DELETE | `/api/books/:id`      | Librarian    | Remove book                                                 |

Error responses are `{ "error": "..." }`. Unauthorized/forbidden/validation/duplicate/JSON/oversize errors are mapped in the global handler and logged as JSON.

## Environment

| File          | Variable            | Default                                | Purpose                                |
| ------------- | ------------------- | -------------------------------------- | -------------------------------------- |
| `server/.env` | `PORT`              | `5000`                                 | API port                               |
| `server/.env` | `NODE_ENV`          | `development`                          | Also drives cookie `Secure` flag       |
| `server/.env` | `LOG_LEVEL`         | `info`                                 | `debug` / `info` / `warn` / `error`     |
| `server/.env` | `MONGODB_URI`       | `mongodb://127.0.0.1:27017/day7_library_auth` | Mongo connection               |
| `server/.env` | `JWT_SECRET`        | dev fallback (required in production)  | Token signing secret                   |
| `server/.env` | `JWT_EXPIRES_IN`    | `7d`                                   | Token lifetime                         |
| `server/.env` | `COOKIE_NAME`       | `token`                                | Cookie name read by auth middleware    |
| `server/.env` | `COOKIE_MAX_AGE_MS` | `604800000`                            | Cookie/browser expiry (7 days)         |
| `server/.env` | `BCRYPT_ROUNDS`     | `10`                                   | Password hash cost                     |
| `server/.env` | `CLIENT_ORIGIN`     | `http://localhost:5173`                | Frontend origin for deployment config  |
| `client/.env` | `VITE_API_PROXY`    | `http://localhost:5000`                | Vite dev proxy target                  |
| `client/.env` | `VITE_API_BASE`     | `/api`                                 | Axios base URL                         |
| `client/.env` | `VITE_APP_NAME`     | `Shelfwise Library`                    | UI brand name                          |

Copy `.env.example` to `.env` if a file is missing. In production set a long random `JWT_SECRET`, `NODE_ENV=production`, and HTTPS so the secure cookie is sent.

## Run

Requires MongoDB running locally (or set `MONGODB_URI`).

```bash
npm run install:all
npm run dev
```

- Client: http://localhost:5173
- API: http://localhost:5000

Register a librarian account from the UI (choose **Librarian** role) to add books; register as **Reader** to verify read-only access.

## Test

```bash
npm test
```

- **Server (8 tests):** config mapping + production secret checks; register validation (empty/wrong types/over-long/role/duplicate); password hashing + httpOnly/SameSite cookie + no password leak; login/me/logout flow; missing/malformed JWT rejection; reader can list but gets `403` on create; librarian create/list/delete + empty/wrong-type/oversize/duplicate/bad JSON validation; unknown route `404`.
- **Client (7 tests):** session loader + `/me` failure screen; login → dashboard → protected books → logout; login validation + server error; register edge-case validation + reader hides librarian actions; librarian add-book edge cases + success + duplicate error; catalogue failure + Retry; pure validation utility wrong-type/very-large cases.

Server tests use `mongodb-memory-server` (no local MongoDB needed for tests).

## Screenshot

Signed in as a librarian, adding a title through the protected form; the catalogue and session chip come from cookie-authenticated API calls.

![Day 7 Task 1 screenshot](screenshot.png)
