# Day 1 - Task 1: Full MERN Project Init

Sibling `client/` (React + Vite) and `server/` (Express) projects, run together with `concurrently`, with the Vite dev server proxying `/api` to the Express server.

## Run

```bash
npm run install:all
npm run dev
```

- Client: http://localhost:5173
- Server: http://localhost:5000
- Health check: http://localhost:5000/api/health

## Environment

- `server/.env`: `PORT` (default `5000`)
- `client/.env`: `VITE_API_PROXY` (default `http://localhost:5000`)

Copy the `.env.example` files if `.env` is missing.
