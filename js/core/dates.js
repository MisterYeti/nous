/** Utilitaires de dates purs (sans DOM), testés dans tests/dates.test.mjs. */

const DAY = 86400000;

/** Date locale → 'YYYY-MM-DD'. */
export function dayKey(date = new Date()) {
  return [date.getFullYear(), date.getMonth() + 1, date.getDate()].map((n, i) => String(n).padStart(i ? 2 : 4, '0')).join('-');
}

/** 'YYYY-MM-DD' → Date locale à midi (évite les pièges de changement d'heure). */
export const fromKey = (key) => new Date(`${key}T12:00:00`);

/** Nombre de jours calendaires entre deux dates (b - a). */
export const daysBetween = (a, b) => Math.round((fromKey(dayKey(b)) - fromKey(dayKey(a))) / DAY);

/**
 * Compte à rebours vers une date.
 * @returns {{ days: number, weeks: number, nights: number, past: boolean, progress: number|null }}
 */
export function countdown(targetKey, now = new Date(), fromKeyStart = null) {
  const days = daysBetween(now, fromKey(targetKey));
  let progress = null;
  if (fromKeyStart) {
    const total = daysBetween(fromKey(fromKeyStart), fromKey(targetKey));
    progress = total > 0 ? Math.min(1, Math.max(0, 1 - days / total)) : null;
  }
  return { days: Math.max(days, 0), weeks: Math.floor(Math.max(days, 0) / 7), nights: Math.max(days, 0), past: days < 0, progress };
}

/**
 * Grille d'un mois, semaines commençant le lundi.
 * @returns {Array<Array<string|null>>} lignes de 7 clés de jour (null = hors mois)
 */
export function monthGrid(year, month) {
  const first = new Date(year, month, 1, 12);
  const offset = (first.getDay() + 6) % 7;
  const count = new Date(year, month + 1, 0).getDate();
  const cells = [...Array(offset).fill(null), ...Array.from({ length: count }, (_, i) => dayKey(new Date(year, month, i + 1, 12)))];
  while (cells.length % 7) cells.push(null);
  return Array.from({ length: cells.length / 7 }, (_, r) => cells.slice(r * 7, r * 7 + 7));
}

/** Liste des mois [année, mois] de startKey jusqu'au mois de `end` inclus. */
export function monthsBetween(startKey, end = new Date()) {
  const s = fromKey(startKey);
  const out = [];
  let y = s.getFullYear();
  let m = s.getMonth();
  while (y < end.getFullYear() || (y === end.getFullYear() && m <= end.getMonth())) {
    out.push([y, m]);
    m += 1;
    if (m > 11) { m = 0; y += 1; }
  }
  return out;
}

export const formatLong = (key) => fromKey(key).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
export const formatShort = (key) => fromKey(key).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' });
