# Skynet EPR – AIRMAN Academy

A mini Electronic Progress & Performance Record (EPR) web application for Flight Training Organisations. Built as part of the AIRMAN Academy (Skynet) technical assessment.

## Tech Stack

| Layer      | Technology                              |
| ---------- | --------------------------------------- |
| Backend    | Node.js · TypeScript · Express          |
| Database   | PostgreSQL · Drizzle ORM                |
| Frontend   | React · TypeScript · Vite · Tailwind CSS |

---

## Features

### Level 1 – Core EPR App
- **People Directory** – Browse students and instructors with search & role filtering
- **EPR Records** – View, create, and edit Electronic Progress & Performance Records
- **Star Ratings** – Overall, Technical Skills, and Non-Technical Skills (CRM) on a 1–5 scale
- **Status Workflow** – Draft → Submitted → Archived
- **Enrollment tracking** – Students linked to courses with enrollment status

### Level 2 – Advanced Features
- **Performance Snapshot** – Average ratings, EPR count, and last-3-period trend display
- **Summary API** – `GET /api/epr/summary/:personId` with computed analytics

---

## Prerequisites

- **Node.js** ≥ 18
- **PostgreSQL** ≥ 14 running locally (or a remote instance)

---

## Getting Started

### 1. Clone the repo

```bash
git clone <repo-url>
cd skynet-epr
```

### 2. Set up the database

Create a PostgreSQL database:

```sql
CREATE DATABASE skynet_epr;
```

### 3. Configure environment

```bash
cd backend
cp .env.example .env
```

Edit `.env` with your database credentials:

```
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/skynet_epr
PORT=3000
```

### 4. Install dependencies

```bash
# Backend
cd backend
npm install

# Frontend
cd ../frontend
npm install
```

### 5. Run migrations

```bash
cd backend
npm run db:generate   # Generate migration SQL from Drizzle schema
npm run db:migrate    # Apply migrations to PostgreSQL
```

### 6. Seed the database

```bash
npm run db:seed
```

This populates the database with:
- 1 admin user
- 3 instructors
- 8 students
- 2 courses (CPL Integrated, PPL)
- Enrollments linking students to courses
- EPR records for several students and instructors

### 7. Start the app

```bash
# Terminal 1 – Backend
cd backend
npm run dev

# Terminal 2 – Frontend
cd frontend
npm run dev
```

- Backend: http://localhost:3000
- Frontend: http://localhost:5173 (proxied API calls to backend)

---

## API Reference

### People

| Method | Endpoint        | Description                    |
| ------ | --------------- | ------------------------------ |
| GET    | `/api/people`   | List people (students/instructors) |

Query params: `role` (student/instructor), `search` (name/email substring)

### EPR Records

| Method | Endpoint                    | Description                        |
| ------ | --------------------------- | ---------------------------------- |
| GET    | `/api/epr?personId=<id>`    | List EPRs for a person             |
| GET    | `/api/epr/:id`              | Get single EPR detail              |
| POST   | `/api/epr`                  | Create new EPR                     |
| PATCH  | `/api/epr/:id`              | Update EPR (ratings, remarks, status) |
| GET    | `/api/epr/summary/:personId`| Performance summary (Level 2)      |

---

## Project Structure

```
skynet-epr/
├── backend/
│   ├── src/
│   │   ├── index.ts            # Express server entry
│   │   ├── db/
│   │   │   ├── schema.ts       # Drizzle schema (users, courses, enrollments, epr_records)
│   │   │   ├── index.ts        # DB connection
│   │   │   ├── migrate.ts      # Migration runner
│   │   │   └── seed.ts         # Seed data
│   │   └── routes/
│   │       ├── people.ts       # GET /api/people
│   │       └── epr.ts          # CRUD /api/epr + summary
│   ├── drizzle/                # Generated migration SQL
│   ├── drizzle.config.ts
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── main.tsx            # React entry
│   │   ├── App.tsx             # Main layout
│   │   ├── api.ts              # API client
│   │   ├── types.ts            # TypeScript interfaces
│   │   └── components/
│   │       ├── PeopleDirectory.tsx      # Left pane – search & list
│   │       ├── PersonDetails.tsx        # Right pane – person info + EPR list
│   │       ├── PerformanceSnapshot.tsx  # Level 2 – analytics card
│   │       └── EprModal.tsx             # View / edit / create EPR
│   ├── index.html
│   ├── vite.config.ts
│   └── package.json
└── README.md
```

---

## Data Model

```
┌──────────┐     ┌───────────────┐     ┌──────────┐
│  users   │────<│  enrollments  │>────│  courses  │
│          │     │               │     │          │
│ id (PK)  │     │ student_id FK │     │ id (PK)  │
│ name     │     │ course_id  FK │     │ name     │
│ email    │     │ start_date    │     │ license  │
│ role     │     │ status        │     │ hours    │
└──────────┘     └───────────────┘     └──────────┘
      │
      │  person_id / evaluator_id
      ▼
┌─────────────────┐
│   epr_records   │
│                 │
│ id (PK)         │
│ person_id    FK │
│ evaluator_id FK │
│ role_type       │
│ period_start    │
│ period_end      │
│ overall_rating  │
│ technical_rating│
│ non_tech_rating │
│ remarks         │
│ status          │
└─────────────────┘
```

---

## How I Used AI in This Project

- **GitHub Copilot** – Used for scaffolding boilerplate code (Express routes, Drizzle schema definitions, React components), generating TypeScript types, and drafting SQL seed data.
- AI helped with: initial project structure, Tailwind utility class suggestions, Drizzle ORM API patterns.
- All code was reviewed, understood, and refined manually to ensure correctness and match the assessment requirements.
