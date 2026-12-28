# Day 9 — Task 2: Express Server Architecture (Hospital Appointment Booking)

An Express.js server-architecture implementation for a **Hospital Appointment Booking** API. It focuses on clean routing, request validation middleware, centralized error handling, env-based config, and automated edge-case tests.

## What it does

- **Endpoints**
  - `GET /api/health` — service status + config summary
  - `GET /api/doctors` — list doctors
  - `GET /api/appointments` — list appointments (with doctor info)
  - `GET /api/appointments/:id` — get one appointment
  - `POST /api/appointments` — validate + create booking
  - `PATCH /api/appointments/:id/status` — update booking status (`booked|completed|cancelled`)
- **In-memory store** with real rules: no double-booking the same doctor slot, and per-doctor-per-day capacity limit (configurable).

## Architecture / design choices

- **Layered layout:** `config.js` (env) → `app.js` (wiring) → `routes/` (HTTP) → `middleware/` (validation/errors) → `store.js` (business rules) → `lib/logger.js` (logging).
- **Settings outside code:** all runtime settings come from environment variables (`PORT`, `NODE_ENV`, `LOG_LEVEL`, `JSON_LIMIT`, `APP_NAME`, `MAX_APPOINTMENTS_PER_DOCTOR_DAY`). `.env.example` documents them; `.env` is gitignored.
- **Validation middleware:** `validateAppointment` / `validateStatusUpdate` enforce required fields, types, lengths, phone format, doctor id, ISO date parsing, future-date rule, and allowed status values. Invalid JSON/body shape returns a clear 400.
- **Global error handler:** one handler maps validation/404/conflict errors to JSON, handles malformed JSON and oversized bodies, hides internal 5xx details, and logs warn/error with request context. `notFound` routes unknown paths into the same handler.
- **No-crash logging:** structured JSON logger with `LOG_LEVEL`; `uncaughtException` / `unhandledRejection` are logged and do not crash the process.

## Edge cases covered

- Empty/missing fields, wrong types, array body.
- Invalid phone, invalid doctor id, unknown doctor.
- Invalid date, past date.
- Double-booked doctor/time slot (409).
- Doctor day-capacity exceeded (409, configurable via env).
- Invalid appointment id / not found / invalid status value.
- Malformed JSON body (400), unknown route (404).

## Run

```bash
npm install
cp .env.example .env   # optional
npm run dev            # http://localhost:5000/api/health
```

## Test

```bash
npm test   # node --test (5 tests)
```

## Measured timing (real local run)

Measured on Windows with Node/npm (same machine used for development):

| Step | Command | Time |
|---|---|---:|
| Install dependencies | `npm install` | 19.8 s (wall, includes audit) |
| API tests (5 tests) | `npm test` | 1.66 s (node test duration) / 1.9 s wall |
| Server cold start to listening | `node server.js` | < 1 s (local) |
| Health endpoint response (local) | `GET /api/health` | < 50 ms (warm local) |

Notes: wall time includes Node/process startup. The install time is a one-time cold install; subsequent runs reuse `node_modules`.

## Screenshot

![Hospital appointment API health response](./screenshot.png)
