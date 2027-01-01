# TutorLink — Full-Stack Online Tutoring Platform (MVP)

Premium, mobile-first tutoring marketplace built to the complete SRS v1.1. A ready-to-ship MVP with a conversion-focused public site, separate student/tutor/admin flows, WhatsApp-first contact, and a Node.js + SQLite backend.

---

## Preview

### Homepage
Hero with animated gradient headline, trust badge, stats counters (120+ tutors, 15+ subjects, 800+ sessions), three-step "How it works" section, featured verified tutors, popular subjects, and a gradient CTA banner.

![TutorLink homepage](screenshots/index.png)

### Find Tutors
Filterable directory by Subject, Level, Mode and City. Each tutor card shows verification, subject tags and direct WhatsApp + profile CTAs.

![Find tutors directory with filters](screenshots/tutors.png)

### Tutor Profile
Individual tutor page with bio, weekly availability calendar, quick info (rate, response time, students taught) and WhatsApp + booking request actions.

![Tutor profile with availability calendar](screenshots/tutor-profile.png)

### Job Board
Students post tutoring requirements. Tutors respond via WhatsApp after admin approval.

![Tutoring job board](screenshots/jobs.png)

### Post a Job
Structured requirement form with subject, level, mode, city, schedule and WhatsApp contact (never shown as plain text).

![Post a tutoring job form](screenshots/post-job.png)

### Dashboard
Role-aware dashboard — bookings, pending requests, job posts and messages at a glance.

![Student dashboard with bookings and jobs](screenshots/dashboard.png)

### Login & Register
Glass-morphism auth cards with a student/tutor role toggle on register. Tutor registration unlocks extra profile fields (subjects, WhatsApp, levels, mode, city, bio).

| Login | Register |
|---|---|
| ![Login page](screenshots/login.png) | ![Register page with role toggle](screenshots/register.png) |

---

## Design Direction

- **Palette:** Deep navy `#0B0F19` background, elevated surfaces `#121826` / `#161E2E`
- **Primary:** Indigo `#6366F1` → `#818CF8`
- **Accent:** Cyan `#22D3EE` (used sparingly for highlights)
- **Text:** `#F4F7FB` on dark, muted `#94A3B8`
- **Status:** Success `#34D399`, Warning `#FBBF24`, Danger `#F87171`
- **Typography:** Plus Jakarta Sans (display) + Inter (body)
- **Motion:** Floating orbs in hero, fade-up entrances, subtle card lift on hover, gradient shimmer on CTAs
- Rounded 16 px cards, pill buttons, glass-blur sticky header

---

## What's Included

| Layer | Technology | Status |
|-------|------------|--------|
| **Frontend** | HTML + CSS + Vanilla JS | Complete |
| **Backend** | Node.js + Express | Complete |
| **Database** | SQLite (better-sqlite3) | Complete |
| **Auth** | JWT + bcrypt | Complete |
| **Production schema** | MySQL / PostgreSQL compatible SQL | Included |

---

## Features (all SRS requirements)

### Public
- Conversion-focused homepage (hero, stats, how-it-works, featured tutors)
- Tutor listing with filters (subject, level, mode, city)
- Tutor profiles + availability calendar
- WhatsApp click-to-chat (number never shown as plain text)
- Job board with filters + WhatsApp contact

### Student
- Short registration and login
- Request booking slots
- Post tutoring requirements (jobs)
- Dashboard: bookings + own jobs

### Tutor
- Registration goes to Pending until admin approves
- Set weekly availability
- Accept / decline booking requests
- Edit profile
- Browse jobs and contact via WhatsApp

### Admin Panel (/admin)
- Separate secure login
- Dashboard stats
- Approve / reject tutors and jobs
- Manage subjects, users, bookings

---

## Quick Start (Full Stack)

### 1. Install backend dependencies

```bash
cd backend
npm install
```

### 2. Initialize the database (creates tables + demo data)

```bash
npm run init-db
```

### 3. Start the API server

```bash
npm start
```

Server runs at **http://localhost:3001**
It also serves the frontend, so open:

- Homepage → http://localhost:3001/index.html
- Admin    → http://localhost:3001/admin/login.html

### Alternative: Frontend-only (no backend)

Just open any HTML file in a browser. The site falls back to LocalStorage automatically if the API is unreachable.

---

## Demo Accounts

| Role    | Email                  | Password    |
|---------|------------------------|-------------|
| Student | ali@example.com        | student123  |
| Tutor   | ayesha@example.com     | tutor123    |
| Admin   | admin@tutorlink.pk     | admin123    |

---

## API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| POST | /api/auth/register | Student or tutor signup |
| POST | /api/auth/login | Login returns JWT |
| GET | /api/auth/me | Current user |
| GET | /api/tutors | List approved tutors (+ filters) |
| GET | /api/tutors/:id | Tutor profile + availability |
| PUT | /api/tutors/me | Update own tutor profile |
| POST | /api/tutors/me/availability | Add availability slot |
| GET | /api/jobs | List approved jobs |
| POST | /api/jobs | Post a job (student) |
| POST | /api/bookings | Request a booking slot |
| GET | /api/bookings/mine | Own bookings |
| PATCH | /api/bookings/:id | Accept / decline (tutor) |
| GET | /api/admin/stats | Dashboard counts |
| GET/PATCH/DELETE | /api/admin/tutors | Tutor moderation |
| GET/PATCH/DELETE | /api/admin/jobs | Job moderation |
| GET | /api/admin/bookings | All bookings |
| GET/POST/DELETE | /api/admin/subjects | Subject management |
| GET/DELETE | /api/admin/users | User management |
| GET | /api/subjects | Public subject list |
| GET | /api/health | Health check |

Protected routes require header:
`Authorization: Bearer <token>`

---

## Project Structure

```
tutoring-platform/
├── index.html, tutors.html, jobs.html, ...   # Frontend pages
├── css/styles.css
├── js/
│   ├── data.js      # LocalStorage fallback + seed data
│   ├── api.js       # API client (talks to backend)
│   └── app.js       # UI logic
├── admin/
│   ├── login.html
│   └── index.html
├── backend/
│   ├── package.json
│   ├── server.js
│   ├── middleware/auth.js
│   ├── routes/
│   │   ├── auth.js
│   │   ├── tutors.js
│   │   ├── jobs.js
│   │   ├── bookings.js
│   │   ├── admin.js
│   │   └── subjects.js
│   └── db/
│       ├── schema.sql      # SQLite + MySQL/Postgres compatible
│       ├── init.js         # Creates DB + seeds demo data
│       └── index.js
├── screenshots/            # Preview images used in this README
│   ├── index.png
│   ├── tutors.png
│   ├── tutor-profile.png
│   ├── jobs.png
│   ├── post-job.png
│   ├── dashboard.png
│   ├── login.png
│   └── register.png
├── README.md
└── WEBSITE_GENERATION_PROMPT.md
```

---

## Switching to MySQL / PostgreSQL

1. Use the schema in `backend/db/schema.sql`
2. Replace `better-sqlite3` with `mysql2` or `pg`
3. Update `backend/db/index.js` connection
4. Re-run seed logic against the new DB

---

## Tech Notes

- Passwords hashed with bcrypt
- JWT tokens expire in 7 days
- WhatsApp = pure `wa.me` links (zero cost)
- Frontend auto-detects API and falls back to LocalStorage
- Mobile-first, premium dark UI, smooth motion

Built for the TutorLink MVP. Ready for Phase 2 (payments, ratings, calendar sync).
