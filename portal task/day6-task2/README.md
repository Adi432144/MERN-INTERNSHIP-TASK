# Day 6 - Task 2: React Dashboard Modular Views — Library Management System

A modular library operations dashboard built with React 19, Vite and Tailwind CSS v4. All state lives in `App` and is passed **down as props** to focused, functional view components — no context or state library yet.

**New today (Level 6):** automated edge-case tests for empty, very large and wrong-type input across forms, pure validation utilities, and a render error boundary.

## Features

- **Modular dashboard views**
  - `Sidebar` — view navigation (Catalogue / Members / Circulation) with live counts
  - `Topbar` — per-view heading, eyebrow, subtitle and catalogue search
  - `StatCards` — titles catalogued, copies on shelf, overdue loans, active members
  - `BookTable` — catalogue with category badges, ISBNs, availability labels, search filtering, empty and no-match states
  - `BookForm` — add a book with title, author, ISBN, copies and category
  - `MemberGrid` — member cards with initials avatar, tier badge, active status and open-loan count
  - `LoanForm` + `LoanList` — lend available books and check them back in; shows active / overdue / returned status
  - `ErrorBoundary` — catches unexpected render failures and offers a recovery screen
- **State flow:** `App` owns `books`, `members`, `loans`, `view` and `search`; every action (`addBook`, `createLoan`, `returnLoan`) updates state there and derived stats/views update automatically
- **Input checks (client side)**
  - Book: title 2–120 chars, author 2–80 chars, ISBN 10–17 chars (digits/X/hyphens/spaces, normalized), copies whole number 0–500, category enum, duplicate ISBN rejected
  - Loan: book and member ids must be valid integers and exist; member must be active; at least one copy must be available; duplicate open loan for the same book/member is rejected
- **Safe rendering:** list components tolerate wrong-type/malformed props via `safeList`, invalid dates render as `—`, and `loanStatus` handles malformed loans
- **Automated tests (9):** Vitest + Testing Library covering views, search, form edge cases, add-book flow, members, loan/return flow, utility type errors and error boundary recovery

## Design Choices

- **Why prop drilling instead of Context?** Day 7 introduces React Context. For this task the tree is shallow (App → view → item), so explicit props make data flow obvious and every view easy to test in isolation. `App` remains the single source of truth.
- **Why keep `books` and `loans` separate?** A loan stores `bookId` and `memberId`; availability is stored on the book but always changed together with loan creation/return so the catalogue and circulation register stay consistent. Seed data reflects that invariant (15 copies, 10 on shelf, 5 open loans, 1 overdue).
- **Why normalize ISBN in validation?** Users type hyphens and spaces; stripping them means duplicates are caught reliably (`978-0-13-475759-9` equals `9780134757599`) and the stored/displayed value is canonical.
- **Why validation utilities separate from components?** `utils/validation.js` is pure and directly testable with wrong-type inputs (`null`, arrays, numbers where strings belong, `"many"` copies) that a browser form cannot easily produce. Components call the same functions, so UI and tests share one source of rules.
- **Why an ErrorBoundary?** React unmounts the whole tree on a render error. A boundary around `App` keeps the failure contained, logs the error for the console, and gives the user a recovery action instead of a blank page.
- **Why `safeList`?** Defensive rendering means a malformed API payload or wrong-type prop shows partial data instead of crashing; combined with the boundary this gives two layers of error handling.
- **Why local seed state?** The task is about React dashboard composition and prop flow, not persistence. Swapping `seedBooks` for an API call in Day 7 only changes `App`'s initial state and actions.

## Project Structure

```text
day6-task2/
├── index.html
├── vite.config.js                 # React + Tailwind v4 + Vitest jsdom
└── src/
    ├── main.jsx                   # Renders <ErrorBoundary><App /></ErrorBoundary>
    ├── App.jsx                    # State owner: books, members, loans, view, search
    ├── App.test.jsx               # 9 Vitest + Testing Library tests
    ├── index.css                  # @import "tailwindcss"
    ├── data/seed.js               # Seed books, members and loans
    ├── utils/validation.js        # Book/loan validation, loanStatus, safeList
    └── components/
        ├── Sidebar.jsx
        ├── Topbar.jsx
        ├── StatCards.jsx
        ├── BookTable.jsx
        ├── BookForm.jsx
        ├── MemberGrid.jsx
        ├── LoanForm.jsx
        ├── LoanList.jsx
        └── ErrorBoundary.jsx
```

## Run

```bash
npm install
npm run dev
```

Open http://localhost:5173.

Production build check:

```bash
npm run build
npm run preview
```

## Test

```bash
npm test
```

**9 tests:** seeded stats + catalogue, search filtering + no-match state, book form empty/over-long/ISBN/copies edge cases, add + normalize + duplicate ISBN, members view statuses/counts, loan validation + creation + availability update + return, loan-validation wrong types, book-validation wrong types/oversized input, and ErrorBoundary recovery.

## Edge cases covered

- **Empty:** empty book form submit, no search match, empty loan selection
- **Very large:** 121-character title (UI + utility), 5000-character utility title
- **Wrong types:** `null`/array bodies, numeric title, array author, numeric ISBN, `"many"` copies, fractional copies, non-numeric loan ids, malformed library data, invalid date values, throwing child render
- **Business conflicts:** duplicate ISBN, no copies available, inactive member, loaning an already-on-loan book

## Screenshot

Catalogue dashboard after adding a new title through the modular form; stats and availability update immediately.

![Day 6 Task 2 screenshot](screenshot.png)
