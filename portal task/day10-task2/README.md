# Day 10 ? Task 2: React Dashboard Modular Views (Hospital Appointment Booking)

A modular React dashboard for Hospital Appointment Booking. State lives in `App` and flows down through functional components; actions bubble up via callbacks. Styled with Tailwind.

## One-command run (production-ready)

```bash
docker compose up --build
```

App: http://localhost:5012 (Express serves the built React dashboard + API).

## Local dev

```bash
npm run install:all
cp server/.env.example server/.env
cp client/.env.example client/.env
npm run dev
```

## Modular structure / design notes

- `App.jsx` owns state (health, doctors, appointments, form, loading/errors) and passes props down.
- Components: `StatsCards`, `DoctorList`, `AppointmentForm`, `AppointmentList` (presentational/modular).
- `utils/validation.js` centralizes client-side input checks (empty/length/phone/date/future).
- API/config outside code via env (`VITE_API_URL`, `VITE_API_PROXY`, server `config.js`).
- Server provides validated REST API + serves production build (`server/public`) for single-command Docker run.
- Error handling: JSON error handler, safe messages, request validation, process handlers.

## Edge cases covered

- Empty/invalid name, phone, doctor, date, reason.
- Past/invalid date, duplicate doctor slot (409), invalid status.
- Unknown routes return JSON 404; malformed JSON handled.

## Tests

```bash
npm test --prefix server   # 4 tests (node --test)
npm test --prefix client   # 3 tests (vitest)
```

## Measured timing (local)

| Step | Time |
|---|---:|
| Server tests (4) | 0.47 s |
| Client tests (3) | 3.95 s (Vitest duration) / 6.05 s wall |
| Vite client build (Docker stage) | ~1?2 s (typical local) |
| API health (warm local) | < 50 ms |

## Security notes

- No secrets in code; env files ignored, `.env.example` provided.
- Server validates all inputs and status transitions; CORS origin configurable.
- Errors do not leak stack traces to clients.

## Screenshot

![Day 10 Task 2 dashboard](./screenshot.png)
