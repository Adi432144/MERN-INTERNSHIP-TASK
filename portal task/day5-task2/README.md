# Day 5 - Task 2: Express Server Architecture — Library Management System

A server-only Express API for a Library Management System: REST routes, layered validation middleware, a structured JSON logger, process-level crash guards, and a global error handler that turns every failure into clean JSON.

**New today (Level 5):** errors never crash the server — every handled failure is logged as structured JSON explaining what went wrong.

## Features

- **Core routes:** health check, book listing with `search` + `category` filters, single-book lookup, create, partial update (`PATCH`) and delete under `/api/books`
- **Layered validation middleware:** `validateCreateBook` and `validateUpdateBook` check required fields, types, lengths, ISBN format, numeric ranges and category enum before controllers run
- **Global error handling:** malformed JSON → `400 Invalid JSON body`, oversized body → `413 Request body is too large`, unknown route → `404 Route not found`, unexpected throw → `500 Internal server error` (details only in logs)
- **Structured logging:** `lib/logger.js` emits single-line JSON (`time`, `level`, `message`, metadata), never throws, and supports `LOG_LEVEL`
- **No-crash process guards:** `lib/processGuards.js` logs `uncaughtException` / `unhandledRejection` instead of exiting, with a returned cleanup function
- **Business checks:** normalized ISBN (strips hyphens/spaces, uppercase X), duplicate ISBN → `409 ISBN already exists`, invalid numeric id → `400 Invalid book id`
- **Edge cases covered:** empty strings, whitespace-only fields, wrong types, over-long fields, out-of-range copies, invalid JSON, oversized payloads, unknown routes and unexpected exceptions

## Design Choices

- **Why validation middleware instead of checks inside routes?** Keeping validation in `middleware/validateBook.js` means create and update share the same rules, route handlers stay small, and a future Mongoose layer can reuse the same error messages. Errors are passed to `next()` so they flow through one central handler.
- **Why a custom JSON logger?** The task requires logging "what went wrong" without adding a heavy logging framework. A tiny logger with injectable output is deterministic in tests and emits one JSON object per line, which is easy to grep or ship to a log collector.
- **Why a global error handler?** Express 5 forwards synchronous throws and rejected promises to error middleware. Handling them in one place guarantees a consistent `{ error }` shape and a log entry for every failure. `5xx` internals are logged with stack traces but never leaked to clients.
- **Why `20kb` JSON limit?** It is far above any legitimate book payload, so oversized requests are rejected by Express before validation runs. The handler maps `entity.too.large` to a clear `413` message.
- **Why a process guard that keeps running?** "Handle errors without crashing" means an uncaught error should be logged for diagnosis while the server process stays available. In production you would forward these logs to an alerting pipeline and decide on a graceful restart policy.
- **Why an in-memory store?** This task is about server architecture, not persistence. The store is a small injected object with `list/find/findByIsbn/add/update/remove`; swapping in Mongoose later does not change the routes.
- **Why normalize ISBN?** Accepting `978-0-13-475759-9` and `9780134757599` as the same ISBN prevents accidental duplicate catalogue entries.

## Project Structure

```text
day5-task2/
├── .env / .env.example       # PORT, NODE_ENV, LOG_LEVEL
├── package.json              # dev, start, test
├── server.js                 # starts app + installs process guards
├── app.js                    # createApp(): JSON parser, routes, 404, error handler
├── lib/
│   ├── logger.js             # JSON logger with levels and injectable stream
│   └── processGuards.js      # uncaughtException / unhandledRejection logging
├── middleware/
│   ├── validateBook.js       # create + update validation/normalization
│   └── errorHandler.js       # notFound + global error handler
├── routes/books.js           # CRUD handlers + filters
└── test/books.test.js        # Node test runner tests
```

## API

| Method | Route             | Description                                                                 |
| ------ | ----------------- | --------------------------------------------------------------------------- |
| GET    | `/api/health`     | `{ status: "ok", service: "library-api", env: "<NODE_ENV>" }`                 |
| GET    | `/api/books`      | List books; optional `?search=` (title/author) and `?category=` filters      |
| GET    | `/api/books/:id`  | Get one book (`404 Book not found`)                                          |
| POST   | `/api/books`      | Create: `{ title, author, isbn, copies?, category? }` (`201`)                |
| PATCH  | `/api/books/:id`  | Update any subset of the fields (`400 No valid fields to update` when empty) |
| DELETE | `/api/books/:id`  | Delete book (`{ message: "Book deleted" }`)                                  |

### Validation rules

| Field      | Rule                                                                      |
| ---------- | ------------------------------------------------------------------------- |
| `title`    | required string, trimmed, 2–120 characters                                |
| `author`   | required string, trimmed, 2–80 characters                                 |
| `isbn`     | required string, 10–17 chars of digits/`X`/hyphens/spaces, unique         |
| `copies`   | optional whole number 0–500 (default `1`)                                |
| `category` | optional: `fiction`, `non-fiction`, `science`, `history`, `other` (default `other`) |

All error responses use `{ "error": "..." }`; every rejection is logged by the error handler.

## Environment

| Variable    | Default       | Purpose                                   |
| ----------- | ------------- | ----------------------------------------- |
| `PORT`      | `5000`        | Express port                              |
| `NODE_ENV`  | `development` | Reported by `/api/health`                 |
| `LOG_LEVEL` | `info`        | `debug`, `info`, `warn`, `error`          |

Copy `.env.example` to `.env` if `.env` is missing.

## Run

```bash
npm install
npm run dev      # node --watch server.js
# or: npm start
```

API: http://localhost:5000/api/health

## Test

```bash
npm test
```

**5 tests** cover: health + seeded catalogue + filters, full create/update/delete flow with normalization, empty/wrong-type/large field/oversized-body validation (`400`/`413`), duplicate ISBN (`409`) + invalid id + empty patch, malformed JSON + unknown route + unexpected route exceptions returning a clean `500` without leaking details.

## Screenshot

The screenshot shows the live `/api/books` response in the browser's JSON viewer.

![Day 5 Task 2 screenshot](screenshot.png)
