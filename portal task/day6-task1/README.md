# Day 6 - Task 1: Schemas Design Mongoose — Library Management System

Mongoose data models and an Express API for a Library Management System. Three related collections — **Books**, **Members** and **Loans** — use schema validation, references, defaults and computed virtuals.

**New today (Level 6):** explicit edge-case tests for empty, very large and wrong-type input at both the schema and HTTP API layers.

## Features

- **Book model** (`models/Book.js`)
  - `title` (2–120), `author` (2–80), normalized unique `isbn`, `category` enum, `copies` (whole number 0–500)
  - `availableCopies` defaults to `copies` on validation and cannot exceed total copies
  - Virtuals: `isAvailable`, `availabilityLabel` (e.g. `2 of 3 available`)
- **Member model** (`models/Member.js`)
  - validated `name`, unique lowercase `email`, `membershipType` enum (`basic`, `student`, `premium`), `active`, `joinedAt`
  - Virtuals: `initials` (`Ayesha Noor Khan` → `ANK`), `membershipLabel`
- **Loan model** (`models/Loan.js`)
  - `book` and `member` ObjectId references (`required`), `borrowedAt`, `dueDate` (default 14 days via `LOAN_DAYS`), `returnedAt`
  - Due date must be after borrow date
  - Virtuals: `isReturned`, `isOverdue`, `overdueDays`, `daysUntilDue`, `fine` (overdue days × `FINE_PER_DAY`, rounded to cents), `status` (`active` / `overdue` / `returned`)
- **API routes:** CRUD-style flows under `/api/books`, `/api/members`, `/api/loans` with populated relational responses
  - Creating a loan checks the book and member exist, the member is active, a copy is available and the member has no open loan for that book; it decrements `availableCopies`
  - Returning a loan stamps `returnedAt`, restores `availableCopies` and rejects a second return with `409`
- **Input checks before Mongoose:** `middleware/validate.js` rejects missing fields, wrong JSON types (e.g. numeric title, array author, string copies), unknown enum values and over-long strings with clear `400` messages instead of silently casting them
- **Error handling:** global handler maps Mongoose `ValidationError` → `400`, `CastError` → `400 Invalid <field>`, duplicate keys → `409` (`ISBN already exists`, `Email already registered`), malformed JSON → `400`, body over `20kb` → `413`, unknown route → `404`; all rejections are logged as structured JSON and unexpected errors return `500 Internal server error`
- **Tests (8):** model virtuals/validation + API integration on `mongodb-memory-server`

## Design Choices

- **Why three collections?** Books and members are independent entities; loans represent the many-to-many relationship over time. Storing only a `book` ref and a `member` ref on `Loan` avoids duplicating title/author or member details, and `populate()` gives the joined view when needed.
- **Why `availableCopies` stored on `Book`?** It makes "is a copy available?" a cheap atomic check for loan creation and keeps the listing informative. Each loan write updates it in the same request; `Math.min(copies, ...)` guarantees returns can never push availability above the total.
- **Why virtuals instead of stored flags?** `isOverdue`, `fine` and `status` depend on the current clock. Computing them on read keeps them accurate without a background job, and `toJSON: { virtuals: true }` exposes them automatically in API responses while keeping them out of MongoDB.
- **Why explicit type checks in middleware?** Mongoose casts by default: `title: 42` would become `"42"` and pass length checks. The task specifically asks for edge-case tests on wrong-type input, so the API validates raw JSON types first and only passes sanitized fields to Mongoose. Schema-level tests still exercise Mongoose validation directly.
- **Why tests use `mongodb-memory-server`?** It gives a real MongoDB instance with indexes and populate semantics without requiring a local database, so duplicate-email and unique-ISBN tests behave exactly like production.
- **Why keep loan defaults in env?** `LOAN_DAYS` and `FINE_PER_DAY` are policy settings, not code, so they can differ by deployment without touching the schema.

## Project Structure

```text
day6-task1/
├── .env / .env.example       # PORT, MONGODB_URI, LOG_LEVEL, LOAN_DAYS, FINE_PER_DAY
├── app.js                    # createApp(): JSON limit, health, routes, error handler
├── server.js                 # connects Mongoose + starts API
├── lib/logger.js             # structured JSON logger
├── middleware/
│   ├── validate.js           # raw JSON type/field checks for books & members
│   └── errorHandler.js       # notFound + Mongoose/HTTP error mapping
├── models/
│   ├── Book.js               # schema validation + availability virtuals
│   ├── Member.js             # schema validation + initials/membership virtuals
│   └── Loan.js               # references + overdue/fine/status virtuals
├── routes/
│   ├── books.js              # list/filter, get, create, delete
│   ├── members.js            # list, get, create, member loans
│   └── loans.js              # list/filter, create, return
└── test/library.test.js      # Node test runner + mongodb-memory-server
```

## API

| Method | Route                       | Description                                                            |
| ------ | --------------------------- | ---------------------------------------------------------------------- |
| GET    | `/api/health`               | `{ status: "ok", service: "library-models-api", env }`                  |
| GET    | `/api/books`                | List books; optional `?search=` (title/author) and `?category=`        |
| GET    | `/api/books/:id`            | Get one book                                                           |
| POST   | `/api/books`                | Create book: `{ title, author, isbn, copies?, category? }`             |
| DELETE | `/api/books/:id`            | Delete a book                                                          |
| GET    | `/api/members`              | List members                                                           |
| GET    | `/api/members/:id`          | Get one member                                                         |
| POST   | `/api/members`              | Create member: `{ name, email, membershipType?, active? }`             |
| GET    | `/api/members/:id/loans`    | Member's loans with populated book details                             |
| GET    | `/api/loans`                | List loans (populated); `?status=active` or `?status=returned`         |
| POST   | `/api/loans`                | Create loan: `{ book, member, borrowedAt?, dueDate? }`                 |
| PATCH  | `/api/loans/:id/return`     | Mark loan returned and restore availability                            |

## Edge cases covered by tests

- **Empty input:** `{}` for books/members/loans, whitespace-only fields, blank ISBN/email
- **Very large input:** 121-char title, 81-char author/member name, 30,000-char body (`413`), copies `> 500`
- **Wrong types:** numeric title/author, array author, `"many"` copies, string enum values, malformed JSON, invalid ObjectId (`400 Invalid _id`), non-integer copies, `availableCopies > copies`, due date before borrow date
- **Business conflicts:** duplicate ISBN/email (`409`), no copies available (`409`), duplicate open loan (`409`), inactive member (`409`), double return (`409`), missing resources (`404`)

## Environment

| Variable       | Default                               | Purpose                         |
| -------------- | ------------------------------------- | ------------------------------- |
| `PORT`         | `5000`                                | API port                        |
| `NODE_ENV`     | `development`                         | Health response + secure cookies |
| `LOG_LEVEL`    | `info`                                | `debug`, `info`, `warn`, `error` |
| `MONGODB_URI`  | `mongodb://127.0.0.1:27017/day6_library` | MongoDB connection          |
| `LOAN_DAYS`    | `14`                                  | Default loan length             |
| `FINE_PER_DAY` | `0.5`                                 | Overdue fine per started day    |

Copy `.env.example` to `.env` if `.env` is missing.

## Run

Requires MongoDB running locally (or set `MONGODB_URI`).

```bash
npm install
npm run dev      # or npm start
```

API: http://localhost:5000/api/health

## Test

```bash
npm test
```

**8 tests, all passing:** 4 model tests (Book normalization/virtuals, Book empty/wrong-type/large validation, Member validation/virtuals, Loan defaults/overdue/fine/date validation) and 4 API tests (book endpoints + edge cases, member endpoints + duplicate email, full loan/return flow + conflicts, unknown route `404`). Tests use `mongodb-memory-server`, so no local MongoDB is needed for testing.

## Screenshot

Live `/api/loans` response showing populated book/member relations plus computed `status`, `isOverdue`, `overdueDays` and `fine` virtuals.

![Day 6 Task 1 screenshot](screenshot.png)
