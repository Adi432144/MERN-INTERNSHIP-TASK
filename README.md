# MERN Internship Tasks

A collection of internship tasks covering MERN stack development (MongoDB, Express, React, Node.js) and an HTML, CSS & JavaScript practical assignment.

## Repository Structure

```text
.
├── portal task/
│   ├── day1-task1/   # Full MERN Project Init
│   ├── day1-task2/   # Express Server Architecture
│   ├── day2-task1/   # Schemas Design Mongoose
│   ├── day2-task2/   # React Dashboard Modular Views
│   ├── day3-task1/   # JWT Auth Middleware Guard
│   └── day3-task2/   # Context State & Hook Sync
└── Class Task/
    └── HTML-CSS-JS Practical/
        ├── q1-basic-webpage/
        ├── q2-portfolio/            # Also contains Q7-Q10 JavaScript tasks
        ├── q3-student-registration/
        ├── q4-css-selectors/
        ├── q5-navbar-hover/
        └── q6-responsive-cards/
```

## Portal Tasks

| Task | Focus | Highlights |
| ---- | ----- | ---------- |
| **Day 1 - Task 1** | Full MERN Project Init | Sibling `client/` (React + Vite) and `server/` (Express) projects, `concurrently` dev script, Vite proxy with `VITE_API_PROXY` env variable, README |
| **Day 1 - Task 2** | Express Server Architecture | Core routes, validation middleware, 404 and global error handlers, invalid JSON handling |
| **Day 2 - Task 1** | Schemas Design Mongoose | `User` and `Task` models with validation, virtuals (`initials`, `isDone`, `isOverdue`), clear input error messages |
| **Day 2 - Task 2** | React Dashboard Modular Views | State passed through functional components (`App` -> `TaskForm`, `TaskList`, `TaskItem`), Tailwind CSS, input validation, filters |
| **Day 3 - Task 1** | JWT Auth Middleware Guard | Register/login with bcrypt, JWT stored in an httpOnly cookie, protected Express routes, React `AuthContext`, automated server and client tests |
| **Day 3 - Task 2** | Context State & Hook Sync | `useTasks` hook using `useEffect` + Axios through the Vite proxy, loading/error/retry states, input validation, automated server and client tests |

### Screenshots

| Task | Screenshot |
| ---- | ---------- |
| Day 1 - Task 1 | <img src="portal%20task/day1-task1/screenshot.png" width="420" alt="Day 1 Task 1 screenshot" /> |
| Day 1 - Task 2 | <img src="portal%20task/day1-task2/screenshot.png" width="420" alt="Day 1 Task 2 screenshot" /> |
| Day 2 - Task 1 | <img src="portal%20task/day2-task1/screenshot.png" width="420" alt="Day 2 Task 1 screenshot" /> |
| Day 2 - Task 2 | <img src="portal%20task/day2-task2/screenshot.png" width="420" alt="Day 2 Task 2 screenshot" /> |
| Day 3 - Task 1 | <img src="portal%20task/day3-task1/screenshot.png" width="420" alt="Day 3 Task 1 screenshot" /> |
| Day 3 - Task 2 | <img src="portal%20task/day3-task2/screenshot.png" width="420" alt="Day 3 Task 2 screenshot" /> |

### Tech Stack

- **Backend:** Node.js, Express, MongoDB, Mongoose, JWT (`jsonwebtoken`), `bcryptjs`, `cookie-parser`, `dotenv`
- **Frontend:** React, Vite, Tailwind CSS, Axios
- **Testing:** Node test runner, Vitest, Testing Library, `mongodb-memory-server`

### Prerequisites

- Node.js 20+ and npm
- MongoDB running locally for `day2-task1` and `day3-task1` (or provide a `MONGODB_URI`)

### Run a Portal Task

Each task folder contains its own `README.md`. From the repository root:

```bash
# Full-stack tasks (Day 1 Task 1, Day 3 Task 1, Day 3 Task 2)
cd "portal task/day3-task1"
npm run install:all
npm run dev

# Single-project tasks (Day 1 Task 2, Day 2 Task 1, Day 2 Task 2)
cd "portal task/day2-task2"
npm install
npm run dev
```

Default URLs:

- Client: http://localhost:5173
- Server: http://localhost:5000

Copy `.env.example` to `.env` inside each project if an `.env` file is missing.

### Run Automated Tests

```bash
cd "portal task/day3-task1"
npm test

cd "portal task/day3-task2"
npm test
```

`day3-task1` server tests use `mongodb-memory-server`, so a local MongoDB is not required for testing (the first run downloads and caches a MongoDB binary).

## HTML, CSS & JavaScript Practical Assignment

Located in `Class Task/HTML-CSS-JS Practical/`. All 10 questions are implemented:

| Question | Topic | Location |
| -------- | ----- | -------- |
| Q1 | Heading, paragraph, image, footer | `q1-basic-webpage/index.html` |
| Q2 | Personal portfolio (name, photo, hobbies, education) | `q2-portfolio/index.html` |
| Q3 | Student registration form | `q3-student-registration/index.html` |
| Q4 | CSS selectors and text styling | `q4-css-selectors/index.html` |
| Q5 | Navigation bar with hover effects | `q5-navbar-hover/index.html` |
| Q6 | Responsive card layout (CSS Grid) | `q6-responsive-cards/index.html` |
| Q7 | Variables of different data types | `q2-portfolio` -> JS Tasks |
| Q8 | Calculator with basic arithmetic | `q2-portfolio` -> JS Tasks |
| Q9 | Grades and multiplication tables | `q2-portfolio` -> JS Tasks |
| Q10 | To-Do List (add, complete, delete) | `q2-portfolio` -> JS Tasks |

Questions 7-10 are built directly inside the portfolio page. All pages are self-contained with local SVG images and no external libraries.

### Run the Assignment

Open any `index.html` in a browser, or serve the folder:

```bash
cd "Class Task/HTML-CSS-JS Practical"
npx serve .
```

## Notes

- `.env` files and `node_modules/` are intentionally not committed; `.env.example` files are included.
- Each task was verified with automated tests and/or browser testing.
