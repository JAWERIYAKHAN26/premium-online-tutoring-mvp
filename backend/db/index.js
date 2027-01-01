const Database = require('better-sqlite3');
const path = require('path');
const fs = require('fs');

const DB_PATH = path.join(__dirname, 'tutorlink.db');

// Auto-init if DB missing
if (!fs.existsSync(DB_PATH)) {
  console.log('Database not found – running init...');
  require('./init');
}

const db = new Database(DB_PATH);
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

module.exports = db;
