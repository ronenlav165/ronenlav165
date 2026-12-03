// אינטגרציה עם Google Calendar
// דורש credentials.json (OAuth Desktop) ב-root. token.json נוצר אחרי אישור ראשוני.

const fs = require('fs');
const path = require('path');
const { google } = require('googleapis');

const CREDENTIALS_PATH = path.join(__dirname, 'credentials.json');
const TOKEN_PATH = path.join(__dirname, 'token.json');
const SCOPES = ['https://www.googleapis.com/auth/calendar.events'];

function loadOAuthClient() {
  if (!fs.existsSync(CREDENTIALS_PATH)) return null;
  const creds = JSON.parse(fs.readFileSync(CREDENTIALS_PATH, 'utf8'));
  const { client_id, client_secret, redirect_uris } = creds.installed || creds.web;
  const oAuth2Client = new google.auth.OAuth2(
    client_id,
    client_secret,
    redirect_uris[0]
  );
  if (fs.existsSync(TOKEN_PATH)) {
    oAuth2Client.setCredentials(JSON.parse(fs.readFileSync(TOKEN_PATH, 'utf8')));
  }
  return oAuth2Client;
}

function getAuthUrl() {
  const client = loadOAuthClient();
  if (!client) return null;
  return client.generateAuthUrl({ access_type: 'offline', scope: SCOPES });
}

async function saveTokenFromCode(code) {
  const client = loadOAuthClient();
  const { tokens } = await client.getToken(code);
  fs.writeFileSync(TOKEN_PATH, JSON.stringify(tokens, null, 2));
  return true;
}

function isAuthorized() {
  return fs.existsSync(TOKEN_PATH) && fs.existsSync(CREDENTIALS_PATH);
}

async function upsertEvent({ eventId, summary, description, dateISO }) {
  if (!isAuthorized()) return null;
  const auth = loadOAuthClient();
  const calendar = google.calendar({ version: 'v3', auth });

  const event = {
    summary,
    description,
    start: { date: dateISO },
    end: { date: dateISO },
    reminders: {
      useDefault: false,
      overrides: [
        { method: 'email', minutes: 24 * 60 },
        { method: 'popup', minutes: 24 * 60 },
      ],
    },
  };

  try {
    if (eventId) {
      const res = await calendar.events.update({
        calendarId: 'primary',
        eventId,
        requestBody: event,
      });
      return res.data.id;
    }
    const res = await calendar.events.insert({
      calendarId: 'primary',
      requestBody: event,
    });
    return res.data.id;
  } catch (err) {
    if (eventId && err.code === 404) {
      const res = await calendar.events.insert({
        calendarId: 'primary',
        requestBody: event,
      });
      return res.data.id;
    }
    throw err;
  }
}

module.exports = { isAuthorized, getAuthUrl, saveTokenFromCode, upsertEvent };
