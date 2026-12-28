# Day 7 - Task 2: Context State & Hook Sync — Library Management System

A library operations desk where **React Context** shares one synced source of state and **Axios `useEffect` hooks** do all proxy communication. Every list (catalogue, members, loans, API policy) loads through a reusable resource hook with clean loaders, stale-data safety, and per-panel error recovery.

**New today (Level 7):** settings moved out of code — server policy (`BORROW_DAYS`, `FINE_PER_DAY`, `MAX_COPIES`, ports, log level, JSON limit) and client config (API base, proxy target, app name, search debounce) all come from env variables through config modules.

## Features

- **Context state (`context/LibraryContext.jsx`)**
  - One provider owns search/category filters, the debounced search term, and four synced resources: health, members, books, loans
  - Actions (`addBook`, `issueLoan`, `returnLoan`) validate first, call the API, then resync every affected hook so all views agree
  - `useLibrary()` exposes everything to components; no component touches Axios directly
- **Hook sync (`hooks/`)**
  - `useLibraryResource(fetcher)` — loader/loaded/error lifecycle, `AbortController` cancellation, request-id guard so an older slow response can never overwrite a newer one, stable `reload`, first-load spinner vs background "Syncing..." refresh
  - `useDebouncedValue(value, delay)` — keeps typing from firing a request per keystroke; delay comes from `VITE_SEARCH_DEBOUNCE_MS`
- **Server (Express, in-memory store)**
  - `GET /api/health` (reports policy from env), `GET/POST /api/books` (search + category filters, duplicate ISBN `409`), `GET /api/members`, `GET/POST /api/loans` (status filter, decorated with `status`/`overdueDays`/`fine`), `PATCH /api/loans/:id/return`
  - Loan policy enforced server-side: inactive member `409`, no copies `409`, duplicate open loan `409`, availability restored on return
  - Raw-type validation middleware, malformed JSON `400`, oversized body `413`, unknown route `404`, structured JSON logs
- **UI**
  - API policy pill (`14-day loans · $0.50/day overdue`) from `/api/health`, stat cards computed from synced data
  - Catalogue with debounced search + category filter, "Syncing..." chip while stale rows stay visible, empty/no-match states with Clear filters
  - Issue-loan form (only available books and active members listed), loans panel with active/overdue/returned filter tabs, fine display, Return buttons
  - Per-panel error banners with Retry; one failing resource never blanks the others; ErrorBoundary around the app
- **Automated tests:** 6 server tests + 10 client tests

## Design Choices

- **Why Context here when Day 6 used prop drilling?** Four panels need the same books/loans data and mutations must refresh several views at once. Lifting fetching into the provider + hooks means a loan issued in one panel updates stats, catalogue availability and the loans list everywhere, without threading callbacks through every level.
- **Why one generic `useLibraryResource` instead of per-list hooks?** Loader, error, retry, cancellation and stale-response logic are identical for every list. Writing it once guarantees consistent behavior; each list only supplies a `useCallback` fetcher whose dependency array (search, category) drives when the effect re-runs.
- **Why abort + request-id guards?** Rapid filter changes fire overlapping Axios calls. Aborting the previous request plus ignoring responses whose request id is no longer current prevents a slow older response from overwriting a newer one — the classic hook race condition.
- **Why debounce the search?** Without it every keystroke triggers a `GET /api/books`. `useDebouncedValue` waits `VITE_SEARCH_DEBOUNCE_MS` of quiet before the fetcher's dependency changes; while pending, a "Syncing..." chip shows next to stale rows instead of flashing a spinner.
- **Why keep `loaded` separate from `loading`?** The first load shows a spinner; later refreshes (after add/loan/return or filter change) keep the current rows visible. Lists never flash empty, which is the difference between a synced app and a janky one.
- **Why a config module on both sides?** Routes and components never read `process.env`/`import.meta.env` directly. `server/config.js` and `client/src/config.js` map, validate and default every setting in one place, so tests can pass custom env objects and deployments only change variables.
- **Why server-side policy in env (`BORROW_DAYS`, `FINE_PER_DAY`, `MAX_COPIES`)?** Loan length, fines and copy limits are business policy, not code. The `/api/health` response publishes them, the header pill shows them, and the client never hardcodes a duplicate.
- **Why does the client validate again if the server validates?** Immediate inline feedback avoids round trips, and both layers produce the same messages. The server remains authoritative — client validation can never bypass a `409` business conflict, which the tests demonstrate.

## Project Structure

```text
day7-task2/
├── package.json                     # install:all, dev (concurrently), test
├── client/
│   ├── .env / .env.example          # VITE_API_PROXY, VITE_API_BASE, VITE_APP_NAME, VITE_SEARCH_DEBOUNCE_MS
│   ├── vite.config.js               # React + Tailwind + /api proxy + Vitest
│   └── src/
│       ├── config.js                # client env mapping
│       ├── axios.js                 # Axios instance + errorMessage helper
│       ├── api.js                    # health/books/members/loans calls
│       ├── context/LibraryContext.jsx  # shared state + actions + hooks wiring
│       ├── hooks/useLibraryResource.js # loader/error/retry/abort resource hook
│       ├── hooks/useDebouncedValue.js  # search debounce hook
│       ├── utils/validation.js       # pure book/loan validation + formatters
│       ├── components/Header.jsx    # brand + API policy pill
│       ├── components/StatCards.jsx # stats from synced context data
│       ├── components/CataloguePanel.jsx # search/filter/table/loaders/errors
│       ├── components/BookForm.jsx  # add-book form with notices
│       ├── components/LoanForm.jsx  # issue-loan form
│       ├── components/LoansPanel.jsx # loans grid, status tabs, return
│       ├── components/ErrorBoundary.jsx
│       ├── App.jsx / App.test.jsx   # 10 Vitest + Testing Library tests
│       └── main.jsx
└── server/
    ├── .env / .env.example          # PORT, LOG_LEVEL, BORROW_DAYS, FINE_PER_DAY, MAX_COPIES...
    ├── config.js                    # loadConfig(env) mapping
    ├── app.js                       # createApp(): routes + store from config
    ├── server.js                    # starts API + process guards
    ├── store.js                     # in-memory books/members/loans + policy
    ├── lib/logger.js                # structured JSON logger
    ├── middleware/validate.js       # raw-type validation for books/loans
    ├── middleware/errorHandler.js   # global error + 404 handlers
    ├── routes/books.js, members.js, loans.js
    └── test/api.test.js             # 6 Node test runner tests
```

## API

| Method | Route                       | Description                                                                 |
| ------ | --------------------------- | --------------------------------------------------------------------------- |
| GET    | `/api/health`               | Status + env + policy (`borrowDays`, `finePerDay`, `maxCopies`)             |
| GET    | `/api/books`                | List books; optional `?search=` (title/author/ISBN) and `?category=`        |
| POST   | `/api/books`                | Create book `{ title, author, isbn, copies?, category? }` (duplicate → `409`) |
| GET    | `/api/members`              | List members                                                                |
| GET    | `/api/loans`                | List decorated loans; optional `?status=active|overdue|returned`            |
| POST   | `/api/loans`                | Create loan `{ bookId, memberId }`; enforces active member, availability, duplicates |
| PATCH  | `/api/loans/:id/return`     | Return a loan, restore availability (`409` if already returned)            |

Loan responses include `status`, `overdueDays`, `fine` and populated `book`/`member` summaries.

## Environment

| File          | Variable                  | Default                    | Purpose                              |
| ------------- | ------------------------- | -------------------------- | ------------------------------------ |
| `server/.env` | `PORT`                    | `5000`                     | API port                             |
| `server/.env` | `NODE_ENV`                | `development`              | Reported by health                    |
| `server/.env` | `LOG_LEVEL`               | `info`                     | `debug` / `info` / `warn` / `error`   |
| `server/.env` | `JSON_LIMIT`              | `20kb`                     | Request body cap (`413` beyond)      |
| `server/.env` | `BORROW_DAYS`             | `14`                       | Loan length                          |
| `server/.env` | `FINE_PER_DAY`            | `0.5`                      | Overdue fine per started day         |
| `server/.env` | `MAX_COPIES`              | `500`                      | Copies upper bound                   |
| `client/.env` | `VITE_API_PROXY`          | `http://localhost:5000`    | Vite dev proxy target                |
| `client/.env` | `VITE_API_BASE`           | `/api`                     | Axios base URL                       |
| `client/.env` | `VITE_APP_NAME`           | `Shelfwise Hub`            | UI brand name                        |
| `client/.env` | `VITE_SEARCH_DEBOUNCE_MS` | `200`                      | Search debounce                       |

Copy `.env.example` to `.env` where missing.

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

- **Server (6 tests):** env/config mapping with safe defaults, seeded search/members/decorated loans, book creation edge cases + duplicate ISBN, loan validation + policy conflicts + availability round-trip, custom `maxCopies` + empty seed store, malformed JSON/404/error logging.
- **Client (10 tests):** loaders → synced stats/catalogue/loans/policy; debounced search + category re-query + empty-filter state; Syncing chip with stale rows during in-flight filter change; catalogue failure isolation + Retry; add-book edge cases (empty, 121-char title, short author, bad ISBN, `many`/`2.5`/`501` copies) + success notice + catalogue/stats resync; server rejection keeps typed values; loan selection validation (missing book/member, unavailable books and inactive members filtered out) + `409` conflict + loans/books/stats resync; return flow + error + status filter tabs; pure validation wrong-type/very-large cases; ErrorBoundary recovery.

## Edge cases covered

- **Empty:** empty loan selection, no search matches, empty seed store, empty status filter
- **Very large:** 121-char title, 30,000-char body (`413`)
- **Wrong types:** `null`/array bodies, numeric title, array author, numeric ISBN, `"many"` copies, fractional copies, non-numeric loan ids
- **Business conflicts:** duplicate ISBN, inactive member, no copies available, duplicate open loan, double return
- **Race conditions:** slow stale responses ignored, in-flight requests aborted on re-query

## Screenshot

Issued a loan through the synced form: notice chip, refreshed stats (6 loans open), availability and loan card all updated from the same context.

![Day 7 Task 2 screenshot](screenshot.png)
