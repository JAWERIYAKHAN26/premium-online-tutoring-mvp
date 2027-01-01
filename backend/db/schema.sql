-- TutorLink MVP Database Schema
-- Works with SQLite (default) and MySQL/PostgreSQL (minor syntax differences noted)

-- Users (students, tutors, admins)
CREATE TABLE IF NOT EXISTS users (
  id            TEXT PRIMARY KEY,
  name          TEXT NOT NULL,
  email         TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  role          TEXT NOT NULL CHECK(role IN ('student', 'tutor', 'admin')),
  whatsapp      TEXT,
  created_at    TEXT DEFAULT (datetime('now'))
);

-- Tutor profiles (1:1 with users where role = tutor)
CREATE TABLE IF NOT EXISTS tutor_profiles (
  user_id       TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  status        TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending', 'approved', 'rejected')),
  subjects      TEXT NOT NULL DEFAULT '[]',          -- JSON array
  level         TEXT,
  mode          TEXT DEFAULT 'Online',
  city          TEXT,
  bio           TEXT,
  qualification TEXT,
  created_at    TEXT DEFAULT (datetime('now'))
);

-- Weekly availability slots
CREATE TABLE IF NOT EXISTS availability (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  tutor_id      TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  day           TEXT NOT NULL,                       -- Mon, Tue, ...
  time_slot     TEXT NOT NULL,                       -- e.g. 16:00-17:00
  status        TEXT NOT NULL DEFAULT 'available' CHECK(status IN ('available', 'requested', 'booked')),
  UNIQUE(tutor_id, day, time_slot)
);

-- Bookings
CREATE TABLE IF NOT EXISTS bookings (
  id            TEXT PRIMARY KEY,
  tutor_id      TEXT NOT NULL REFERENCES users(id),
  student_id    TEXT NOT NULL REFERENCES users(id),
  day           TEXT NOT NULL,
  time_slot     TEXT NOT NULL,
  status        TEXT NOT NULL DEFAULT 'requested' CHECK(status IN ('requested', 'booked', 'declined')),
  created_at    TEXT DEFAULT (datetime('now'))
);

-- Job postings
CREATE TABLE IF NOT EXISTS jobs (
  id            TEXT PRIMARY KEY,
  student_id    TEXT NOT NULL REFERENCES users(id),
  subject       TEXT NOT NULL,
  level         TEXT NOT NULL,
  mode          TEXT DEFAULT 'Online',
  city          TEXT,
  schedule      TEXT,
  description   TEXT NOT NULL,
  whatsapp      TEXT NOT NULL,
  status        TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending', 'approved', 'rejected', 'filled', 'closed')),
  created_at    TEXT DEFAULT (datetime('now'))
);

-- Subjects taxonomy
CREATE TABLE IF NOT EXISTS subjects (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  name          TEXT NOT NULL UNIQUE
);

-- Optional activity log (FR: which student clicked Contact)
CREATE TABLE IF NOT EXISTS activity_log (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id       TEXT,
  action        TEXT NOT NULL,                       -- contact_tutor, contact_job
  target_id     TEXT,
  created_at    TEXT DEFAULT (datetime('now'))
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_tutors_status ON tutor_profiles(status);
CREATE INDEX IF NOT EXISTS idx_jobs_status ON jobs(status);
CREATE INDEX IF NOT EXISTS idx_bookings_tutor ON bookings(tutor_id);
CREATE INDEX IF NOT EXISTS idx_bookings_student ON bookings(student_id);
CREATE INDEX IF NOT EXISTS idx_availability_tutor ON availability(tutor_id);
