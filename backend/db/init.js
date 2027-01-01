/**
 * Initialize SQLite database + seed demo data
 * Run: node db/init.js
 */
const Database = require('better-sqlite3');
const bcrypt = require('bcryptjs');
const path = require('path');
const fs = require('fs');

const DB_PATH = path.join(__dirname, 'tutorlink.db');

// Remove existing DB for clean seed
if (fs.existsSync(DB_PATH)) {
  fs.unlinkSync(DB_PATH);
  console.log('Removed existing database.');
}

const db = new Database(DB_PATH);
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

// Run schema
const schema = fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf8');
db.exec(schema);
console.log('Schema created.');

const hash = (pw) => bcrypt.hashSync(pw, 10);

// ---------- Seed Subjects ----------
const subjects = [
  'Mathematics', 'Physics', 'Chemistry', 'Biology',
  'English', 'Urdu', 'Computer Science', 'Accounting',
  'Economics', 'Business Studies', 'Islamiat', 'Pakistan Studies',
  'Further Maths', 'Psychology', 'Statistics'
];
const insertSubject = db.prepare('INSERT INTO subjects (name) VALUES (?)');
subjects.forEach(s => insertSubject.run(s));
console.log(`Seeded ${subjects.length} subjects.`);

// ---------- Seed Users ----------
const insertUser = db.prepare(`
  INSERT INTO users (id, name, email, password_hash, role, whatsapp)
  VALUES (?, ?, ?, ?, ?, ?)
`);

const users = [
  { id: 'admin1', name: 'Platform Admin', email: 'admin@tutorlink.pk', password: 'admin123', role: 'admin', whatsapp: null },
  { id: 's1', name: 'Ali Student', email: 'ali@example.com', password: 'student123', role: 'student', whatsapp: '923006666666' },
  { id: 's2', name: 'Zara Parent', email: 'zara@example.com', password: 'student123', role: 'student', whatsapp: '923007777777' },
  { id: 't1', name: 'Ayesha Khan', email: 'ayesha@example.com', password: 'tutor123', role: 'tutor', whatsapp: '923001111111' },
  { id: 't2', name: 'Bilal Ahmed', email: 'bilal@example.com', password: 'tutor123', role: 'tutor', whatsapp: '923002222222' },
  { id: 't3', name: 'Fatima Raza', email: 'fatima@example.com', password: 'tutor123', role: 'tutor', whatsapp: '923003333333' },
  { id: 't4', name: 'Hassan Ali', email: 'hassan@example.com', password: 'tutor123', role: 'tutor', whatsapp: '923004444444' },
  { id: 't5', name: 'Sana Malik', email: 'sana@example.com', password: 'tutor123', role: 'tutor', whatsapp: '923005555555' },
];

users.forEach(u => insertUser.run(u.id, u.name, u.email, hash(u.password), u.role, u.whatsapp));
console.log(`Seeded ${users.length} users.`);

// ---------- Seed Tutor Profiles ----------
const insertProfile = db.prepare(`
  INSERT INTO tutor_profiles (user_id, status, subjects, level, mode, city, bio, qualification)
  VALUES (?, ?, ?, ?, ?, ?, ?, ?)
`);

const profiles = [
  {
    user_id: 't1', status: 'approved',
    subjects: JSON.stringify(['Mathematics', 'Further Maths']),
    level: 'A Level', mode: 'Both', city: 'Lahore',
    bio: '5+ years teaching A-Level Mathematics. Cambridge trained. Focus on conceptual clarity and past-paper mastery.',
    qualification: 'MSc Mathematics, LUMS'
  },
  {
    user_id: 't2', status: 'approved',
    subjects: JSON.stringify(['Physics', 'Chemistry']),
    level: 'O Level', mode: 'Online', city: 'Online',
    bio: 'O/A Level Physics specialist. Helped 80+ students achieve A/A*. Interactive online sessions with whiteboard.',
    qualification: 'BSc Physics, NUST'
  },
  {
    user_id: 't3', status: 'approved',
    subjects: JSON.stringify(['English', 'Urdu']),
    level: 'School', mode: 'In-person', city: 'Karachi',
    bio: 'Passionate English & Urdu teacher for grades 6-10. Focus on reading, writing and exam techniques.',
    qualification: 'MA English Literature'
  },
  {
    user_id: 't4', status: 'approved',
    subjects: JSON.stringify(['Computer Science', 'Mathematics']),
    level: 'College', mode: 'Both', city: 'Islamabad',
    bio: 'Software engineer turned tutor. Python, web development, discrete math and algorithms for intermediate & university.',
    qualification: 'BS Computer Science, FAST'
  },
  {
    user_id: 't5', status: 'pending',
    subjects: JSON.stringify(['Biology', 'Chemistry']),
    level: 'A Level', mode: 'Online', city: 'Online',
    bio: 'A-Level Biology & Chemistry. Strong focus on diagrams, practicals and application questions.',
    qualification: 'MBBS, Aga Khan University'
  },
];

profiles.forEach(p => insertProfile.run(p.user_id, p.status, p.subjects, p.level, p.mode, p.city, p.bio, p.qualification));
console.log(`Seeded ${profiles.length} tutor profiles.`);

// ---------- Seed Availability ----------
const insertAvail = db.prepare(`
  INSERT INTO availability (tutor_id, day, time_slot, status) VALUES (?, ?, ?, ?)
`);

const availability = [
  ['t1', 'Mon', '16:00-17:00', 'available'],
  ['t1', 'Mon', '17:00-18:00', 'available'],
  ['t1', 'Wed', '16:00-17:00', 'available'],
  ['t1', 'Fri', '15:00-16:00', 'available'],
  ['t1', 'Sat', '10:00-11:00', 'available'],
  ['t1', 'Sat', '11:00-12:00', 'booked'],
  ['t2', 'Tue', '18:00-19:00', 'available'],
  ['t2', 'Thu', '18:00-19:00', 'available'],
  ['t2', 'Sat', '14:00-15:00', 'available'],
  ['t2', 'Sun', '11:00-12:00', 'available'],
  ['t3', 'Mon', '15:00-16:00', 'available'],
  ['t3', 'Wed', '15:00-16:00', 'available'],
  ['t3', 'Fri', '16:00-17:00', 'available'],
  ['t4', 'Tue', '19:00-20:00', 'available'],
  ['t4', 'Thu', '19:00-20:00', 'available'],
  ['t4', 'Sun', '16:00-17:00', 'available'],
];

availability.forEach(a => insertAvail.run(...a));
console.log(`Seeded ${availability.length} availability slots.`);

// ---------- Seed Jobs ----------
const insertJob = db.prepare(`
  INSERT INTO jobs (id, student_id, subject, level, mode, city, schedule, description, whatsapp, status)
  VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
`);

const jobs = [
  {
    id: 'j1', student_id: 's1', subject: 'Mathematics', level: 'O Level', mode: 'Online',
    city: 'Lahore', schedule: 'Weekday evenings',
    description: 'Need help with Algebra and Trigonometry for upcoming mocks. Looking for patient tutor who can explain concepts clearly.',
    whatsapp: '923006666666', status: 'approved'
  },
  {
    id: 'j2', student_id: 's2', subject: 'Physics', level: 'A Level', mode: 'Both',
    city: 'Karachi', schedule: 'Weekends preferred',
    description: 'Daughter needs intensive Physics revision for May/June series. Past paper focus required.',
    whatsapp: '923007777777', status: 'approved'
  },
  {
    id: 'j3', student_id: 's1', subject: 'English', level: 'School', mode: 'In-person',
    city: 'Islamabad', schedule: 'After school',
    description: 'Grade 8 English – reading comprehension and essay writing practice.',
    whatsapp: '923006666666', status: 'pending'
  },
];

jobs.forEach(j => insertJob.run(j.id, j.student_id, j.subject, j.level, j.mode, j.city, j.schedule, j.description, j.whatsapp, j.status));
console.log(`Seeded ${jobs.length} jobs.`);

// ---------- Seed one booking ----------
db.prepare(`
  INSERT INTO bookings (id, tutor_id, student_id, day, time_slot, status)
  VALUES ('b1', 't1', 's1', 'Sat', '11:00-12:00', 'booked')
`).run();
console.log('Seeded 1 booking.');

db.close();
console.log('\n✅ Database ready at backend/db/tutorlink.db');
console.log('Demo accounts:');
console.log('  Student: ali@example.com / student123');
console.log('  Tutor:   ayesha@example.com / tutor123');
console.log('  Admin:   admin@tutorlink.pk / admin123');
