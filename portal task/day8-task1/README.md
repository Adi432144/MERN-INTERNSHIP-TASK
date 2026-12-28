# Day 8 - Task 1: Interactive REST CRM Model — Library Management System

A small full-stack Library CRM where **React state** and **Express + MongoDB queries** work together to keep a relational catalogue in sync in real time. Shelves and books live in separate collections, each book references its shelf, and every mutation is broadcast to all connected clients over Socket.IO.

**New today (Level 8):** tests run automatically on every push via the repo-root GitHub Actions workflow (`.github/workflows/ci.yml`).

## Features

- **Relational data model:** `Shelf` and `Book` Mongoose models. `Book.shelf` stores a `Shelf` ObjectId reference and is populated on every read/write response, so the listing the client receives is already joined.
- **REST API:** create/list shelves, create/list/update/delete books, with `search` and `shelf` filters on the books listing.
- **Real-time listing:** the server emits `library:changed` over Socket.IO after any shelf/book mutation; the `useLibraryCrm` hook listens for it and silently refetches both collections. Every open browser tab stays in sync.
- **Optimistic local updates:** the hook also updates React state directly from each API response, so the acting user sees the change instantly even if the socket is reconnecting.
- **Input validation (client + server):**
  - Shelf name required (2–60 chars), location optional (max 80 chars)
  - Book title/author required (2–120 / 2–80 chars), ISBN 10–17 chars (digits/X/hyphens, normalized), copies whole number 0–500, category enum, shelf required
  - Server rejects missing shelf references (`Selected shelf does not exist`), duplicate ISBN (`409 ISBN already exists`), invalid ids (`400`), invalid JSON (`400`), oversized body (`413`)
- **Clean UI states:** loader on first load, live connection badge, stat cards, shelf panel with book counts, book form, relational table with populated shelf + category badges + remove action, error banner with Retry.
- **Automated tests:** 5 server integration tests (Node test runner + `mongodb-memory-server`, including a real Socket.IO broadcast test) and 7 client tests (Vitest + Testing Library). CI runs both on every push.

## Design Choices

- **Why two collections with a reference instead of embedding books in shelves?** Books are independent records (search, update copies, delete). Storing `shelf` as an ObjectId reference avoids duplicating shelf data and lets one shelf own many books. `populate('shelf', 'name location')` joins the data at query time so the client gets a complete relational row.
- **Why Socket.IO instead of polling?** The task asks for a real-time listing. A single `library:changed` event keeps the contract simple: any mutation means "refetch both lists". The dataset is small, so a silent refetch is cheap and guarantees clients never drift from the database. Optimistic state updates from mutation responses keep the UI snappy.
- **Why a custom `useLibraryCrm` hook?** All server state (loading, loaded, error, lists, live status, mutations) lives in one hook. Components stay presentational and easy to test.
- **Why validate on both sides?** Client validation gives instant feedback without a round trip; server validation is the source of truth (duplicate ISBN returns `409`, missing shelf returns `400`, bad ids/status are rejected). Both layers use the same rules/messages.
- **Why a request counter in `reload`?** Socket-triggered refetches can overlap. The `latest` ref makes sure only the newest request updates state, preventing an older slow response from overwriting fresher data.
- **Why move settings to config/env?** Port, Mongo URI, JSON limit, log level and client origin come from `server/config.js` / `.env`. The client reads API/proxy/socket/app-name from `client/src/config.js` / Vite env. No runtime-specific values are hardcoded.
- **Why GitHub Actions CI?** The Day 8 "new today" requirement is automated tests on every push. The root workflow installs and tests each task independently so a regression in one task fails the push visibly.

## Project Structure

```text
day8-task1/
├── .github workflow (repo root): .github/workflows/ci.yml
├── client/
│   ├── .env / .env.example         # VITE_API_PROXY, VITE_SOCKET_URL, VITE_APP_NAME
│   ├── vite.config.js              # React + Tailwind, /api & /socket.io proxy, Vitest
│   └── src/
│       ├── config.js               # env mapping
│       ├── api.js                  # Axios instance
│       ├── hooks/useLibraryCrm.js  # fetch + Socket.IO sync + mutations
│       ├── utils/validation.js     # pure input validation (edge-case tested)
│       ├── components/             # ShelfPanel, BookForm, BookList
│       ├── App.jsx / App.test.jsx  # 7 Vitest + Testing Library tests
│       └── main.jsx
├── server/
│   ├── .env / .env.example         # PORT, MONGODB_URI, LOG_LEVEL, JSON_LIMIT, CLIENT_ORIGIN
│   ├── config.js                   # loadConfig(env)
│   ├── app.js                      # Express app, routes, error handler
│   ├── server.js                   # HTTP + Socket.IO + Mongoose + process guards
│   ├── lib/logger.js               # structured JSON logger
│   ├── middleware/validate.js      # raw-type shelf/book validation
│   ├── middleware/errorHandler.js  # 400/404/409/413/500 mapping
│   ├── models/                     # Shelf.js, Book.js (ref + virtuals)
│   ├── routes/                     # shelves.js, books.js
│   └── test/crm.test.js            # 5 Node tests + real Socket.IO broadcast
└── package.json                    # install:all, dev, test
```

## API

| Method | Route                | Description                                                                 |
| ------ | -------------------- | --------------------------------------------------------------------------- |
| GET    | `/api/health`        | `{ status, service, env }`                                                  |
| GET    | `/api/shelves`       | List shelves (newest first)                                                 |
| POST   | `/api/shelves`       | Create shelf `{ name, location? }`                                          |
| GET    | `/api/books`         | List books with populated `shelf`; optional `?search=` and `?shelf=`        |
| POST   | `/api/books`         | Create book `{ title, author, isbn, copies?, category?, shelf }`            |
| PATCH  | `/api/books/:id`     | Update allowed fields (`title`, `author`, `copies`, `category`)              |
| DELETE | `/api/books/:id`     | Delete a book                                                               |

Socket event emitted after every mutation: `library:changed` (payload `{ event }`; clients refetch shelves + books).

## Environment

| File          | Variable          | Default                                   | Purpose                              |
| ------------- | ----------------- | ----------------------------------------- | ------------------------------------ |
| `server/.env` | `PORT`            | `5000`                                    | API/Socket.IO port                   |
| `server/.env` | `MONGODB_URI`     | `mongodb://127.0.0.1:27017/day8_library_crm` | MongoDB connection                |
| `server/.env` | `LOG_LEVEL`       | `info`                                    | Logger level                         |
| `server/.env` | `JSON_LIMIT`      | `20kb`                                    | Body size limit                      |
| `server/.env` | `CLIENT_ORIGIN`   | `http://localhost:5173`                   | Socket.IO CORS origin                |
| `client/.env` | `VITE_API_PROXY`  | `http://localhost:5000`                   | Vite proxy target                    |
| `client/.env` | `VITE_SOCKET_URL` | *(empty = same origin)*                   | Optional Socket.IO URL               |
| `client/.env` | `VITE_APP_NAME`   | `Shelfwise CRM`                           | UI brand name                        |

## Run

```bash
npm run install:all
npm run dev
```

- Client: http://localhost:5173
- Server: http://localhost:5000
- Requires MongoDB running locally (or update `MONGODB_URI`).

## Test

```bash
npm test
```

- **Server (5 tests):** health/empty lists, shelf/book validation (empty, wrong types, too-long, invalid ISBN/category/copies, missing shelf, oversized body, bad JSON), relational create/read with populated shelf + search + shelf filter, duplicate ISBN `409` / update / delete / invalid id / 404, and a real Socket.IO `library:changed` broadcast.
- **Client (7 tests):** loader + relational render + live badge, error banner + Retry, shelf validation/create/server conflict, book form edge-case validation + relational create, delete + action error, socket-driven silent refetch, pure validation utility wrong-type/very-large cases.

Server tests use `mongodb-memory-server` (no local MongoDB needed).

## Edge cases covered

- **Empty:** empty shelf/book bodies, missing required fields, no shelves/books yet
- **Very large:** 61-char shelf name, 121-char title, 30,000-char body (`413`)
- **Wrong types:** numeric/array title/author, numeric ISBN, `many`/fractional copies, numeric category, non-string shelf id/location
- **Conflicts:** missing shelf reference, duplicate ISBN, invalid ObjectId, missing record, unknown route

## Screenshot

Live library CRM showing shelves with book counts and a relational book table (each row joined to its shelf) after real-time updates.

![Day 8 Task 1 screenshot](screenshot.png)
