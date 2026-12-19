const KEY = 'exam-planner';

const $ = (id) => document.getElementById(id);
const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const uid = () => Math.random().toString(36).slice(2, 9);
const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;
const fmtDate = (date) => new Date(date + 'T00:00').toLocaleDateString('en', { dateStyle: 'medium' });
const daysUntil = (date) => Math.ceil((new Date(date + 'T00:00') - new Date().setHours(0, 0, 0, 0)) / 864e5);

let db;
try {
  db = JSON.parse(localStorage.getItem(KEY)) || [];
} catch {
  db = [];
}

const find = (id) => db.find((s) => s.id === id);
const isPast = (s) => daysUntil(s.date) < 0;

function progress(s) {
  const done = s.topics.filter((t) => t.done).length;
  const total = s.topics.length;
  return { done, total, pct: total ? Math.round((done / total) * 100) : 0 };
}

function countdown(s) {
  const days = daysUntil(s.date);
  if (days < 0) return { label: 'Passed', tone: 'past', days };
  if (days === 0) return { label: 'Today', tone: 'bad', days };
  if (days === 1) return { label: 'Tomorrow', tone: 'bad', days };
  return { label: `${plural(days, 'day')} left`, tone: days <= 7 ? 'warn' : '', days };
}

function save() {
  localStorage.setItem(KEY, JSON.stringify(db));
  render();
}