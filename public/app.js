const STATUS_COLORS = {
  ok: '#43a047',
  warning: '#fb8c00',
  overdue: '#e53935',
  disabled: '#b0bec5',
};

async function api(path, opts = {}) {
  const res = await fetch(path, {
    headers: { 'Content-Type': 'application/json' },
    ...opts,
    body: opts.body ? JSON.stringify(opts.body) : undefined,
  });
  return res.json();
}

async function load() {
  const data = await api('/api/status');
  renderGoogle(data.googleAuthorized);
  renderFilter(data.media);
  renderList(data.media);
}

function renderGoogle(authorized) {
  const el = document.getElementById('google-status');
  if (authorized) {
    el.innerHTML = '✅ מחובר ל-Google Calendar <button class="secondary" onclick="syncAll()">סנכרון מלא</button>';
  } else {
    el.innerHTML = '⚠️ לא מחובר ליומן <button onclick="connectGoogle()">חיבור ל-Google</button>';
  }
}

async function connectGoogle() {
  const res = await api('/api/google/auth-url');
  if (res.url) window.open(res.url, '_blank');
  else alert('יש להוסיף credentials.json - ראה README');
}

async function syncAll() {
  await api('/api/google/sync-all', { method: 'POST' });
  alert('סנכרון בוצע');
  load();
}

function renderFilter(media) {
  const svg = document.getElementById('filter-svg');
  // 5 סלים בפילטר
  const baskets = media.filter((m) => m.slot).sort((a, b) => a.slot - b.slot);
  const W = 300, H = 420;
  const padding = 20;
  const basketH = (H - padding * 2) / baskets.length;
  let html = `
    <rect x="10" y="10" width="${W - 20}" height="${H - 20}" rx="12" fill="#cfe8f3" stroke="#01579b" stroke-width="3"/>
  `;
  baskets.forEach((m, i) => {
    const y = padding + i * basketH;
    const color = m.enabled ? STATUS_COLORS[m.status] : STATUS_COLORS.disabled;
    html += `
      <rect x="${padding}" y="${y + 4}" width="${W - padding * 2}" height="${basketH - 8}"
            rx="6" fill="${color}" opacity="0.85" stroke="#01579b" stroke-width="1.5"/>
      <text x="${W / 2}" y="${y + basketH / 2 + 5}" text-anchor="middle"
            fill="#fff" font-weight="bold" font-size="14" style="paint-order: stroke; stroke: rgba(0,0,0,0.4); stroke-width: 2;">
        ${m.name}
      </text>
      <text x="${W / 2}" y="${y + basketH / 2 + 22}" text-anchor="middle"
            fill="#fff" font-size="11" style="paint-order: stroke; stroke: rgba(0,0,0,0.4); stroke-width: 2;">
        ${m.daysLeft >= 0 ? `${m.daysLeft} ימים` : `איחור ${-m.daysLeft} ימים`}
      </text>
    `;
  });
  svg.innerHTML = html;
}

function mediaCard(m) {
  const due = m.daysLeft >= 0 ? `בעוד ${m.daysLeft} ימים (${m.dueDate})` : `איחור של ${-m.daysLeft} ימים`;
  return `
    <div class="media-card ${m.enabled ? '' : 'disabled'}">
      <div>
        <div class="name">${m.name}</div>
        <div class="desc">${m.description}</div>
        <div class="meta">הוחלף: ${m.lastReplaced} · יעד: ${due}</div>
        <div class="bar"><div class="${m.status}" style="width:${m.pct}%"></div></div>
      </div>
      <div class="actions">
        <button onclick="markReplaced('${m.id}')">החלפתי</button>
        <label class="toggle">
          <input type="checkbox" ${m.enabled ? 'checked' : ''} onchange="toggle('${m.id}', this.checked)" />
          פעיל
        </label>
        <input type="date" value="${m.lastReplaced}" onchange="setLastReplaced('${m.id}', this.value)" />
      </div>
    </div>
  `;
}

function renderList(media) {
  document.getElementById('required-media').innerHTML = media
    .filter((m) => m.category === 'required')
    .map(mediaCard)
    .join('');
  document.getElementById('optional-media').innerHTML = media
    .filter((m) => m.category === 'optional')
    .map(mediaCard)
    .join('');
}

async function markReplaced(id, force = false) {
  const res = await api(`/api/media/${id}/replace`, { method: 'POST', body: { force } });
  if (res.error === 'conflict') {
    if (confirm(res.message + '\n\nלהחליף בכל זאת?')) {
      return markReplaced(id, true);
    }
    return;
  }
  load();
}

async function toggle(id, enabled) {
  await api(`/api/media/${id}/toggle`, { method: 'POST', body: { enabled } });
  load();
}

async function setLastReplaced(id, date) {
  await api(`/api/media/${id}/last-replaced`, { method: 'POST', body: { date } });
  load();
}

load();
setInterval(load, 60000);
