# OneHub — All Your Tools in One Place

OneHub is a productivity platform with a single React frontend and an Express API. It is being developed as a modular monolith; its five productivity tools are built in-house and share the same application foundation.

## Current phase

The current application includes:

- Responsive authenticated OneHub workspace
- Vite + React frontend with React Router
- Tailwind CSS integration and a shared Axios API client
- Express backend with `GET /api/health`
- Mongoose connection configuration via environment variables
- Registration, login, logout, and protected routes using HTTP-only JWT cookies
- Expense Manager with transaction and monthly-budget CRUD, filters, dashboard totals, and reports
- Task Manager with task CRUD, completion tracking, filters, sorting, and dashboard statistics
- Notes Manager with searchable notes, categories, tags, pinning, favorites, archiving, and automatic saving
- Shopping Manager with shopping lists and items, purchase progress, list filters, and cost summaries
- Learning Manager with course and topic management, completion tracking, and learning statistics

Expense, task, note, shopping, and learning data is stored in MongoDB and scoped to the authenticated user. All module APIs require authentication.

## Project structure

```text
One_Hub/
├── backend/
│   ├── config/
│   │   └── db.js
│   ├── controllers/
│   │   ├── expenseController.js
│   │   ├── learningController.js
│   │   ├── noteController.js
│   │   ├── shoppingController.js
│   │   ├── taskController.js
│   │   └── healthController.js
│   ├── middleware/
│   │   └── notFound.js
│   ├── models/
│   │   ├── Budget.js
│   │   ├── Course.js
│   │   ├── Note.js
│   │   ├── ShoppingItem.js
│   │   ├── ShoppingList.js
│   │   ├── Task.js
│   │   ├── Topic.js
│   │   ├── Transaction.js
│   │   └── User.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── expenseRoutes.js
│   │   ├── learningRoutes.js
│   │   ├── noteRoutes.js
│   │   ├── shoppingRoutes.js
│   │   ├── taskRoutes.js
│   │   └── healthRoutes.js
│   ├── services/
│   │   ├── expenseService.js
│   │   ├── learningService.js
│   │   ├── noteService.js
│   │   ├── shoppingService.js
│   │   └── taskService.js
│   ├── .env.example
│   ├── package.json
│   └── server.js
├── frontend/
│   ├── src/
│   │   ├── lib/
│   │   │   └── api.js
│   │   ├── components/
│   │   │   ├── expenses/
│   │   │   ├── learning/
│   │   │   ├── notes/
│   │   │   ├── shopping/
│   │   │   └── tasks/
│   │   ├── pages/
│   │   │   ├── ExpenseManagerPage.jsx
│   │   │   ├── LearningCoursePage.jsx
│   │   │   ├── LearningCoursesPage.jsx
│   │   │   ├── LearningDashboardPage.jsx
│   │   │   ├── NotesManagerPage.jsx
│   │   │   ├── ShoppingManagerPage.jsx
│   │   │   ├── ShoppingListPage.jsx
│   │   │   ├── TaskManagerPage.jsx
│   │   │   └── LandingPage.jsx
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
├── .gitignore
└── README.md
```

## Requirements

- Node.js 20.19+ or 22.12+
- npm
- MongoDB locally, or a MongoDB connection URI

## Setup

Install the frontend and backend independently:

```powershell
cd frontend
npm install
cd ..\backend
npm install
```

Create `backend/.env` from the example and set the MongoDB URI:

```powershell
Copy-Item .env.example .env
```

For a local MongoDB instance, the example URI is `mongodb://127.0.0.1:27017/onehub`. Replace it with your own connection URI if needed. Do not commit `.env`.

## Start the application

In one terminal:

```powershell
cd backend
npm run dev
```

In a second terminal:

```powershell
cd frontend
npm run dev
```

Open the Vite URL shown in the frontend terminal (normally `http://localhost:5173`). The backend runs on port `5000` by default.

Production backend command: `npm start` from `backend/`. Create a production frontend bundle with `npm run build` from `frontend/`.

## Configuration

Backend environment variables (`backend/.env`):

| Variable | Purpose | Default |
| --- | --- | --- |
| `PORT` | Express API port | `5000` |
| `MONGO_URI` | MongoDB connection string (`MONGODB_URI` is also accepted) | No default; required for database connection |
| `FRONTEND_URL` | Allowed frontend origin for CORS | `http://localhost:5173` |
| `JWT_SECRET` | Secret used to sign and verify auth tokens | Required; never commit this value |
| `JWT_EXPIRES_IN` | JWT and auth-cookie lifetime, such as `1d` or `2h` | `1d` |

Optional frontend variable (`frontend/.env`): `VITE_API_URL` sets the API base URL (defaults to `http://localhost:5000/api`).

Generate a secret locally and put it in `backend/.env`; do not use the empty example value:

```powershell
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

The backend auth endpoints are:

| Method | Path | Purpose |
| --- | --- | --- |
| `POST` | `/api/auth/register` | Register and set the HTTP-only auth cookie |
| `POST` | `/api/auth/login` | Authenticate and set the HTTP-only auth cookie |
| `GET` | `/api/auth/me` | Return the authenticated user's safe profile |
| `POST` | `/api/auth/logout` | Invalidate the current token version and clear the cookie |

Auth cookies are HTTP-only and same-site lax; they are marked secure in production. For local HTTP development, `secure` is false. Browser clients must send credentials for cookie-based requests.

## Expense Manager APIs

All routes below are mounted at `/api/expenses` and require the authenticated HTTP-only cookie.

| Method | Path | Purpose |
| --- | --- | --- |
| `GET` | `/dashboard` | Lifetime totals, current-month summary, recent transactions, and current budgets |
| `POST`, `GET` | `/transactions` | Create or list transactions; listing supports type, category, title search, date range, and pagination |
| `GET`, `PUT`, `DELETE` | `/transactions/:id` | Read, update, or delete an owned transaction |
| `POST`, `GET` | `/budgets` | Create or list monthly category budgets (`month` and `year` query parameters filter the list) |
| `PUT`, `DELETE` | `/budgets/:id` | Update or delete an owned budget |
| `GET` | `/reports/monthly` | Monthly income and expense summaries (`year` query parameter) |
| `GET` | `/reports/categories` | Expense totals by category (`month` and `year` query parameters) |

The frontend Expense Manager is available at `/expenses` after login. Amounts are displayed with two decimal places using the browser's locale; no currency is configured yet.

## Task Manager APIs

All task routes are mounted at `/api/tasks` and require the authenticated HTTP-only cookie.

| Method | Path | Purpose |
| --- | --- | --- |
| `GET` | `/dashboard` | Counts by status, overdue and due-today tasks, and upcoming tasks |
| `POST`, `GET` | `/` | Create or list tasks; listing supports status, priority, category, search, overdue, sorting, and pagination |
| `GET`, `PUT`, `DELETE` | `/:id` | Read, update, or delete an owned task |

Task listing supports `sortBy=dueDate`, `sortBy=priority`, or `sortBy=createdAt`; `sortOrder` may be `asc` or `desc`. The Task Manager frontend is available at `/tasks` after login. Completing a task sets `completedAt`; reopening it clears that timestamp.

## Notes Manager APIs

All note routes are mounted at `/api/notes` and require the authenticated HTTP-only cookie.

| Method | Path | Purpose |
| --- | --- | --- |
| `POST`, `GET` | `/` | Create or list owned notes; listing supports search, category, tag, pinned/favorite/archive filters, sorting, and pagination |
| `GET`, `PUT`, `DELETE` | `/:id` | Read, update, or delete an owned note |
| `PATCH` | `/:id/pin` | Pin or unpin a note |
| `PATCH` | `/:id/favorite` | Add or remove a note favorite |
| `PATCH` | `/:id/archive` | Archive or restore a note |
| `GET` | `/metadata` | Return the authenticated user's distinct categories and tags |

Notes can be searched by title and content. `sortBy` accepts `createdAt` or `updatedAt`; `sortOrder` accepts `asc` or `desc`. Results place pinned notes first. The Notes Manager frontend is available at `/notes` after login. Edits are automatically saved after a short pause; unsaved drafts are kept in the current browser tab for recovery.

## Shopping Manager APIs

All Shopping routes are mounted at `/api/shopping` and require the authenticated HTTP-only cookie.

| Method | Path | Purpose |
| --- | --- | --- |
| `GET` | `/dashboard` | User-specific list, item, purchase, and cost statistics |
| `POST`, `GET` | `/lists` | Create or list owned shopping lists; listing supports name search and status filtering |
| `GET`, `PUT`, `DELETE` | `/lists/:id` | Read a list with its items, update it, or delete it with its items |
| `POST` | `/lists/:listId/items` | Add an item to an owned list |
| `PUT`, `DELETE` | `/items/:id` | Update or delete an owned item |
| `PATCH` | `/items/:id/purchase` | Mark an item purchased or pending using `{ "purchased": true }` |

The Shopping Manager pages are available at `/shopping` and `/shopping/lists/:id` after login. Costs are calculated from each item's quantity and unit price; progress is purchased items divided by total items, with empty lists reported as 0%.

## Learning Manager APIs

All learning routes are mounted at `/api/learning` and require the authenticated HTTP-only cookie. Course and topic ownership is derived from the authenticated user. Course status is automatically derived from its topics: courses with no completed topics are `NotStarted`, partially completed courses are `InProgress`, and courses with all topics completed are `Completed`. A course with no topics has 0% progress.

| Method | Path | Purpose |
| --- | --- | --- |
| `GET` | `/dashboard` | Course status counts, topic counts, overall progress, and the five most recently updated courses |
| `POST`, `GET` | `/courses` | Create or list owned courses; listing supports title search and category/status filters |
| `GET`, `PUT`, `DELETE` | `/courses/:id` | Read course details and ordered topics, update course information, or delete the course and its topics |
| `POST` | `/courses/:courseId/topics` | Add a topic to an owned course |
| `PUT`, `DELETE` | `/topics/:id` | Update or delete an owned topic |
| `PATCH` | `/topics/:id/status` | Mark a topic `Completed` or `Pending` |

Topic order is a non-negative integer; new topics are appended unless an order is specified. Completing or reopening topics updates course status and its completion timestamp. The Learning Manager pages are available at `/learning`, `/learning/courses`, and `/learning/courses/:id` after login.

## Health check

With the backend running, visit `http://localhost:5000/api/health`. Its JSON response reports the API status and the current Mongoose connection state. A running API does not mean MongoDB is connected; confirm the `database` field is `connected`.
