# Day 10 ? Task 1: Schemas Design Mongoose (Hospital Appointment Booking)

Mongoose schema design for a Hospital Appointment Booking system with structured collections, validation, virtuals, indexes, and a small Express API.

## One-command run (production-ready)

```bash
docker compose up --build
```

API: http://localhost:5010/api/health

(Requires Docker. Environment is configured in `docker-compose.yml`; for local non-docker run copy `server/.env.example` to `server/.env`.)

## Local run (without Docker)

```bash
npm run install:all
# set server/.env MONGODB_URI to a running MongoDB
npm start
```

## Schemas / design notes

- **Doctor**: required name/specialty/room/email, format validation, unique email index, `label` virtual.
- **Patient**: required name/phone/dob, phone format + past-date validation, `age` virtual.
- **Appointment**: refs to Doctor/Patient, required future date + reason, status enum, `isUpcoming` virtual, unique partial index for active doctor+slot, day-capacity guard from config (`MAX_APPOINTMENTS_PER_DOCTOR_DAY`).
- **Settings outside code**: all runtime settings via env (`config.js`), documented in `.env.example`; no secrets hardcoded.
- **Errors/logging**: centralized JSON error handler (validation/cast/duplicate/413/500), structured logger, request timing log, process-level handlers keep server alive.

## Edge cases covered

- Missing/invalid fields (empty, too short, bad email/phone/room, invalid enum).
- Invalid/ past appointment date, missing doctor/patient refs.
- Duplicate doctor slot (index/conflict) and per-day doctor capacity limit.
- Invalid JSON / unknown route / invalid ObjectId.

## Tests

```bash
npm test
```

Uses `mongodb-memory-server` (no local MongoDB required).

## Measured timing (local)

| Step | Time |
|---|---:|
| `npm install` (server, first run) | 35.1 s |
| `npm test` (4 tests, mongodb-memory-server) | 7.61 s (test duration) / 10.04 s wall |
| Server startup (after Mongo connect) | < 1 s |
| Health endpoint (warm local) | < 50 ms |

## Security notes

- No secrets in code; `.env` is gitignored, `.env.example` provided.
- Input validated by Mongoose schema + route guards; ObjectId/JSON errors handled safely.
- Error responses avoid leaking stack traces in 5xx.

## Screenshot

![Day 10 Task 1 health](./screenshot.png)
