# Day 8 - Task 2: Production Bundler Optimize — Library Management System

A deploy-ready Library Catalogue (React + Vite + Express) optimized for production delivery. The client build is split into long-term-cacheable vendor chunks, the server is CORS/compression/env-mapped for a real host, and platform configs are included for Vercel (client) and Render (API).

**New today (Level 8):** tests run automatically on every push via the repo-root GitHub Actions workflow (`.github/workflows/ci.yml`).

## What was optimized

### Bundler (Vite 8 / Rolldown)

`client/vite.config.js` enables production optimizations:

- **Vendor code splitting** via `build.rolldownOptions.output.codeSplitting.groups`:
  - `react-vendor` — `react`, `react-dom`, `scheduler` (changes rarely, caches long-term)
  - `http-vendor` — `axios`
  - app `index` chunk — small, changes with app code
- **`sourcemap: false`** — no source maps shipped to production
- **`cssCodeSplit: true`** — CSS emitted as its own hashed asset
- **`reportCompressedSize: true`** — gzip sizes shown in build output
- **Hashed filenames** — cache busting on every release (`index-B0QLHCwW.css`, `react-vendor-BoSSnXNv.js`, etc.)

Real build output (`npm run build`):

```text
dist/index.html                             0.77 kB │ gzip:  0.39 kB
dist/assets/index-B0QLHCwW.css             16.86 kB │ gzip:  4.25 kB
dist/assets/rolldown-runtime-DRW34idl.js    0.29 kB │ gzip:  0.23 kB
dist/assets/index-33CdegZw.js               9.69 kB │ gzip:  3.28 kB
dist/assets/http-vendor-BVEn_c91.js        62.17 kB │ gzip: 22.54 kB
dist/assets/react-vendor-BoSSnXNv.js      217.50 kB │ gzip: 68.01 kB
✓ built in 471ms
```

### Server (production-ready)

- `compression()` for gzip responses
- CORS allowlist driven by `CLIENT_ORIGIN` (comma-separated), so the deployed Vercel frontend can call the Render API safely
- `express.json({ limit })` from env
- Health endpoint exposes env-mapped app name and `NODE_ENV`
- Validation + clear error JSON (`400/403/404/409/413/500`)

## Environment variable mapping

| Where | Variable | Default / example | Purpose |
| --- | --- | --- | --- |
| `server/.env` | `PORT` | `5000` | API port (Render injects `PORT` automatically) |
| `server/.env` | `NODE_ENV` | `development` | Runtime mode; shown by `/api/health` |
| `server/.env` | `LOG_LEVEL` | `info` | Logger level |
| `server/.env` | `JSON_LIMIT` | `20kb` | Body size limit |
| `server/.env` | `CLIENT_ORIGIN` | `http://localhost:5173` | Comma-separated CORS allowlist (set to Vercel URL in prod) |
| `server/.env` | `APP_NAME` | `Shelfwise Catalogue` | Name exposed by health endpoint |
| `client/.env` | `VITE_API_PROXY` | `http://localhost:5000` | Vite dev/preview proxy target for `/api` |
| `client/.env` | `VITE_API_URL` | `/api` | Axios base URL. Keep `/api` for local proxy; set full Render URL in production |
| `client/.env` | `VITE_APP_NAME` | `Shelfwise Catalogue` | UI brand name |
| `client/.env.production.example` | `VITE_API_URL` | `https://your-library-api.onrender.com/api` | Production API URL for Vercel build |

## Deployment

### Client → Vercel

`vercel.json` is included at the task root:

- installs/builds from `client/`
- outputs `client/dist`
- SPA rewrite to `/index.html`

Set in Vercel project settings (or import the repo):
- **Root Directory:** `portal task/day8-task2` (or deploy the folder)
- **Env:** `VITE_API_URL=https://<your-render-service>.onrender.com/api`

### Server → Render

`render.yaml` is included:

- **Root Directory:** `server` (or `portal task/day8-task2/server` depending on import)
- **Build:** `npm install`
- **Start:** `npm start`
- **Health check:** `/api/health`
- **Env:** `NODE_ENV=production`, `CLIENT_ORIGIN=https://<your-vercel-app>.vercel.app`

## API

| Method | Route | Description |
| --- | --- | --- |
| GET | `/api/health` | `{ status, service, app, env }` |
| GET | `/api/books?search=` | List/search books |
| POST | `/api/books` | Create book (validated, duplicate ISBN → 409) |

## Run locally

```bash
npm run install:all
npm run dev
```

- Client: http://localhost:5173
- API: http://localhost:5000

Production build / preview:

```bash
npm run build
npm run preview   # serves client preview with /api proxy; run server separately or use preview script
```

## Test

```bash
npm test
```

- **Server (5 tests):** env config mapping/origin normalization, health + seeded list + search, CORS allow/deny, book validation (empty/wrong-type/too-large/bad JSON) + create/duplicate, unknown route 404.
- **Client (5 tests):** load health+books, error+retry, form edge-case validation, create + server duplicate error, search.

## Design choices

- **Why split react and axios into named vendor chunks?** Framework/HTTP client code changes far less than app code. Separate hashed chunks let browsers keep them cached across app releases.
- **Why `VITE_API_URL` instead of hardcoding localhost?** Local dev uses the Vite proxy (`/api`). Production needs a real cross-origin URL; a single env var switches without code changes.
- **Why CORS allowlist from env?** The deployed frontend origin differs per environment. A comma-separated `CLIENT_ORIGIN` supports local + production without wildcarding credentials-sensitive setups.
- **Why keep the server small and tested?** The task focus is production bundling/deploy mapping; an in-memory validated catalogue is enough to prove the full deployable slice with clear error handling.

## Screenshot

Production build running locally (preview/proxy): catalogue loaded, API health shows env, book added through the validated form.

![Day 8 Task 2 screenshot](screenshot.png)
