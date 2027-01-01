/**
 * TutorLink MVP – API Server
 * Node.js + Express + SQLite
 *
 * Start:  npm start
 * Init:   npm run init-db
 */
const express = require('express');
const cors = require('cors');
const path = require('path');

const authRoutes = require('./routes/auth');
const tutorsRoutes = require('./routes/tutors');
const jobsRoutes = require('./routes/jobs');
const bookingsRoutes = require('./routes/bookings');
const adminRoutes = require('./routes/admin');
const subjectsRoutes = require('./routes/subjects');

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors({ origin: true, credentials: true }));
app.use(express.json());

// API routes
app.use('/api/auth', authRoutes);
app.use('/api/tutors', tutorsRoutes);
app.use('/api/jobs', jobsRoutes);
app.use('/api/bookings', bookingsRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/subjects', subjectsRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', service: 'TutorLink API', version: '1.0.0' });
});

// Serve frontend static files (optional – so one server can host everything)
const frontendPath = path.join(__dirname, '..');
app.use(express.static(frontendPath));

// SPA-style fallback for frontend pages
app.get('*', (req, res, next) => {
  if (req.path.startsWith('/api')) return next();
  // Let static middleware handle real files; this is just a safety net
  res.status(404).json({ error: 'Not found' });
});

app.listen(PORT, () => {
  console.log(`\n🚀 TutorLink API running on http://localhost:${PORT}`);
  console.log(`   Frontend:  http://localhost:${PORT}/index.html`);
  console.log(`   API:       http://localhost:${PORT}/api/health`);
  console.log(`   Admin:     http://localhost:${PORT}/admin/login.html\n`);
});
