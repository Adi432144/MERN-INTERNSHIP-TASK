# Day 12 ? Task 2: Production Bundler Optimize (Hospital Appointment Booking)

Production-optimized Hospital Appointment Booking app with Vite bundling, env mapping, and deploy configs.

## One-command run (production-ready)
```bash
docker compose up --build
```
App: http://localhost:5016 (Express serves optimized client build + API)

## Local dev
```bash
npm run install:all
cp server/.env.example server/.env
cp client/.env.example client/.env
npm run dev
```

## Production build / optimization
- Vite build with manual vendor chunks: `react-vendor` and `http-vendor` split from app code.
- `sourcemap:false`, `cssCodeSplit:true`, hashed assets.
- Server serves built assets with cache headers and SPA fallback; compression + helmet enabled.

## Env mapping / deploy
- Client: `VITE_API_URL` / `VITE_API_PROXY` (`.env.example`, `.env.production.example`).
- Server: `PORT`, `NODE_ENV`, `CLIENT_ORIGIN` (comma-separated allowlist), `APP_NAME`, `LOG_LEVEL`.
- Deploy configs: `vercel.json` (client rewrite to API), `render.yaml` (server), Dockerfile + docker-compose for one-command run.

## Security check
- No secrets in code; env files ignored, examples provided.
- Input validation on booking fields/date/phone; safe JSON errors.
- `helmet`, CORS origin allowlist, rate limiting, body size limit, compression.
- No stack traces leaked; process-level error logging.

## Trade-offs / limits / next improvements
- **Trade-off**: manual chunks give predictable caching but require maintenance when deps change; framework defaults are simpler but less explicit.
- **Trade-off**: single-repo deploy config (Vercel+Render) is flexible but adds cross-origin/env coordination; Docker single-origin is simpler operationally.
- **Limits**: no auth/DB persistence (in-memory), no pagination, no CDN/edge caching config beyond static headers.
- **Next**: add DB + auth, CI deploy pipeline, CSP tuned for real domains, monitoring, E2E smoke tests.

## Tests
```bash
npm test
```
- server: 3 tests (node --test)
- client: 1 test (Vitest)

## Measured timing (local)
| Step | Time |
|---|---:|
| Server tests (3) | 1.53 s |
| Client tests (1) | 5.76 s (Vitest) / 11.96 s wall |
| Client production build | 3.25 s (Vite) / 7.43 s wall |
| Chunk evidence | `react-vendor` 12.35 kB, `http-vendor` 64.55 kB, app chunk 216.06 kB (gzip shown in build) |

## Screenshot
![Day 12 Task 2 production build](./screenshot.png)
