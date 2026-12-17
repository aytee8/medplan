// Gemeinsame Regeln: Wann ist ein Mittel fällig? (App und Erinnerungsdienst)
const pd = s => { const [a, b, c] = s.split('-').map(Number); return Date.UTC(a, b - 1, c); };
export const dayDiff = (a, b) => Math.round((pd(b) - pd(a)) / 864e5);
export function due(m, day) {
  if (m.paused || !m.times?.length || m.rule === 'none') return false;
  if (m.start && day < m.start) return false;
  if (m.end && day > m.end) return false;
  if (m.rule === 'interval') {
    const k = dayDiff(m.start || day, day);
    if (k % (m.every || 1)) return false;
    if (m.count && k / (m.every || 1) >= m.count) return false;
  }
  return true;
}
export const key = (m, t) => m.id + '@' + t;
// Abgehakt? Werte: true (alt) oder Zeitstempel; positiv = eingenommen, negativ = zurückgenommen.
export const isTaken = v => v === true || (typeof v === 'number' && v > 0);
// Zwei Abhak-Listen zusammenführen: pro Eintrag gewinnt die jüngste Änderung.
export function mergeLogs(a = {}, b = {}) {
  const out = {};
  const ts = v => v === true ? 1 : v === false ? 0 : Math.abs(v || 0);
  for (const day of new Set([...Object.keys(a), ...Object.keys(b)])) {
    const x = a[day] || {}, y = b[day] || {};
    out[day] = {};
    for (const k of new Set([...Object.keys(x), ...Object.keys(y)])) out[day][k] = ts(y[k]) > ts(x[k]) ? y[k] : x[k];
  }
  return out;
}
