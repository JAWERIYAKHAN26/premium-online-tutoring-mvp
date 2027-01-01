const express = require('express');
const db = require('../db');

const router = express.Router();

// GET /api/subjects – public list
router.get('/', (req, res) => {
  const rows = db.prepare(`SELECT id, name FROM subjects ORDER BY name`).all();
  res.json({ subjects: rows.map(r => r.name) });
});

module.exports = router;
