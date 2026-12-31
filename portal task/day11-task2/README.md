# Day 11 ? Task 2: Context State & Hook Sync (Hospital Appointment Booking)

Hospital Appointment Booking app that connects frontend hooks (`useEffect` + Axios) to proxied Express API calls, with clean loaders and error handling.

## One-command run (production-ready)
```bash
docker compose up --build
```
App: http://localhost:5014

## Local dev
```bash
npm run install:all
cp server/.env.example server/.env
cp client/.env.example client/.env
npm run dev
```

## Design notes
- **Hook sync**: `useAppointments` hook owns fetch state (`items/loading/error`) and reloads via `useEffect` when search/status filters change; Axios calls use a timeout and abort signal.
- **Loaders/errors**: UI shows loading state, inline/server validation errors, and retry action; API errors normalized via `errMsg`.
- **Validation**: server validates body shape/fields/date/phone/status; client validates before submit.
- **Settings outside code**: env-driven config for port/origin/rate limit/app name/log level.
- **Production-ready**: Dockerfile builds client and serves it from Express; `docker compose up --build` runs with one command.

## Security check
- No secrets in code; env files ignored and `.env.example` provided.
- Input validation on server and client; unknown routes/invalid JSON return safe JSON errors.
- `helmet` enabled, CORS restricted to configured origin, rate limiting on `/api`, body size limited (`20kb`).
- No stack traces leaked to clients; process-level exception/rejection logging.

## Edge cases covered
- Empty/invalid form fields, bad phone/date, past date.
- Duplicate doctor slot (409), invalid status/id.
- Empty search/filter results, loading and retry states.

## Tests
```bash
npm test
```
- server: 4 tests (node --test)
- client: 1 test (Vitest)

## Measured timing (local)
| Step | Time |
|---|---:|
| Server tests (4) | 1.09 s |
| Client tests (1) | 5.60 s wall / 0.15 s tests |

## Screenshot
![Day 11 Task 2 hook sync](./screenshot.png)
