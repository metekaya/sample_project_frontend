// Base URL of the Flask backend. Change this to match your server.
const API_BASE = 'http://localhost:5000';

// ── helpers ──────────────────────────────────────────────────────────────────

async function call(endpoint, body) {
  try {
    const res = await fetch(`${API_BASE}${endpoint}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    const data = await res.json();
    if (!res.ok) return { error: data.error || `HTTP ${res.status}` };
    return { ok: true, data };
  } catch (e) {
    return { error: e.message };
  }
}

function show(id, text, type = 'ok') {
  const el = document.getElementById(id);
  el.textContent = text;
  el.className = `result show ${type}`;
}

function parseNumbers(str) {
  return str.split(',').map(s => {
    const n = parseFloat(s.trim());
    if (isNaN(n)) throw new Error(`"${s.trim()}" is not a number`);
    return n;
  });
}

// ── health check ──────────────────────────────────────────────────────────────

async function checkHealth() {
  const badge = document.getElementById('server-status');
  try {
    const res = await fetch(`${API_BASE}/health`);
    const data = await res.json();
    if (res.ok && data.status === 'ok') {
      badge.textContent = `Online · v${data.version ?? '?'}`;
      badge.className = 'status-badge online';
    } else {
      badge.textContent = 'Degraded';
      badge.className = 'status-badge offline';
    }
  } catch {
    badge.textContent = 'Offline';
    badge.className = 'status-badge offline';
  }
}

// Poll every 10s
checkHealth();
setInterval(checkHealth, 10_000);

// ── utility endpoints ─────────────────────────────────────────────────────────

async function greet() {
  const name = document.getElementById('greet-name').value.trim();
  if (!name) { show('greet-result', 'Name is required', 'err'); return; }
  const r = await call('/greet', { name });
  r.ok ? show('greet-result', r.data.message) : show('greet-result', r.error, 'err');
}

async function add() {
  const a = parseFloat(document.getElementById('add-a').value);
  const b = parseFloat(document.getElementById('add-b').value);
  if (isNaN(a) || isNaN(b)) { show('add-result', 'Both fields must be numbers', 'err'); return; }
  const r = await call('/add', { a, b });
  r.ok ? show('add-result', `${a} + ${b} = ${r.data.result}`) : show('add-result', r.error, 'err');
}

async function clamp() {
  const value   = parseFloat(document.getElementById('clamp-value').value);
  const min_val = parseFloat(document.getElementById('clamp-min').value);
  const max_val = parseFloat(document.getElementById('clamp-max').value);
  if ([value, min_val, max_val].some(isNaN)) { show('clamp-result', 'All fields must be numbers', 'err'); return; }
  const r = await call('/clamp', { value, min: min_val, max: max_val });
  r.ok ? show('clamp-result', `clamp(${value}, ${min_val}, ${max_val}) → ${r.data.result}`) : show('clamp-result', r.error, 'err');
}

async function slugify() {
  const text = document.getElementById('slugify-text').value;
  if (!text.trim()) { show('slugify-result', 'Text is required', 'err'); return; }
  const r = await call('/slugify', { text });
  r.ok ? show('slugify-result', r.data.result) : show('slugify-result', r.error, 'err');
}

async function flatten() {
  const raw = document.getElementById('flatten-input').value.trim();
  let nested;
  try { nested = JSON.parse(raw); }
  catch { show('flatten-result', 'Invalid JSON array', 'err'); return; }
  if (!Array.isArray(nested)) { show('flatten-result', 'Must be a JSON array', 'err'); return; }
  const r = await call('/flatten', { nested });
  r.ok ? show('flatten-result', `[${r.data.result.join(', ')}]`) : show('flatten-result', r.error, 'err');
}

// ── stats endpoints ───────────────────────────────────────────────────────────

async function mean() {
  let numbers;
  try { numbers = parseNumbers(document.getElementById('mean-numbers').value); }
  catch (e) { show('mean-result', e.message, 'err'); return; }
  const r = await call('/mean', { numbers });
  r.ok ? show('mean-result', `mean = ${r.data.result}`) : show('mean-result', r.error, 'err');
}

async function median() {
  let numbers;
  try { numbers = parseNumbers(document.getElementById('median-numbers').value); }
  catch (e) { show('median-result', e.message, 'err'); return; }
  const r = await call('/median', { numbers });
  if (r.ok) {
    show('median-result', `median = ${r.data.result}`);
  } else {
    // 501 = not implemented — show as warning, not error
    const type = r.error?.includes('not implemented') ? 'warn' : 'err';
    show('median-result', r.error, type);
  }
}

async function mode() {
  let numbers;
  try { numbers = parseNumbers(document.getElementById('mode-numbers').value); }
  catch (e) { show('mode-result', e.message, 'err'); return; }
  const r = await call('/mode', { numbers });
  if (r.ok) {
    show('mode-result', `mode = ${r.data.result}`);
  } else {
    const type = r.error?.includes('not implemented') ? 'warn' : 'err';
    show('mode-result', r.error, type);
  }
}
