const express = require('express');
const db = require('../db');
const { authRequired, requireRole } = require('../middleware/auth');

const router = express.Router();

// GET /api/tutors – public list of approved tutors (with filters)
router.get('/', (req, res) => {
  try {
    const { subject, level, mode, city } = req.query;

    let sql = `
      SELECT u.id, u.name, u.whatsapp, tp.status, tp.subjects, tp.level, tp.mode, tp.city, tp.bio, tp.qualification
      FROM users u
      JOIN tutor_profiles tp ON tp.user_id = u.id
      WHERE tp.status = 'approved'
    `;
    const params = [];

    if (level) { sql += ' AND tp.level = ?'; params.push(level); }
    if (mode) { sql += ' AND (tp.mode = ? OR tp.mode = \'Both\')'; params.push(mode); }
    if (city) { sql += ' AND (tp.city = ? OR tp.city = \'Online\')'; params.push(city); }

    const rows = db.prepare(sql).all(...params);

    let tutors = rows.map(r => ({
      id: r.id,
      name: r.name,
      subjects: JSON.parse(r.subjects || '[]'),
      level: r.level,
      mode: r.mode,
      city: r.city,
      bio: r.bio,
      qualification: r.qualification,
      // whatsapp intentionally omitted from list for privacy
    }));

    if (subject) {
      tutors = tutors.filter(t => t.subjects.includes(subject));
    }

    res.json({ tutors, count: tutors.length });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch tutors' });
  }
});

// GET /api/tutors/:id – public profile + availability
router.get('/:id', (req, res) => {
  try {
    const row = db.prepare(`
      SELECT u.id, u.name, u.whatsapp, tp.status, tp.subjects, tp.level, tp.mode, tp.city, tp.bio, tp.qualification
      FROM users u
      JOIN tutor_profiles tp ON tp.user_id = u.id
      WHERE u.id = ? AND tp.status = 'approved'
    `).get(req.params.id);

    if (!row) return res.status(404).json({ error: 'Tutor not found' });

    const availability = db.prepare(`
      SELECT id, day, time_slot, status FROM availability WHERE tutor_id = ? ORDER BY day, time_slot
    `).all(req.params.id);

    res.json({
      tutor: {
        id: row.id,
        name: row.name,
        subjects: JSON.parse(row.subjects || '[]'),
        level: row.level,
        mode: row.mode,
        city: row.city,
        bio: row.bio,
        qualification: row.qualification,
        // whatsapp returned only for generating wa.me link on frontend
        whatsapp: row.whatsapp,
        availability: availability.map(a => ({
          id: a.id,
          day: a.day,
          time: a.time_slot,
          status: a.status
        }))
      }
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch tutor' });
  }
});

// PUT /api/tutors/me – update own profile (tutor only)
router.put('/me', authRequired, requireRole('tutor'), (req, res) => {
  try {
    const { bio, subjects, level, mode, city, qualification } = req.body;
    const subjectsJson = JSON.stringify(
      Array.isArray(subjects) ? subjects : (subjects || '').split(',').map(s => s.trim()).filter(Boolean)
    );

    db.prepare(`
      UPDATE tutor_profiles
      SET bio = COALESCE(?, bio),
          subjects = COALESCE(?, subjects),
          level = COALESCE(?, level),
          mode = COALESCE(?, mode),
          city = COALESCE(?, city),
          qualification = COALESCE(?, qualification)
      WHERE user_id = ?
    `).run(bio, subjectsJson, level, mode, city, qualification, req.user.id);

    res.json({ message: 'Profile updated' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to update profile' });
  }
});

// GET /api/tutors/me/availability
router.get('/me/availability', authRequired, requireRole('tutor'), (req, res) => {
  const rows = db.prepare(`
    SELECT id, day, time_slot as time, status FROM availability WHERE tutor_id = ? ORDER BY day, time_slot
  `).all(req.user.id);
  res.json({ availability: rows });
});

// POST /api/tutors/me/availability – add slot
router.post('/me/availability', authRequired, requireRole('tutor'), (req, res) => {
  try {
    const { day, time } = req.body;
    if (!day || !time) return res.status(400).json({ error: 'Day and time required' });

    db.prepare(`
      INSERT INTO availability (tutor_id, day, time_slot, status) VALUES (?, ?, ?, 'available')
    `).run(req.user.id, day, time);

    res.status(201).json({ message: 'Slot added' });
  } catch (err) {
    if (err.message.includes('UNIQUE')) {
      return res.status(409).json({ error: 'This slot already exists' });
    }
    console.error(err);
    res.status(500).json({ error: 'Failed to add slot' });
  }
});

// DELETE /api/tutors/me/availability/:id
router.delete('/me/availability/:id', authRequired, requireRole('tutor'), (req, res) => {
  const result = db.prepare(`
    DELETE FROM availability WHERE id = ? AND tutor_id = ? AND status = 'available'
  `).run(req.params.id, req.user.id);
  if (result.changes === 0) return res.status(404).json({ error: 'Slot not found or not removable' });
  res.json({ message: 'Slot removed' });
});

module.exports = router;
