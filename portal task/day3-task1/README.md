# Day 3 - Task 1: JWT Auth Middleware Guard

Full-stack auth starter: Express API with JWT stored in an httpOnly cookie, protected routes, and React Context for session state.

## Features

- Register / login with hashed passwords (`bcryptjs`) and validated input
- JWT cookie (httpOnly, sameSite=lax, 7 days) set on register/login and cleared on logout
- `auth` middleware guards `/api/protected` and `/api/auth/me` (401 when missing/invalid)
- React `AuthContext` restores session via `/api/auth/me`, exposes `login`, `register`, `logout`
- Automated tests for server (API integration with in-memory MongoDB) and client (Context + form with mocked fetch)

## Run

Requires MongoDB running locally (or set `MONGODB_URI` in `server/.env`).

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

Server tests use `mongodb-memory-server` (no local MongoDB needed; it downloads a MongoDB binary on first run and caches it).

## API

| Method | Route               | Auth | Description                                  |
| ------ | ------------------- | ---- | -------------------------------------------- |
| GET    | `/api/health`       | No   | Health check                                 |
| POST   | `/api/auth/register`| No   | `{ name, email, password }` -> sets cookie   |
| POST   | `/api/auth/login`   | No   | `{ email, password }` -> sets cookie         |
| POST   | `/api/auth/logout`  | No   | Clears cookie                                |
| GET    | `/api/auth/me`      | Yes  | Current user                                 |
| GET    | `/api/protected`    | Yes  | Sample protected route                       |

## Environment

- `server/.env`: `PORT`, `MONGODB_URI`, `JWT_SECRET`
- `client/.env`: `VITE_API_PROXY` (default `http://localhost:5000`)

Copy `.env.example` if `.env` is missing.
