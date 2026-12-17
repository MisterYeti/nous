/**
 * Raviole 🥟 — la mascotte de Nous, en SVG pur (chaîne, sans DOM).
 * Style « sticker » : contour brun chocolat, joues roses.
 */
const LINE = '#3B2418';
const DOUGH = '#F8E9CC';
const DOUGH_DARK = '#EBCF9E';
const BLUSH = '#F2A2B1';

const FACES = {
  happy: `<path d="M78 118 q8 -9 16 0 M106 118 q8 -9 16 0" fill="none" stroke="${LINE}" stroke-width="5" stroke-linecap="round"/>`,
  open: `<circle cx="86" cy="116" r="6.5" fill="${LINE}"/><circle cx="114" cy="116" r="6.5" fill="${LINE}"/>
         <circle cx="88" cy="114" r="2" fill="#fff"/><circle cx="116" cy="114" r="2" fill="#fff"/>`,
  love: `<path d="M86 122 l-8 -8 a5 5 0 0 1 8 -6 a5 5 0 0 1 8 6 z M114 122 l-8 -8 a5 5 0 0 1 8 -6 a5 5 0 0 1 8 6 z" fill="#C8506A"/>`,
  sleepy: `<path d="M78 117 h16 M106 117 h16" stroke="${LINE}" stroke-width="5" stroke-linecap="round"/>`,
};

const MOUTHS = {
  smile: `<path d="M92 132 q8 8 16 0" fill="none" stroke="${LINE}" stroke-width="4.5" stroke-linecap="round"/>`,
  open: `<path d="M91 130 q9 14 18 0 z" fill="#8E2F3C" stroke="${LINE}" stroke-width="3.5" stroke-linejoin="round"/>`,
  o: `<ellipse cx="100" cy="134" rx="5" ry="6" fill="#8E2F3C" stroke="${LINE}" stroke-width="3.5"/>`,
};

/**
 * @param {{ face?: keyof FACES, mouth?: keyof MOUTHS, heart?: boolean }} opts
 */
export function ravioleMarkup({ face = 'happy', mouth = 'smile', heart = false } = {}) {
  // Corps en demi-lune, bord plissé en haut.
  const pleats = Array.from({ length: 7 }, (_, i) => {
    const x = 46 + i * 18;
    return `<path d="M${x} ${84 - Math.sin((i / 6) * Math.PI) * 26} q9 -10 18 0" fill="${DOUGH}" stroke="${LINE}" stroke-width="4.5" stroke-linejoin="round"/>`;
  }).join('');
  return `<g class="raviole">
    <path d="M28 120 Q30 66 100 58 Q170 66 172 120 Q168 164 100 168 Q32 164 28 120 Z" fill="${DOUGH}" stroke="${LINE}" stroke-width="5" stroke-linejoin="round"/>
    <path d="M44 138 Q100 160 156 138" fill="none" stroke="${DOUGH_DARK}" stroke-width="6" stroke-linecap="round"/>
    ${pleats}
    <ellipse cx="70" cy="132" rx="10" ry="6" fill="${BLUSH}" opacity=".85"/>
    <ellipse cx="130" cy="132" rx="10" ry="6" fill="${BLUSH}" opacity=".85"/>
    ${FACES[face] ?? FACES.happy}
    ${MOUTHS[mouth] ?? MOUTHS.smile}
    ${heart ? `<path d="M160 52 l-12 -12 a7.5 7.5 0 0 1 12 -9 a7.5 7.5 0 0 1 12 9 z" fill="#C8506A" stroke="${LINE}" stroke-width="3.5" stroke-linejoin="round"/>` : ''}
  </g>`;
}

export const ravioleSvg = (opts, label = 'Raviole') =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" role="img" aria-label="${label}">${ravioleMarkup(opts)}</svg>`;
