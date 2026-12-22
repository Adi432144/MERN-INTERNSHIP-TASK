# Day 2 - Task 1: Schemas Design Mongoose

Minimal Mongoose models with structured fields, validation, and virtuals.

## Models

- `User` (`models/User.js`): `name`, `email`, `password` + virtual `initials`
- `Task` (`models/Task.js`): `title`, `description`, `status`, `dueDate`, `owner` + virtuals `isDone`, `isOverdue`

Invalid input returns `400` with a clear error message. Duplicate email returns `409`.

## Run

Requires MongoDB running locally (or set `MONGODB_URI` in `.env`).

```bash
npm install
npm run dev
```

Server: http://localhost:5000

## Endpoints

| Method | Route        | Description                          |
| ------ | ------------ | ------------------------------------ |
| GET    | `/api/health`| Health check                         |
| GET    | `/api/users` | List users                           |
| POST   | `/api/users` | Create user (`name`, `email`, `password`) |
| GET    | `/api/tasks` | List tasks with owner details        |
| POST   | `/api/tasks` | Create task (`title`, `owner`, ...)  |

```bash
curl -X POST http://localhost:5000/api/users -H "Content-Type: application/json" -d "{\"name\":\"Ali Khan\",\"email\":\"ali@example.com\",\"password\":\"secret1\"}"
curl -X POST http://localhost:5000/api/tasks -H "Content-Type: application/json" -d "{\"title\":\"Design schema\",\"owner\":\"<user-id>\"}"
```
