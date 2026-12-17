// Erinnerungsdienst: läuft alle 15 Minuten in GitHub Actions.
// Liest den verschlüsselten Plan aus dem data-Branch und schickt fällige Mitteilungen.
import fs from 'node:fs';
import path from 'node:path';
import webpush from 'web-push';
import { open } from '../crypt.js';
import { due, key } from '../schedule.js';
import { CONFIG } from '../config.js';

const TZ = 'Europe/Berlin';
const DATA = process.env.DATA_DIR || 'data';
const MODE = process.env.MODE || 'cron';
const MAX_LATE_MS = 3 * 3600e3; // ältere verpasste Erinnerungen nicht mehr nachschicken

// ---- Zeitzonen-Helfer ----
const fmtParts = (ms) => Object.fromEntries(new Intl.DateTimeFormat('en-CA', {
  timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23'
}).formatToParts(new Date(ms)).map(p => [p.type, p.value]));
export const localDay = (ms) => { const p = fmtParts(ms); return `${p.year}-${p.month}-${p.day}`; };
const offset = (ms) => { const p = fmtParts(ms); return Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour, +p.minute) - Math.floor(ms / 6e4) * 6e4; };
export function localToUtc(day, hhmm) {
  const [y, m, d] = day.split('-').map(Number), [h, mi] = hhmm.split(':').map(Number);
  const naive = Date.UTC(y, m - 1, d, h, mi);
  let t = naive - offset(naive);
  t = naive - offset(t);
  return t;
}
const addDays = (day, n) => { const [y, m, d] = day.split('-').map(Number); return new Date(Date.UTC(y, m - 1, d + n)).toISOString().slice(0, 10); };
const deDate = (day) => new Date(day + 'T12:00:00Z').toLocaleDateString('de-DE', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' });
const minus2h = (t) => { const [h, m] = t.split(':').map(Number); const x = Math.max(0, h * 60 + m - 120); return String(Math.floor(x / 60)).padStart(2, '0') + ':' + String(x % 60).padStart(2, '0'); };

// ---- Welche Mitteilungen fallen in das Zeitfenster (from, to]? ----
export function eventsBetween(plan, from, to) {
  const out = [];
  const meds = plan.meds || [], logs = plan.logs || {}, docs = plan.doctors || {};
  for (let day = localDay(from); day <= localDay(to); day = addDays(day, 1)) {
    // Erinnerungen nur zu festen Zeiten (z. B. 11:00 und 22:00). Jede Erinnerung nennt alle
    // bis dahin fälligen, noch nicht abgehakten Einnahmen des Tages; die letzte nennt alle.
    const R = [...(plan.reminderTimes?.length ? plan.reminderTimes : ['11:00', '22:00'])].sort();
    R.forEach((r, i) => {
      const at = localToUtc(day, r);
      if (at <= from || at > to) return;
      const open = [];
      for (const m of meds) if (due(m, day)) for (const t of m.times)
        if ((i === R.length - 1 || t <= r) && !logs[day]?.[key(m, t)]) open.push(m.name + (m.dose ? ` (${m.dose})` : ''));
      if (open.length) out.push({ at, tag: `med-${day}-${r}`, title: `${r} Uhr: Medikamente`, body: [...new Set(open)].join(', ') });
    });
    for (const a of plan.appts || []) {
      const who = docs[a.plan] || a.plan;
      const what = `${a.kind} bei ${who}` + (a.note ? ` · ${a.note}` : '');
      const R2 = [...(plan.reminderTimes?.length ? plan.reminderTimes : ['11:00', '22:00'])].sort();
      // Vorabend zur letzten Erinnerungszeit
      if (addDays(a.date, -1) === day) {
        const at = localToUtc(day, R2[R2.length - 1]);
        if (at > from && at <= to) out.push({ at, tag: `appt-eve-${a.id}`, title: 'Morgen: Arzttermin', body: what + (a.time ? ` um ${a.time} Uhr` : '') });
      }
      // Am Termintag: zur ersten Erinnerungszeit, bei früherem Termin 2 Stunden vorher
      if (a.date === day) {
        const at = localToUtc(day, a.time && minus2h(a.time) < R2[0] ? minus2h(a.time) : R2[0]);
        if (at > from && at <= to) out.push({ at, tag: `appt-day-${a.id}`, title: a.time ? `Heute ${a.time} Uhr: Arzttermin` : 'Heute: Arzttermin', body: what });
      }
    }
  }
  return out.sort((a, b) => a.at - b.at);
}

function nextEvent(plan, now) {
  for (let i = 1; i <= 30; i++) {
    const ev = eventsBetween(plan, now, now + i * 864e5);
    if (ev.length) return ev[0];
  }
  return null;
}

async function main() {
  const encFile = path.join(DATA, 'reminders.enc');
  if (!fs.existsSync(encFile)) { console.log('Noch kein Erinnerungsplan hochgeladen.'); return; }
  const keys = JSON.parse(process.env.MEDPLAN_KEYS);
  const priv = keys.enc;
  const plan = await open(priv, fs.readFileSync(encFile, 'utf8'));
  if (!plan.sub) { console.log('Keine Mitteilungen eingeschaltet.'); return; }
  webpush.setVapidDetails('mailto:medplan@users.noreply.github.com', CONFIG.vapidPublicKey, keys.vapid);

  const send = async (n) => {
    try {
      await webpush.sendNotification(plan.sub, JSON.stringify({ title: n.title, body: n.body, tag: n.tag }), { TTL: 3600, urgency: 'high' });
      console.log('Gesendet:', n.tag);
    } catch (e) {
      console.log('Senden fehlgeschlagen:', e.statusCode || '', e.body || e.message);
      if (e.statusCode === 404 || e.statusCode === 410) console.log('Das Abo ist abgelaufen. In der App Mitteilungen neu einschalten.');
      process.exitCode = 1;
    }
  };

  const now = Date.now();
  if (MODE === 'test') {
    const nx = nextEvent(plan, now);
    const when = nx ? new Date(nx.at).toLocaleString('de-DE', { timeZone: TZ, weekday: 'short', hour: '2-digit', minute: '2-digit' }) : null;
    await send({ tag: 'test', title: '✓ Mitteilungen funktionieren', body: nx ? `Nächste Erinnerung: ${when} Uhr, ${nx.body}` : 'Zurzeit ist keine Erinnerung geplant.' });
    return;
  }

  const stateFile = path.join(DATA, 'state.json');
  let state = {};
  try { state = JSON.parse(fs.readFileSync(stateFile, 'utf8')); } catch {}
  const from = Math.max(state.lastRun || now - 20 * 6e4, now - MAX_LATE_MS);
  const events = eventsBetween(plan, from, now);
  for (const ev of events) await send(ev);
  // Zustand nur schreiben, wenn sich etwas getan hat (oder beim ersten Mal)
  if (events.length || !state.lastRun) {
    fs.writeFileSync(stateFile, JSON.stringify({ lastRun: now }) + '\n');
  } else {
    console.log('Nichts fällig.');
  }
}

if (import.meta.url === `file://${process.argv[1]}`) main().catch(e => { console.error(e); process.exit(1); });
