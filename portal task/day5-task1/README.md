# Day 5 - Task 1: Full MERN Project Init — Library Management System

A full-stack Library Management System starter with sibling `client/` (React + Vite + Tailwind) and `server/` (Express) projects wired together with `concurrently` and a Vite `/api` proxy.

**New today (Level 5):** errors never crash the server — every failure is handled and logged as structured JSON explaining what went wrong.

## Features

- **Project setup:** sibling `client/` and `server/` apps, root `npm run dev` starts both with `concurrently`, `install:all` installs everything
- **Proxy wiring:** Vite forwards `/api` to `VITE_API_PROXY` (default `http://localhost:5000`)
- **Library endpoints:** health check, seeded book catalogue, search (`?search=`), single book lookup, and adding a book
- **Input checks:** title 2–120 chars, author 2–80 chars, copies whole number 0–500, category enum; clear `400` messages for empty, wrong-type, and very large inputs
- **Resilient error handling & logging:**
  - `lib/logger.js` writes single-line JSON logs (`time`, `level`, `message`, + metadata) and never throws
  - Global error handler logs every rejected/failed request (`method`, `path`, `status`, `reason`, stack for 5xx) and returns clean JSON (`Invalid JSON body`, `Request body is too large`, `Internal server error`)
  - `installProcessGuards` logs `uncaughtException` and `unhandledRejection` events instead of letting the process die
  - Body size limit (`20kb`) rejects oversized payloads with `413`
- **UI:** API status pill, stat cards, search with minimum-length validation, add-book form, book cards with category badges, loading / error + Retry / empty states
- **Automated tests:** server tests (Node test runner, including error-handler and process-guard tests) and client tests (Vitest + Testing Library)

## Design Choices

- **Why a tiny JSON logger instead of a logging library?** The app only needs structured, greppable logs with levels. A ~30-line logger with an injectable output stream keeps dependencies small and lets tests assert on log entries without mocks or global console patching.
- **Why log inside the error handler?** Centralising logging in the global error middleware guarantees every handled failure (bad JSON, 404, validation error, unexpected 500) leaves a trace in the same format, with the HTTP method and path attached.
- **Why process guards that don't exit?** The task says "handle errors without crashing". Logging `uncaughtException` / `unhandledRejection` keeps the server responding; the guard returns a cleanup function so tests can attach it to a fake `EventEmitter` and remove it cleanly.
- **Why keep input validation in a middleware?** `validateBook` runs before the route handler, normalises (trim/lowercase) and rejects wrong types explicitly (`Title must be a string`, `Copies must be a number`) rather than relying on implicit coercion.
- **Why an in-memory store?** Task 1 is about project setup and resilience, not persistence. The store is injected into the router so a Mongoose-backed store can replace it in later tasks without changing routes.
- **Why show errors in the UI with Retry?** The client treats any API failure as a recoverable state (banner + Retry, form error messages) so an offline API never blanks the page.

## Project Structure

```text
day5-task1/
├── client/
│   ├── .env / .env.example       # VITE_API_PROXY
│   ├── vite.config.js            # React + Tailwind, /api proxy, Vitest
│   └── src/
│       ├── axios.js              # Axios instance (baseURL /api)
│       ├── api.js                # getHealth / getBooks / createBook
│       ├── App.jsx               # Status, stats, search, form + list, states
│       ├── App.test.jsx          # Vitest + Testing Library tests
│       └── components/           # BookForm.jsx, BookList.jsx
├── server/
│   ├── .env / .env.example       # PORT, NODE_ENV, LOG_LEVEL
│   ├── app.js                    # createApp(): routes, store, error handler
│   ├── server.js                 # Starts app + installs process guards
│   ├── lib/                      # logger.js, processGuards.js
│   ├── middleware/               # validateBook.js, errorHandler.js
│   ├── routes/books.js
│   └── test/books.test.js        # Node test runner tests
└── package.json                  # install:all, dev, test
```

## API

| Method | Route              | Description                                                                  |
| ------ | ------------------ | ---------------------------------------------------------------------------- |
| GET    | `/api/health`      | `{ status: "ok", service: "library-api", env: "<NODE_ENV>" }`                |
| GET    | `/api/books`       | List books; optional `?search=` matches title or author                      |
| GET    | `/api/books/:id`   | Get one book (`404 Book not found`)                                          |
| POST   | `/api/books`       | Add a book: `{ title, author, copies?, category? }`                          |

Error responses are always `{ "error": "..." }` and are logged by the global error handler.

## Environment

| File          | Variable    | Default       | Purpose                         |
| ------------- | ----------- | ------------- | ------------------------------- |
| `server/.env` | `PORT`      | `5000`        | Express port                    |
| `server/.env` | `NODE_ENV`  | `development` | Shown by `/api/health`          |
| `server/.env` | `LOG_LEVEL` | `info`        | `debug`, `info`, `warn`, `error` |
| `client/.env` | `VITE_API_PROXY` | `http://localhost:5000` | Vite proxy target for `/api` |

Copy `.env.example` to `.env` if either file is missing.

## Run

```bash
npm run install:all
npm run dev
```

- Client: http://localhost:5173
- API: http://localhost:5000

## Test

```bash
npm test
```

- **Server (7 tests):** health + seeded catalogue, create with defaults, empty/wrong-type validation, very large input (field limits + `413` body limit), bad JSON/404 logging, unexpected 500 error logged without crashing (two requests still succeed), process guards log and detach cleanly.
- **Client (5 tests):** loader → API status + catalogue, error + Retry, search validation + empty result state, edge-case form validation (empty, 121-char title, short author, `abc`/`2.5`/`501` copies), add book + server error display.

## Screenshot

![Day 5 Task 1 screenshot](screenshot.png)
