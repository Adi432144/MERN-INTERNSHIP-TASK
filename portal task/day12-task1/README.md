# Day 12 ? Task 1: Interactive REST CRM Model (Hospital Appointment Booking)

Relational real-time Hospital Appointment Booking CRM. Express + MongoDB (Mongoose refs/populate) + Socket.IO events + React hook-based UI.

## One-command run (production-ready)
```bash
docker compose up --build
```
App: http://localhost:5015

## Local dev
```bash
npm run install:all
cp server/.env.example server/.env
cp client/.env.example client/.env
npm run dev
```

## Design notes
- **Relational model**: `Appointment.doctor` references `Doctor` (ObjectId) and APIs populate doctor details for listing.
- **REST + real-time**: CRUD/search endpoints; server emits `appointment:changed` via Socket.IO; client hook listens and refetches.
- **Validation**: required fields, phone/date checks, future-date rule, doctor existence, slot conflict guard, status enum.
- **Settings outside code**: env config for DB/port/origin/log/app name.
- **Production-ready**: Dockerfile builds client and serves via Express; one command with Docker Compose.

## Security check
- No secrets in code; `.env` ignored, `.env.example` provided.
- Server-side validation + Mongoose schema validation; safe JSON errors (no stack leak).
- `helmet`, CORS allowlist, rate limiting, body size limit (`20kb`).
- ObjectId cast errors handled safely.

## Trade-offs / limits / next improvements
- **Trade-off**: Socket.IO broadcasts a simple "changed" signal and clients refetch (simple/reliable) instead of fine-grained deltas (more complex but less bandwidth).
- **Trade-off**: In-memory rate limit and simple conflict guard are fine for demo; production needs distributed limits and stronger transactional slot locking.
- **Limits**: no auth/roles, no pagination, no audit trail, no calendar view, minimal doctor management.
- **Next**: add JWT auth + roles, pagination/indexed search, transactional booking, audit logs, reminders/notifications, E2E tests.

## Tests
```bash
npm test
```
- server: 3 tests (node --test + supertest + mongodb-memory-server)
- client: 1 test (Vitest)

## Measured timing (local)
| Step | Time |
|---|---:|
| Server tests (3) | 9.91 s (includes mongodb-memory-server startup) |
| Client tests (1) | 8.87 s wall / 0.13 s tests |

## Screenshot
![Day 12 Task 1 CRM](./screenshot.png)
