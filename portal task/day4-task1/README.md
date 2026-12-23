# Day 4 - Task 1: Interactive REST CRM Model

A small full-stack CRM where **React state** and **Express + MongoDB queries** work together to keep a relational listing in sync in real time. Companies and contacts live in separate collections, contacts reference their company, and every mutation is broadcast to all connected clients over Socket.IO.

## Features

- **Relational data model:** `Company` and `Contact` Mongoose models; `Contact.company` stores a `Company` `ObjectId` reference and is populated on every read/write response.
- **REST API:** full CRUD-style endpoints for companies and contacts with `GET`, `POST`, `PATCH`, and `DELETE`.
- **Real-time listing:** the server emits `crm:changed` over Socket.IO after any company/contact mutation; the `useCrm` hook listens for it and silently refetches both collections, so every open browser tab stays up to date.
- **Optimistic local updates:** the hook also updates React state directly from each API response, so the acting user sees the change instantly even if the socket is reconnecting.
- **Input validation (client + server):**
  - Company name required, minimum 2 characters
  - Contact name required, minimum 2 characters
  - Email required, must be valid, unique, and stored lowercase
  - Company is required and must exist in the database (`Selected company does not exist`)
  - Status must be `lead`, `active`, or `inactive`
  - Clear `400` / `409` / `404` JSON errors, including invalid JSON bodies and invalid ids
- **Clean UI states:** loading state, error banner with **Retry**, empty states, live connection badge, stat cards (companies, contacts, active clients), inline status changes, and delete actions.
- **Automated tests:** server integration tests (Node test runner + `mongodb-memory-server`, including a real Socket.IO broadcast test) and client tests (Vitest + Testing Library).

## Design Choices

- **Why two collections with a reference instead of embedding contacts in companies?**
  Contacts are independent records that move between statuses and can be listed/updated/deleted on their own. Storing `company` as an `ObjectId` reference avoids duplicating company data and lets one company own many contacts. `populate('company', 'name industry')` joins the data at query time so the listing the client receives is already relational.
- **Why Socket.IO instead of polling?**
  The task asks for a real-time listing. A single `crm:changed` event (instead of many fine-grained events) keeps the contract simple: any mutation means "refetch both lists". Since the dataset is small, a silent refetch is cheap and guarantees the client never drifts from the database. Optimistic state updates from the mutation response keep the UI snappy in the meantime.
- **Why a custom `useCrm` hook?**
  All server state (loading, error, lists, live status, mutations) lives in one hook. Components stay presentational and easy to test: `CompanyPanel` and `ContactForm` own only their form fields, while `ContactList` renders the joined table.
- **Why validate on both sides?**
  Client validation gives instant feedback without a round trip; server validation is the source of truth (duplicate email returns `409 Email already exists`, missing company returns `400`, bad status/ids are rejected). Both messages come from the same rules so the UI stays consistent.
- **Why a request counter in `reload`?**
  Socket-triggered refetches can overlap. The `latest` ref makes sure only the newest request updates state, preventing an older slow response from overwriting fresher data.
- **Why a `/socket.io` proxy in Vite?**
  The client connects to the same origin (`io()`), and Vite proxies both `/api` and `/socket.io` (with WebSocket support) to the Express server. No CORS or hardcoded socket URL is needed in development, and `VITE_SOCKET_URL` can point at a separate backend when deployed.

## Project Structure

```text
day4-task1/
├── client/
│   ├── src/
│   │   ├── api.js                  # Axios instance (baseURL /api)
│   │   ├── App.jsx                 # Dashboard layout + stats + states
│   │   ├── App.test.jsx            # Vitest + Testing Library tests
│   │   ├── hooks/useCrm.js         # Fetch, Socket.IO sync, mutations
│   │   └── components/
│   │       ├── CompanyPanel.jsx    # Company form + list with contact counts
│   │       ├── ContactForm.jsx     # Contact form with validation
│   │       └── ContactList.jsx     # Relational table, status change, delete
│   └── vite.config.js              # React + Tailwind, /api & /socket.io proxy
├── server/
│   ├── app.js                      # Express app, routes, error handler
│   ├── server.js                   # HTTP server + Socket.IO + Mongoose
│   ├── models/                     # Company.js, Contact.js
│   ├── routes/                     # companies.js, contacts.js
│   └── test/crm.test.js            # Node test runner integration tests
└── package.json                    # install:all, dev, test scripts
```

## API

| Method | Route                 | Description                                                                |
| ------ | --------------------- | -------------------------------------------------------------------------- |
| GET    | `/api/health`         | Health check `{ "status": "ok" }`                                          |
| GET    | `/api/companies`      | List companies (newest first)                                              |
| POST   | `/api/companies`      | Create company (`{ "name": "...", "industry": "..." }`)                    |
| GET    | `/api/contacts`       | List contacts with populated `company`                                     |
| POST   | `/api/contacts`       | Create contact (`{ "name", "email", "phone", "company", "status" }`)       |
| PATCH  | `/api/contacts/:id`   | Update allowed fields (`name`, `email`, `phone`, `company`, `status`)      |
| DELETE | `/api/contacts/:id`   | Delete a contact                                                           |

Example:

```bash
curl -X POST http://localhost:5000/api/companies \
  -H "Content-Type: application/json" \
  -d '{"name":"Nexora Labs","industry":"Software"}'

curl -X POST http://localhost:5000/api/contacts \
  -H "Content-Type: application/json" \
  -d '{"name":"Sara Ali","email":"sara@nexora.io","phone":"+92 300 1234567","company":"<company_id>","status":"active"}'
```

Socket event emitted after every mutation: `crm:changed` (no payload required; clients refetch `/api/companies` and `/api/contacts`).

## Environment

| File            | Variable          | Default                                | Purpose                                    |
| --------------- | ----------------- | -------------------------------------- | ------------------------------------------ |
| `server/.env`   | `PORT`            | `5000`                                 | Express + Socket.IO port                   |
| `server/.env`   | `MONGODB_URI`     | `mongodb://127.0.0.1:27017/day4_crm`   | MongoDB connection string                  |
| `client/.env`   | `VITE_API_PROXY`  | `http://localhost:5000`                | Dev proxy target for `/api` & `/socket.io` |
| `client/.env`   | `VITE_SOCKET_URL` | (empty = same origin)                  | Optional explicit Socket.IO server URL     |

Copy `.env.example` to `.env` if the files are missing.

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

- `server`: Node test runner with `mongodb-memory-server` (no local MongoDB needed) — validation errors, relational create/read with populated company, duplicate email `409`, status update, delete, invalid ids, and a live Socket.IO `crm:changed` broadcast.
- `client`: Vitest + Testing Library — loader/data render, error + retry, company form validation and create, contact form validation, contact create + duplicate email error, status update + delete, and socket-driven refetch.

## Screenshot

![Day 4 Task 1 screenshot](screenshot.png)
