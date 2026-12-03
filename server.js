const express = require('express');
const path = require('path');
const cron = require('node-cron');
const db = require('./db');
const { MEDIA } = require('./media');
const calendarApi = require('./calendar');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

function addDays(dateStr, days) {
  const d = new Date(dateStr);
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}

function buildStatus() {
  const rows = db.prepare('SELECT * FROM media_state').all();
  const stateById = Object.fromEntries(rows.map((r) => [r.media_id, r]));
  const today = new Date();
  return MEDIA.map((m) => {
    const s = stateById[m.id];
    const dueDate = addDays(s.last_replaced, m.intervalDays);
    const daysLeft = Math.round((new Date(dueDate) - today) / 86400000);
    const pct = Math.max(0, Math.min(100, (daysLeft / m.intervalDays) * 100));
    let status = 'ok';
    if (daysLeft <= 0) status = 'overdue';
    else if (daysLeft <= Math.max(2, m.intervalDays * 0.15)) status = 'warning';
    return {
      ...m,
      enabled: !!s.enabled,
      lastReplaced: s.last_replaced,
      dueDate,
      daysLeft,
      pct,
      status,
      calendarEventId: s.calendar_event_id,
    };
  });
}

app.get('/api/status', (req, res) => {
  res.json({
    media: buildStatus(),
    googleAuthorized: calendarApi.isAuthorized(),
  });
});

app.post('/api/media/:id/replace', async (req, res) => {
  const { id } = req.params;
  const media = MEDIA.find((m) => m.id === id);
  if (!media) return res.status(404).json({ error: 'media not found' });

  // ולידציה: אסור Cirax + ספוג כחול באותו יום
  if (media.conflictsWith && media.conflictsWith.length) {
    const today = new Date().toISOString().slice(0, 10);
    const conflicts = db
      .prepare(
        `SELECT media_id FROM history WHERE media_id IN (${media.conflictsWith
          .map(() => '?')
          .join(',')}) AND replaced_at = ?`
      )
      .all(...media.conflictsWith, today);
    if (conflicts.length && !req.body.force) {
      return res.status(409).json({
        error: 'conflict',
        message: `אסור להחליף ${media.name} יחד עם: ${conflicts
          .map((c) => c.media_id)
          .join(', ')}. מומלץ לסירוגין.`,
      });
    }
  }

  const today = new Date().toISOString().slice(0, 10);
  db.prepare('UPDATE media_state SET last_replaced = ? WHERE media_id = ?').run(today, id);
  db.prepare('INSERT INTO history (media_id, replaced_at) VALUES (?, ?)').run(id, today);

  // עדכון יומן
  let calendarEventId = null;
  if (calendarApi.isAuthorized()) {
    try {
      const dueDate = addDays(today, media.intervalDays);
      const existing = db
        .prepare('SELECT calendar_event_id FROM media_state WHERE media_id = ?')
        .get(id);
      calendarEventId = await calendarApi.upsertEvent({
        eventId: existing?.calendar_event_id,
        summary: `🐠 החלפת מדיה בפילטר: ${media.name}`,
        description: media.description,
        dateISO: dueDate,
      });
      db.prepare('UPDATE media_state SET calendar_event_id = ? WHERE media_id = ?').run(
        calendarEventId,
        id
      );
    } catch (e) {
      console.error('Calendar sync failed:', e.message);
    }
  }

  res.json({ ok: true, calendarEventId });
});

app.post('/api/media/:id/toggle', (req, res) => {
  const { id } = req.params;
  const { enabled } = req.body;
  db.prepare('UPDATE media_state SET enabled = ? WHERE media_id = ?').run(enabled ? 1 : 0, id);
  res.json({ ok: true });
});

app.post('/api/media/:id/last-replaced', (req, res) => {
  const { id } = req.params;
  const { date } = req.body;
  db.prepare('UPDATE media_state SET last_replaced = ? WHERE media_id = ?').run(date, id);
  res.json({ ok: true });
});

// ===== Google OAuth =====
app.get('/api/google/auth-url', (req, res) => {
  const url = calendarApi.getAuthUrl();
  if (!url) return res.status(400).json({ error: 'credentials.json חסר' });
  res.json({ url });
});

app.get('/api/google/callback', async (req, res) => {
  try {
    await calendarApi.saveTokenFromCode(req.query.code);
    res.send('<h2>אושר! אפשר לסגור את הטאב ולחזור לאפליקציה.</h2>');
  } catch (e) {
    res.status(500).send('שגיאה: ' + e.message);
  }
});

app.post('/api/google/sync-all', async (req, res) => {
  if (!calendarApi.isAuthorized()) return res.status(400).json({ error: 'not authorized' });
  const status = buildStatus().filter((m) => m.enabled);
  for (const m of status) {
    try {
      const id = await calendarApi.upsertEvent({
        eventId: m.calendarEventId,
        summary: `🐠 החלפת מדיה בפילטר: ${m.name}`,
        description: m.description,
        dateISO: m.dueDate,
      });
      db.prepare('UPDATE media_state SET calendar_event_id = ? WHERE media_id = ?').run(id, m.id);
    } catch (e) {
      console.error(m.id, e.message);
    }
  }
  res.json({ ok: true });
});

// ===== Cron יומי - בדיקה והדפסה ללוג =====
cron.schedule('0 8 * * *', () => {
  const due = buildStatus().filter((m) => m.enabled && m.daysLeft <= 1);
  if (due.length) {
    console.log('[התראה] מדיות להחלפה היום/מחר:', due.map((d) => d.name).join(', '));
  }
});

app.listen(PORT, () => {
  console.log(`🐠 Aquarium Filter Tracker רץ על http://localhost:${PORT}`);
});
