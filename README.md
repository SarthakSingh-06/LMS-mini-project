# Learning Management System (LMS) — SE Lab Mini Project

A full-stack **Learning Management System (LMS)** built with **Express.js (ESM + MVC)**, **Drizzle ORM + PostgreSQL**, **Zod validation (API + Environment Variables)**, **Standardized `API_Error` / `API_Response`**, **Stateless JWT Access & Refresh Tokens**, and **ReactJS (Vite + React Router v6 `createBrowserRouter` in `main.jsx` + Axios Interceptors + React Hook Form)**.

## Academic Performance
- Students can review their enrolled-course, assignment-submission, and quiz-attempt counts, their scores, and the questions answered incorrectly.
- Instructors can review their teaching-course and enrolled-student totals, course assignment counts, and individual students' performance in those courses.
- Administrators can review student performance and instructor course/assignment workloads.
- For existing databases, apply `backend/drizzle/0001_add_quiz_wrong_questions.sql` to add storage for quiz question-level results without re-syncing unrelated schema.

## Tech Stack & Architecture
- **Backend:** Node.js (ES Modules), Express.js (**MVC Architecture**), Drizzle ORM (`drizzle-orm/node-postgres`), PostgreSQL (`pg`), Zod, JWT (`30m` access / `24h` refresh), `bcryptjs`, `cors`, `multer`
- **Frontend:** ReactJS (Vite), `axios` (automatic token-refresh response interceptor), `react-router-dom` (routes configured in `src/main.jsx`), `react-hook-form` (**Component-Based Architecture**)
- **Testing:** Built-in Node.js test runner (`node --test`)

## Default Demo Credentials (after seeding)
All pre-seeded accounts use password **`Pass@123`**:
| Role | Username | Password | Name | ID |
| :--- | :--- | :--- | :--- | :--- |
| **Administrator** | `admin1` | `Pass@123` | Riya Sharma | `A01` |
| **Instructor** | `instructor1` | `Pass@123` | Amit Verma | `I201` |
| **Student** | `student1` | `Pass@123` | Rahul Sharma | `S101` |

## Quick Start

### 1. Setup PostgreSQL & Backend (Port 8000)
```bash
cd backend
cp .env.example .env
# Update DATABASE_URL in .env to point to your PostgreSQL database
npm install
npm run db:push      # Push Drizzle schema to PostgreSQL
npm run db:seed      # Seed initial Object Diagram records
npm run dev          # Starts server on http://localhost:8000
```

### 2. Start the Frontend (Port 5173)
Open a second terminal:
```bash
cd frontend
cp .env.example .env # Optional; defaults to http://localhost:8000/api
npm install
npm run dev
```

Open **http://localhost:5173** in your browser.

### 3. Run Unit & Boundary Tests
```bash
cd backend
npm test
```
