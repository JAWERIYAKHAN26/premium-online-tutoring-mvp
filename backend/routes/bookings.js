const express = require('express');
const db = require('../db');
const { authRequired, requireRole } = require('../middleware/auth');

const router = express.Router();

function genId() {
  return 'b' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
}

// POST /api/bookings – student requests a slot
router.post('/', authRequired, requireRole('student'), (req, res) => {
  try {
    const { tutorId, availabilityId } = req.body;
    if (!tutorId || !availabilityId) {
      return res.status(400).json({ error: 'tutorId and availabilityId required' });
    }

    const slot = db.prepare(`
      SELECT * FROM availability WHERE id = ? AND tutor_id = ? AND status = 'available'
    `).get(availabilityId, tutorId);

    if (!slot) {
      return res.status(409).json({ error: 'Slot is no longer available' });
    }

    // Mark slot as requested
    db.prepare(`UPDATE availability SET status = 'requested' WHERE id = ?`).run(availabilityId);

    const id = genId();
    db.prepare(`
      INSERT INTO bookings (id, tutor_id, student_id, day, time_slot, status)
      VALUES (?, ?, ?, ?, ?, 'requested')
    `).run(id, tutorId, req.user.id, slot.day, slot.time_slot);

    res.status(201).json({ id, message: 'Booking request sent' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to create booking' });
  }
});

// GET /api/bookings/mine – own bookings (student or tutor)
router.get('/mine', authRequired, (req, res) => {
  try {
    let rows;
    if (req.user.role === 'student') {
      rows = db.prepare(`
        SELECT b.*, u.name as tutor_name
        FROM bookings b
        JOIN users u ON u.id = b.tutor_id
        WHERE b.student_id = ?
        ORDER BY b.created_at DESC
      `).all(req.user.id);
    } else if (req.user.role === 'tutor') {
      rows = db.prepare(`
        SELECT b.*, u.name as student_name
        FROM bookings b
        JOIN users u ON u.id = b.student_id
        WHERE b.tutor_id = ?
        ORDER BY b.created_at DESC
      `).all(req.user.id);
    } else {
      return res.status(403).json({ error: 'Not allowed' });
    }
    res.json({ bookings: rows });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch bookings' });
  }
});

// PATCH /api/bookings/:id – tutor accepts or declines
router.patch('/:id', authRequired, requireRole('tutor'), (req, res) => {
  try {
    const { action } = req.body; // 'accept' | 'decline'
    if (!['accept', 'decline'].includes(action)) {
      return res.status(400).json({ error: 'action must be accept or decline' });
    }

    const booking = db.prepare(`
      SELECT * FROM bookings WHERE id = ? AND tutor_id = ? AND status = 'requested'
    `).get(req.params.id, req.user.id);

    if (!booking) {
      return res.status(404).json({ error: 'Booking not found or already handled' });
    }

    if (action === 'accept') {
      db.prepare(`UPDATE bookings SET status = 'booked' WHERE id = ?`).run(booking.id);
      db.prepare(`
        UPDATE availability SET status = 'booked'
        WHERE tutor_id = ? AND day = ? AND time_slot = ?
      `).run(booking.tutor_id, booking.day, booking.time_slot);
      res.json({ message: 'Booking accepted' });
    } else {
      db.prepare(`UPDATE bookings SET status = 'declined' WHERE id = ?`).run(booking.id);
      db.prepare(`
        UPDATE availability SET status = 'available'
        WHERE tutor_id = ? AND day = ? AND time_slot = ?
      `).run(booking.tutor_id, booking.day, booking.time_slot);
      res.json({ message: 'Booking declined' });
    }
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to update booking' });
  }
});

module.exports = router;
