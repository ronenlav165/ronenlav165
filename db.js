const Database = require('better-sqlite3');
const path = require('path');
const { MEDIA } = require('./media');

const db = new Database(path.join(__dirname, 'data.db'));

db.exec(`
  CREATE TABLE IF NOT EXISTS media_state (
    media_id TEXT PRIMARY KEY,
    enabled INTEGER NOT NULL DEFAULT 1,
    last_replaced TEXT,
    calendar_event_id TEXT
  );
  CREATE TABLE IF NOT EXISTS history (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    media_id TEXT NOT NULL,
    replaced_at TEXT NOT NULL
  );
  CREATE TABLE IF NOT EXISTS settings (
    key TEXT PRIMARY KEY,
    value TEXT
  );
`);

// אתחול שורות לכל המדיות (הכרחיות מופעלות, אופציונליות כבויות)
const insertState = db.prepare(
  'INSERT OR IGNORE INTO media_state (media_id, enabled, last_replaced) VALUES (?, ?, ?)'
);
const today = new Date().toISOString().slice(0, 10);
for (const m of MEDIA) {
  insertState.run(m.id, m.category === 'required' ? 1 : 0, today);
}

module.exports = db;
