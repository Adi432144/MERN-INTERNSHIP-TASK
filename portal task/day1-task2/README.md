# Day 1 - Task 2: Express Server Architecture

Minimal Express server with core routes, validation middleware, and global error handling.

## Run

```bash
npm install
npm run dev
```

Server: http://localhost:5000

## Endpoints

| Method | Route             | Description                       |
| ------ | ----------------- | --------------------------------- |
| GET    | `/api/health`     | Health check                      |
| GET    | `/api/items`      | List items                        |
| GET    | `/api/items/:id`  | Get one item (404 if missing)     |
| POST   | `/api/items`      | Create item (`{ "title": "..." }`) |

```bash
curl -X POST http://localhost:5000/api/items -H "Content-Type: application/json" -d "{\"title\":\"Learn Express\"}"
```

Invalid input returns `400`, unknown routes return `404`, errors are handled by the global error handler.

## Environment

`PORT` in `.env` (default `5000`). Copy `.env.example` if `.env` is missing.
