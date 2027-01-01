const express = require('express');
const bcrypt = require('bcryptjs');
const db = require('../db');
const { signToken, authRequired } = require('../middleware/auth');

const router = express.Router();

function genId(prefix) {
  return prefix + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}

// POST /api/auth/register
router.post('/register', (req, res) => {
  try {
    const { name, email, password, role = 'student', subjects, whatsapp, level, mode, city, bio } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ error: 'Name, email and password are required' });
    }
    if (password.length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters' });
    }
    if (!['student', 'tutor'].includes(role)) {
      return res.status(400).json({ error: 'Role must be student or tutor' });
    }

    const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(email);
    if (existing) {
      return res.status(409).json({ error: 'Account already exists with this email' });
    }

    const id = genId(role === 'tutor' ? 't' : 's');
    const password_hash = bcrypt.hashSync(password, 10);

    db.prepare(`
      INSERT INTO users (id, name, email, password_hash, role, whatsapp)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(id, name, email, password_hash, role, whatsapp || null);

    if (role === 'tutor') {
      const subjectsArr = Array.isArray(subjects)
        ? subjects
        : (subjects || '').split(',').map(s => s.trim()).filter(Boolean);

      db.prepare(`
        INSERT INTO tutor_profiles (user_id, status, subjects, level, mode, city, bio, qualification)
        VALUES (?, 'pending', ?, ?, ?, ?, ?, '')
      `).run(
        id,
        JSON.stringify(subjectsArr),
        level || 'School',
        mode || 'Online',
        city || 'Online',
        bio || 'New tutor on TutorLink.'
      );
    }

    const user = { id, name, email, role };
    const token = signToken(user);
    res.status(201).json({ user, token, message: role === 'tutor' ? 'Tutor account submitted for approval' : 'Account created' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Registration failed' });
  }
});

// POST /api/auth/login
router.post('/login', (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password required' });
    }

    const row = db.prepare('SELECT * FROM users WHERE email = ?').get(email);
    if (!row || !bcrypt.compareSync(password, row.password_hash)) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    const user = { id: row.id, name: row.name, email: row.email, role: row.role };
    const token = signToken(user);
    res.json({ user, token });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Login failed' });
  }
});

// GET /api/auth/me
router.get('/me', authRequired, (req, res) => {
  const row = db.prepare('SELECT id, name, email, role, whatsapp FROM users WHERE id = ?').get(req.user.id);
  if (!row) return res.status(404).json({ error: 'User not found' });
  res.json({ user: row });
});

module.exports = router;
