const express = require('express');
const db = require('../db');
const { authRequired, requireRole } = require('../middleware/auth');

const router = express.Router();

function genId() {
  return 'j' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
}

// GET /api/jobs – public approved jobs with filters
router.get('/', (req, res) => {
  try {
    const { subject, level, mode } = req.query;
    let sql = `
      SELECT j.*, u.name as student_name
      FROM jobs j
      JOIN users u ON u.id = j.student_id
      WHERE j.status = 'approved'
    `;
    const params = [];
    if (subject) { sql += ' AND j.subject = ?'; params.push(subject); }
    if (level) { sql += ' AND j.level = ?'; params.push(level); }
    if (mode) { sql += ' AND (j.mode = ? OR j.mode = \'Both\')'; params.push(mode); }
    sql += ' ORDER BY j.created_at DESC';

    const rows = db.prepare(sql).all(...params);
    // Hide raw whatsapp from list if desired; we still return it for wa.me generation
    res.json({ jobs: rows, count: rows.length });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch jobs' });
  }
});

// POST /api/jobs – student posts a job
router.post('/', authRequired, requireRole('student'), (req, res) => {
  try {
    const { subject, level, mode, city, schedule, description, whatsapp } = req.body;
    if (!subject || !level || !description || !whatsapp) {
      return res.status(400).json({ error: 'Subject, level, description and WhatsApp are required' });
    }

    const id = genId();
    db.prepare(`
      INSERT INTO jobs (id, student_id, subject, level, mode, city, schedule, description, whatsapp, status)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending')
    `).run(id, req.user.id, subject, level, mode || 'Online', city || null, schedule || null, description, whatsapp);

    res.status(201).json({ id, message: 'Job submitted for admin approval' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to create job' });
  }
});

// GET /api/jobs/mine – student's own jobs
router.get('/mine', authRequired, requireRole('student'), (req, res) => {
  const rows = db.prepare(`
    SELECT * FROM jobs WHERE student_id = ? ORDER BY created_at DESC
  `).all(req.user.id);
  res.json({ jobs: rows });
});

// PATCH /api/jobs/:id – student closes/fills own job
router.patch('/:id', authRequired, requireRole('student'), (req, res) => {
  const { status } = req.body;
  if (!['closed', 'filled'].includes(status)) {
    return res.status(400).json({ error: 'Status must be closed or filled' });
  }
  const result = db.prepare(`
    UPDATE jobs SET status = ? WHERE id = ? AND student_id = ?
  `).run(status, req.params.id, req.user.id);
  if (result.changes === 0) return res.status(404).json({ error: 'Job not found' });
  res.json({ message: `Job marked as ${status}` });
});

module.exports = router;
