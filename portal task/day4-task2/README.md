# Day 4 - Task 2: Production Bundler Optimize

A deploy-ready MERN release tracker ("Release Board") that focuses on **production bundling** and **environment variable mapping** across platforms. The React client is configured for Vercel, the Express API for Render, and Vite builds a code-split, minified production bundle.

## Features

- **Release Board app:** publish releases (`version`, `title`, `channel`, `notes`) and browse release history with channel badges, stats, and dates
- **Express API:** `GET /api/health`, `GET /api/releases`, `POST /api/releases` with in-memory data, input validation, CORS, compression, and JSON error handling
- **Production Vite build:**
  - Code splitting into `react-vendor` (React + scheduler), `http-vendor` (Axios), and app `index` chunks using Rolldown `output.codeSplitting.groups`
  - Minification, CSS code splitting, hashed asset filenames for long-term caching, and gzip size reporting
  - `sourcemap: false` so source code is not shipped to the browser in production
- **Environment mapping:**
  - Client uses `VITE_API_URL` in production (set in Vercel) and falls back to `/api` locally through the Vite dev/preview proxy
  - Server reads `PORT`, `NODE_ENV`, and `CLIENT_ORIGIN` (comma-separated allowed origins)
  - `.env.example` / `.env.production.example` document every variable; real `.env` / `.env.production` files are gitignored
- **Platform configs:** `vercel.json` (client install/build/output + SPA rewrite) and `render.yaml` (Render web service blueprint with health check)
- **Clean UI states:** loader, error banner with Retry, empty state, and live `API online · <NODE_ENV>` status pill from `/api/health`
- **Automated tests:** server API + CORS tests (Node test runner) and client tests (Vitest + Testing Library) covering loading, errors, validation, publishing, and server errors

## Design Choices

### Bundler optimization

- **Vendor chunk splitting instead of one large bundle.** React, React DOM, and the scheduler are grouped into `react-vendor`; Axios is isolated in `http-vendor`. Application code stays in the small `index` entry chunk. Vendor code changes far less often than app code, so returning visitors can keep using cached vendor chunks after a deploy. The groups use Vite 8's Rolldown `build.rolldownOptions.output.codeSplitting.groups` (the current API; `manualChunks` is a deprecated compatibility alias in Rolldown).
- **Hashed filenames + CSS code splitting.** Vite emits content-hashed files (`react-vendor-[hash].js`, `index-[hash].css`) so CDNs can cache them aggressively while HTML is always fresh.
- **Sourcemaps disabled in production.** `sourcemap: false` keeps the shipped bundle small and avoids exposing readable source. It can be turned on temporarily for debugging.
- **Compression on the API.** The Express server uses the `compression` middleware so JSON responses are gzip-compressed when the client supports it; Vercel serves the static client bundle compressed automatically.
- **Why not a heavier toolchain?** The app is deliberately small (no router, no state library), so the build stays minimal and fast; the two vendor groups are the only meaningful split points and give the biggest caching win.

### Environment variables mapping

| Variable         | Where set                                   | Used by                     | Local value                         | Production value                                   |
| ---------------- | ------------------------------------------- | --------------------------- | ----------------------------------- | -------------------------------------------------- |
| `VITE_API_URL`   | `client/.env` (empty) / Vercel env settings | Axios `baseURL` in `api.js` | empty -> same-origin `/api` proxy   | `https://release-board-api.onrender.com/api`       |
| `VITE_API_PROXY` | `client/.env`                               | Vite dev & preview proxy    | `http://localhost:5000`             | not needed in production                           |
| `PORT`           | `server/.env` / Render                      | `server/server.js`          | `5000`                              | injected by Render (defaults to `5000` if missing) |
| `NODE_ENV`       | `server/.env` / Render env vars             | `/api/health` + logging     | `development`                       | `production`                                       |
| `CLIENT_ORIGIN`  | `server/.env` / Render env vars             | `cors({ origin })`          | `http://localhost:5173`             | `https://<your-vercel-app>.vercel.app`             |

- **Why `VITE_` prefix?** Vite only exposes variables starting with `VITE_` to client code, and inlines them at **build time**. So `VITE_API_URL` must exist in Vercel's Production environment before the build runs; changing it later requires a redeploy.
- **Why fall back to `/api`?** Locally there is no separate API origin. Leaving `VITE_API_URL` empty makes Axios call `/api/...` on the same origin, and Vite's `server.proxy` / `preview.proxy` forwards it to `VITE_API_PROXY` (`http://localhost:5000`). In production, the client is on Vercel and the API is on Render, so the absolute `VITE_API_URL` is used.
- **Why comma-separated `CLIENT_ORIGIN`?** One API can serve several frontend origins (local preview, Vercel preview deployments, production). Parsing a comma-separated list keeps the config to one env variable and lets `cors` reflect only allowed origins.
- **Why `PORT` from the environment?** Render assigns the port dynamically, so `server.js` reads `process.env.PORT` instead of hardcoding `5000`.

### Deployment flow

1. **Server on Render**
   - New → Web Service, connect this repository.
   - Root Directory: `portal task/day4-task2/server` (monorepo) or `server` (if using this task folder as its own repo).
   - Runtime: Node, Build Command: `npm install`, Start Command: `npm start`.
   - Health Check Path: `/api/health`.
   - Environment variables: `NODE_ENV=production`, `CLIENT_ORIGIN=https://<your-vercel-app>.vercel.app` (add preview URLs comma-separated if needed). Do **not** set `PORT`; Render provides it.
   - `render.yaml` is the blueprint equivalent of the same settings. Render looks for `render.yaml` at the repository root; to use the blueprint from this monorepo, copy it to the root and change `rootDir` to `portal task/day4-task2/server` (or use it directly if this folder is the repo root).
2. **Client on Vercel**
   - Import the repository; set **Root Directory** to `portal task/day4-task2` (so Vercel picks up this folder's `vercel.json`).
   - Framework preset: Vite. `vercel.json` sets `installCommand` (`npm install --prefix client`), `buildCommand` (`npm run build --prefix client`), `outputDirectory` (`client/dist`), and an SPA rewrite of all paths to `/index.html`.
   - Environment variable (Production): `VITE_API_URL=https://<your-render-service>.onrender.com/api` (see `client/.env.production.example`).
   - Deploy; then update `CLIENT_ORIGIN` on Render with the final Vercel URL and redeploy if it changed.

### Local production check

`npm run build` produces `client/dist`, and `npm run preview --prefix client` serves that optimized bundle on `http://localhost:4173` with the `/api` proxy pointing at `VITE_API_PROXY`. Running the API with `NODE_ENV=production` lets you verify the built client, production API status pill, and CORS mapping locally before deploying.

## Project Structure

```text
day4-task2/
├── vercel.json                    # Vercel client config (install/build/output + SPA rewrite)
├── render.yaml                    # Render web service blueprint for the API
├── package.json                   # install:all, dev, build, preview, test
├── client/
│   ├── .env / .env.example        # VITE_API_PROXY, empty VITE_API_URL
│   ├── .env.production.example    # VITE_API_URL value for Vercel
│   ├── vite.config.js             # proxy, build optimization, chunk groups, Vitest
│   └── src/
│       ├── api.js                 # Axios with VITE_API_URL || '/api'
│       ├── App.jsx                # Header pills, stats, form + list, states
│       ├── App.test.jsx           # Vitest + Testing Library tests
│       ├── hooks/useReleases.js   # Loads /releases + /health, addRelease
│       └── components/
│           ├── ReleaseForm.jsx    # Validated publish form
│           └── ReleaseList.jsx    # Release history with channel badges
└── server/
    ├── app.js                     # createApp(): CORS, compression, routes, validation
    ├── server.js                  # Reads PORT and starts the API
    ├── .env / .env.example        # PORT, NODE_ENV, CLIENT_ORIGIN
    └── test/releases.test.js      # Node test runner API + CORS tests
```

## API

| Method | Route           | Description                                                                 |
| ------ | --------------- | --------------------------------------------------------------------------- |
| GET    | `/api/health`   | `{ status: "ok", env: "<NODE_ENV>", uptime: <seconds> }`                    |
| GET    | `/api/releases` | List releases, newest first                                                 |
| POST   | `/api/releases` | Create a release: `{ version, title, channel?, notes? }`                    |

Validation rules (client and server return the same messages):

- `version` required, must look like `v1.2.3` (or `1.2.3`), stored lowercase, unique (`409 Version already exists`)
- `title` required, 3-80 characters
- `notes` optional text, up to 300 characters
- `channel` one of `production`, `staging`, `preview` (default `staging`)
- Malformed JSON returns `400 Invalid JSON body`; unknown routes return `404 Route not found`

## Run (development)

```bash
npm run install:all
npm run dev
```

- Client: http://localhost:5173
- API: http://localhost:5000

## Run (production build locally)

```bash
npm run build
npm run preview
# in another terminal, from server/:
npm start
```

- Preview: http://localhost:4173
- API: http://localhost:5000

## Test

```bash
npm test
```

- `server`: Node test runner — health + `NODE_ENV` mapping, seeded listing, CORS allow/deny per origin, payload validation, release creation/defaults, duplicate `409`, malformed JSON, unknown routes.
- `client`: Vitest + Testing Library — loader/render/health pill, error + retry, full form validation, publish + prepend/clear, duplicate-version server error.

## Screenshot

![Day 4 Task 2 screenshot](screenshot.png)
