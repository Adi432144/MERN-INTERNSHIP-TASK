# Day 9 — Task 1: Full MERN Project Init (Hospital Appointment Booking)

A full MERN-style project initialization for a **Hospital Appointment Booking** app. It uses a sibling `client/` + `server/` layout, a root `concurrently` dev runner, baseline env/proxy wiring, validated booking APIs, and a small React UI.

## What it does

- **Server (Express 5):** `GET /api/health`, `GET /api/doctors`, `GET /api/appointments`, `POST /api/appointments`.
- **Client (React + Vite + Tailwind):** loads doctors/appointments, shows API status, and books an appointment with client-side validation + server error display.
- **No database required:** appointments are stored in-memory (seeded doctors) so the project runs/tests anywhere; the structure is ready to swap in MongoDB.

## Project structure

```text
day9-task1/
  package.json            # root scripts (install:all, dev, test)
  .gitignore
  client/
    .env.example          # VITE_API_PROXY / VITE_API_URL / VITE_APP_NAME
    vite.config.js        # /api proxy -> VITE_API_PROXY
    src/
      api.js              # Axios client (base URL from env)
      App.jsx             # booking UI + validation
      App.test.jsx        # Vitest UI/validation tests
  server/
    .env.example          # PORT/NODE_ENV/LOG_LEVEL/JSON_LIMIT/CLIENT_ORIGIN/APP_NAME/SLOT_MINUTES
    config.js             # env -> typed config (settings outside code)
    app.js                # Express app wiring
    server.js             # listen + process error guards
    store.js              # in-memory doctors/appointments + double-booking guard
    middleware/validate.js
    middleware/errorHandler.js
    routes/appointments.js
    lib/logger.js
    test/appointments.test.js
```

## Design choices

- **Root orchestration:** root `npm run dev` starts server + client together via `concurrently`; `npm run install:all` installs root/server/client.
- **Settings outside code:** runtime values come from env (`server/config.js` loads `.env` via `dotenv`; client reads `import.meta.env`). `.env.example` documents every setting; real `.env` is gitignored.
- **Validation at the edge:** `validateAppointment` checks required fields, types, string lengths, phone format, doctor id, ISO date validity, and “future date” rule. The store also enforces the real business rule (no double-booking the same doctor+slot) with a `409`.
- **Errors without crashing:** JSON parse/body-size errors, validation errors, 404s, and unexpected errors return JSON via the global error handler. `server.js` logs `uncaughtException` / `unhandledRejection` instead of crashing.
- **Logging:** tiny structured logger (`LOG_LEVEL`) emits JSON lines; request failures are logged as warn/error with method/path/status.

## Edge cases covered

- Empty body / missing required fields.
- Wrong types (numbers/arrays where strings/objects expected).
- Invalid phone format, invalid doctor id, unknown doctor.
- Invalid date string, past date.
- Overlong reason, duplicate doctor+time slot (409).
- Malformed JSON body (400) and unknown route (404).

## Run

```bash
# from day9-task1/
npm run install:all

# configure env (optional)
cp server/.env.example server/.env
cp client/.env.example client/.env

# run both
npm run dev
```

- API: http://localhost:5000/api/health
- Client: http://localhost:5173 (proxies `/api` to `VITE_API_PROXY`)

## Test

```bash
npm test                 # server + client
npm test --prefix server # node --test (5 tests)
npm test --prefix client # vitest run (5 tests)
```

## Measured timing (real local run)

Measured on Windows with Node/npm (same machine used for development):

| Step | Command | Time |
|---|---|---:|
| Server tests (5 tests) | `npm test --prefix server` | 1.04 s |
| Client tests (5 tests, Vitest) | `npm test --prefix client` | 4.87 s (Vitest) / 8.38 s wall |
| Client production build | `npm run build --prefix client` | 0.83 s (Vite) / 7.27 s wall |
| API health response (local) | `GET /api/health` | < 50 ms (warm local) |

Notes: “wall” time includes process startup. Vite/Vitest report their own internal durations; wall time was measured with `Stopwatch`.

## Screenshot

![Hospital appointment booking UI](./screenshot.png)
