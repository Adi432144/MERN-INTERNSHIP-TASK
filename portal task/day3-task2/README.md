# Day 3 - Task 2: Context State & Hook Sync

React frontend hooks (useEffect + Axios) wired to a proxied Express API, with clean loading and error states.

## Features

- `useTasks` hook loads tasks via `useEffect` + Axios (`GET /api/tasks`) and exposes `loading`, `error`, `reload`, `addTask`
- Vite proxies `/api` to the Express server using `VITE_API_PROXY`
- `TaskForm` checks input (required, min 3 characters) and shows server errors
- Loader, error state with retry button, and empty state
- Automated tests: Vitest + Testing Library for the client hook/form flows; Node test runner for the API validation

## Run

```bash
npm run install:all
npm run dev
```

- Client: http://localhost:5173
- Server: http://localhost:5000

## Test

```bash
npm test
```

## API

| Method | Route        | Description                              |
| ------ | ------------ | ---------------------------------------- |
| GET    | `/api/tasks` | List tasks (in-memory)                   |
| POST   | `/api/tasks` | Create task (`{ "title": "..." }`)       |

## Environment

- `server/.env`: `PORT` (default `5000`)
- `client/.env`: `VITE_API_PROXY` (default `http://localhost:5000`)

Copy `.env.example` if `.env` is missing.
