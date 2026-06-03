# TodoApp — Full Stack Assignment

> **Stack:** Next.js 14 · TypeScript · Express.js · MySQL · Redux Toolkit · MUI · JWT

---

## Features

- ✅ JWT Authentication (Register / Login / Protected routes)
- ✅ SSR-based todo listing via Next.js server components
- ✅ Client-side CRUD (Create, Read, Update, Delete)
- ✅ State management with Redux Toolkit
- ✅ Responsive UI with MUI (Material UI)
- ✅ Filter by status, priority, search
- ✅ Todo priority levels (Low / Medium / High)
- ✅ Due date tracking
- ✅ Status toggle (Pending → In Progress → Completed)
- ✅ API validation and error handling

---

## Project Structure

```
todo-app/
├── backend/                    # Express.js API
│   ├── src/
│   │   ├── config/db.js        # MySQL connection + DB init
│   │   ├── controllers/
│   │   │   ├── authController.js
│   │   │   └── todoController.js
│   │   ├── middleware/auth.js   # JWT middleware
│   │   ├── routes/
│   │   │   ├── auth.js
│   │   │   └── todos.js
│   │   └── index.js            # Server entry
│   ├── .env.example
│   └── package.json
│
└── frontend/                   # Next.js 14 App
    ├── src/
    │   ├── app/
    │   │   ├── auth/login/     # Login page
    │   │   ├── auth/register/  # Register page
    │   │   ├── dashboard/      # SSR dashboard
    │   │   └── layout.tsx      # Root layout + Redux Provider
    │   ├── store/
    │   │   ├── slices/authSlice.ts
    │   │   ├── slices/todoSlice.ts
    │   │   └── index.ts
    │   ├── lib/api.ts           # Axios instance
    │   └── types/index.ts      # TypeScript types
    └── package.json
```

---

## Setup Instructions

### Prerequisites
- Node.js 18+
- MySQL 8.0+
- npm

---

### 1. Database Setup

```sql
CREATE DATABASE todo_db;
```

---

### 2. Backend Setup

```bash
cd backend
cp .env.example .env
```

Edit `.env`:
```
PORT=5000
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=todo_db
JWT_SECRET=your_secret_key_here
```

```bash
npm install
npm run dev
```

Backend runs on → **http://localhost:5000**
Tables are auto-created on first run ✅

---

### 3. Frontend Setup

```bash
cd frontend
cp .env.local.example .env.local
npm install
npm run dev
```

Frontend runs on → **http://localhost:3000**

---

## API Endpoints

### Auth
| Method | Endpoint | Description | Auth |
|---|---|---|---|
| POST | `/api/auth/register` | Register | ❌ |
| POST | `/api/auth/login` | Login | ❌ |
| GET | `/api/auth/me` | Get current user | ✅ |

### Todos
| Method | Endpoint | Description | Auth |
|---|---|---|---|
| GET | `/api/todos` | Get all todos | ✅ |
| GET | `/api/todos/:id` | Get todo by ID | ✅ |
| POST | `/api/todos` | Create todo | ✅ |
| PUT | `/api/todos/:id` | Update todo | ✅ |
| DELETE | `/api/todos/:id` | Delete todo | ✅ |

### Query params for GET /api/todos
- `?status=pending|in_progress|completed`
- `?priority=low|medium|high`
- `?search=keyword`

---

## Architecture Decisions

| Decision | Reason |
|---|---|
| Next.js App Router | SSR support for todo listing |
| Redux Toolkit | Clean state management, built-in async thunks |
| JWT in cookies | Secure, accessible to both SSR and client |
| MySQL + connection pool | Efficient connection management |
| MUI | Rapid, accessible UI components |
| express-validator | Clean input validation layer |

---

## Author
**Amreen Shaikh** — amreenshaikh31529@gmail.com
