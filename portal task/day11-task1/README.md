# Day 11 ? Task 1: JWT Auth Middleware Guard (Hospital Appointment Booking)

Hospital Appointment Booking with JWT cookie auth. React stores session state in AuthContext; Express protects API routes with JWT middleware.

## One-command run (production-ready)
```bash
docker compose up --build
```
App: http://localhost:5013

## Local dev
```bash
npm run install:all
cp server/.env.example server/.env
cp client/.env.example client/.env
npm run dev
```

## Design notes
- **Auth**: register/login/logout/me endpoints; bcrypt password hashing; JWT signed with env secret; token stored in `httpOnly` `sameSite=lax` cookie (secure in prod).
- **Guard**: `requireAuth` middleware verifies JWT and loads user; protected `/api/appointments` routes require valid session. Role is server-assigned (not user-controlled).
- **State**: `AuthContext` restores session via `/api/auth/me` and exposes user/login/register/logout.
- **Validation**: server validates name/email/password and appointment fields; client validates before submit.
- **Settings outside code**: env-driven config (`.env.example` provided). Startup fails fast if JWT secret is missing/weak.

## Security check (issues found/fixed)
- **Secrets in code**: none. JWT secret comes from env; `.env` gitignored; config rejects missing/placeholder secret.
- **Unsafe input**: server validates/sanitizes fields (length/format/email/enum/date), uses Mongoose schema validation, returns safe JSON errors (no stack traces).
- **Auth/session**: JWT in httpOnly cookie (not localStorage), `sameSite=lax`, configurable `secure`; password hashed with bcrypt; generic login error to avoid user enumeration.
- **Open permissions**: appointments API requires auth; CORS restricted to configured origin with credentials; role not accepted from client input.
- **Abuse/rate limit**: auth routes rate-limited (`express-rate-limit`).
- **Headers/ops**: `x-powered-by` disabled; JSON body limit set; process-level error logging keeps server alive.

## Edge cases covered
- Missing/invalid register/login fields, duplicate email, wrong password.
- Unauthenticated access to protected routes (401), invalid/expired token.
- Invalid appointment payloads, invalid status, invalid date.

## Tests
```bash
npm test
```
- server: 3 tests (node --test + supertest + mongodb-memory-server)
- client: 1 test (Vitest)

## Measured timing (local)
| Step | Time |
|---|---:|
| Server tests (3) | 2.68 s |
| Client tests (1) | 10.33 s wall / 1.44 s tests |

## Screenshot
![Day 11 Task 1 auth](./screenshot.png)
