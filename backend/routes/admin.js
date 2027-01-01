const express = require('express');
const db = require('../db');
const { authRequired, requireRole } = require('../middleware/auth');

const router = express.Router();

// All admin routes require admin role
router.use(authRequired, requireRole('admin'));

// GET /api/admin/stats
router.get('/stats', (req, res) => {
  const students = db.prepare(`SELECT COUNT(*) as c FROM users WHERE role = 'student'`).get().c;
  const approvedTutors = db.prepare(`SELECT COUNT(*) as c FROM tutor_profiles WHERE status = 'approved'`).get().c;
  const pendingTutors = db.prepare(`SELECT COUNT(*) as c FROM tutor_profiles WHERE status = 'pending'`).get().c;
  const openJobs = db.prepare(`SELECT COUNT(*) as c FROM jobs WHERE status = 'approved'`).get().c;
  const pendingJobs = db.prepare(`SELECT COUNT(*) as c FROM jobs WHERE status = 'pending'`).get().c;
  const totalBookings = db.prepare(`SELECT COUNT(*) as c FROM bookings`).get().c;

  res.json({
    students,
    approvedTutors,
    pendingTutors,
    openJobs,
    pendingJobs,
    totalBookings
  });
});

// GET /api/admin/tutors?status=pending|approved|rejected
router.get('/tutors', (req, res) => {
  const { status } = req.query;
  let sql = `
    SELECT u.id, u.name, u.email, u.whatsapp, tp.status, tp.subjects, tp.level, tp.mode, tp.city, tp.bio, tp.qualification
    FROM users u
    JOIN tutor_profiles tp ON tp.user_id = u.id
  `;
  const params = [];
  if (status) { sql += ' WHERE tp.status = ?'; params.push(status); }
  sql += ' ORDER BY tp.created_at DESC';

  const rows = db.prepare(sql).all(...params).map(r => ({
    ...r,
    subjects: JSON.parse(r.subjects || '[]')
  }));
  res.json({ tutors: rows });
});

// PATCH /api/admin/tutors/:id – approve / reject
router.patch('/tutors/:id', (req, res) => {
  const { status } = req.body;
  if (!['approved', 'rejected'].includes(status)) {
    return res.status(400).json({ error: 'status must be approved or rejected' });
  }
  const result = db.prepare(`UPDATE tutor_profiles SET status = ? WHERE user_id = ?`).run(status, req.params.id);
  if (result.changes === 0) return res.status(404).json({ error: 'Tutor not found' });
  res.json({ message: `Tutor ${status}` });
});

// DELETE /api/admin/tutors/:id
router.delete('/tutors/:id', (req, res) => {
  db.prepare(`DELETE FROM users WHERE id = ? AND role = 'tutor'`).run(req.params.id);
  res.json({ message: 'Tutor deleted' });
});

// GET /api/admin/jobs
router.get('/jobs', (req, res) => {
  const { status } = req.query;
  let sql = `
    SELECT j.*, u.name as student_name
    FROM jobs j
    JOIN users u ON u.id = j.student_id
  `;
  const params = [];
  if (status) { sql += ' WHERE j.status = ?'; params.push(status); }
  sql += ' ORDER BY j.created_at DESC';
  res.json({ jobs: db.prepare(sql).all(...params) });
});

// PATCH /api/admin/jobs/:id
router.patch('/jobs/:id', (req, res) => {
  const { status } = req.body;
  if (!['approved', 'rejected'].includes(status)) {
    return res.status(400).json({ error: 'status must be approved or rejected' });
  }
  const result = db.prepare(`UPDATE jobs SET status = ? WHERE id = ?`).run(status, req.params.id);
  if (result.changes === 0) return res.status(404).json({ error: 'Job not found' });
  res.json({ message: `Job ${status}` });
});

// DELETE /api/admin/jobs/:id
router.delete('/jobs/:id', (req, res) => {
  db.prepare(`DELETE FROM jobs WHERE id = ?`).run(req.params.id);
  res.json({ message: 'Job deleted' });
});

// GET /api/admin/bookings
router.get('/bookings', (req, res) => {
  const rows = db.prepare(`
    SELECT b.*,
           st.name as student_name,
           tu.name as tutor_name
    FROM bookings b
    JOIN users st ON st.id = b.student_id
    JOIN users tu ON tu.id = b.tutor_id
    ORDER BY b.created_at DESC
  `).all();
  res.json({ bookings: rows });
});

// GET /api/admin/users
router.get('/users', (req, res) => {
  const rows = db.prepare(`
    SELECT id, name, email, role, whatsapp, created_at FROM users WHERE role != 'admin' ORDER BY created_at DESC
  `).all();
  res.json({ users: rows });
});

// DELETE /api/admin/users/:id
router.delete('/users/:id', (req, res) => {
  db.prepare(`DELETE FROM users WHERE id = ? AND role != 'admin'`).run(req.params.id);
  res.json({ message: 'User deleted' });
});

// Subjects
router.get('/subjects', (req, res) => {
  res.json({ subjects: db.prepare(`SELECT * FROM subjects ORDER BY name`).all() });
});

router.post('/subjects', (req, res) => {
  const { name } = req.body;
  if (!name) return res.status(400).json({ error: 'Name required' });
  try {
    db.prepare(`INSERT INTO subjects (name) VALUES (?)`).run(name.trim());
    res.status(201).json({ message: 'Subject added' });
  } catch {
    res.status(409).json({ error: 'Subject already exists' });
  }
});

router.delete('/subjects/:id', (req, res) => {
  db.prepare(`DELETE FROM subjects WHERE id = ?`).run(req.params.id);
  res.json({ message: 'Subject removed' });
});

module.exports = router;
