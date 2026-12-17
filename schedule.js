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
