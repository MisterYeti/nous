/**
 * SVG sticker factory — pure string builders (no DOM access), so the same code
 * renders the in-app stickers and the app icons (scripts/build-icons.mjs).
 *
 * The dog is assembled from interchangeable parts (eyes, mouth, ears angle,
 * brows, extras, accessory) described by a plain config object (see moods.js).
 */

export const INK = Object.freeze({
  fur: '#F4C27F',
  furDark: '#B8733F',
  patch: '#E4A862',
  muzzle: '#FFF4E2',
  line: '#4A2C1A',
  nose: '#33200F',
  mouth: '#8E2F3C',
  tongue: '#FF7B8E',
  tongueLine: '#E0566B',
  blush: '#FF9AA2',
  tear: '#6EC6FF',
  gold: '#FFC83D',
  gem: '#4FA3FF',
  red: '#C8102E',
  navy: '#012169',
  charcoal: '#262833',
  cloud: '#C3CCD6',
});

let uidCounter = 0;
const uid = (prefix) => `${prefix}-${(++uidCounter).toString(36)}`;

const stroke = (width = 4, color = INK.line) =>
  `stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"`;

/* ------------------------------------------------------------------ Flag */

export function unionJackMarkup({ x = 0, y = 0, width = 60 } = {}) {
  const id = uid('uj');
  return `<svg x="${x}" y="${y}" width="${width}" height="${width / 2}" viewBox="0 0 60 30" preserveAspectRatio="none">
    <clipPath id="${id}-s"><rect width="60" height="30"/></clipPath>
    <clipPath id="${id}-t"><path d="M30,15 h30 v15 z v15 h-30 z h-30 v-15 z v-15 h30 z"/></clipPath>
    <g clip-path="url(#${id}-s)">
      <path d="M0,0 v30 h60 v-30 z" fill="${INK.navy}"/>
      <path d="M0,0 L60,30 M60,0 L0,30" stroke="#fff" stroke-width="6"/>
      <path d="M0,0 L60,30 M60,0 L0,30" clip-path="url(#${id}-t)" stroke="${INK.red}" stroke-width="4"/>
      <path d="M30,0 v30 M0,15 h60" stroke="#fff" stroke-width="10"/>
      <path d="M30,0 v30 M0,15 h60" stroke="${INK.red}" stroke-width="6"/>
    </g>
  </svg>`;
}

export function unionJackSvg() {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 60 30" aria-hidden="true">${unionJackMarkup()}</svg>`;
}

/* ------------------------------------------------------------------ Dog skins */

/**
 * A skin (Strategy) gives the dog its look: palette + anatomy.
 * Expressions (eyes, mouth, brows, tears) and accessories are shared and only
 * read colours from the skin, so every skin gets every mood for free.
 *
 * ink: fur, ear, earLine, muzzle, patch?, line (outline), feature (eyes/mouth),
 *      nose, iris?, mouth, tongue, tongueLine, blush, tear
 */
const CLASSIC_EAR = 'M64 70 C40 66 22 92 26 128 C28 146 44 150 52 138 C60 122 70 100 74 84 Z';
const VERA_EAR =
  'M60 62 C46 56 30 64 26 80 C17 86 17 99 22 105 C13 113 13 126 20 132 C11 141 13 154 22 158 C18 170 30 179 40 171 C46 181 58 181 63 172 C71 178 81 170 76 158 C80 134 80 104 76 80 Z';

export const DOG_SKINS = Object.freeze({
  classic: Object.freeze({
    id: 'classic',
    label: 'Cartoon pup',
    ink: Object.freeze({
      fur: INK.fur, ear: INK.furDark, earLine: INK.line, muzzle: INK.muzzle, patch: INK.patch,
      line: INK.line, feature: INK.line, nose: INK.nose, iris: null, mouth: INK.mouth,
      tongue: INK.tongue, tongueLine: INK.tongueLine, blush: INK.blush, tear: INK.tear,
    }),
    ear: Object.freeze({ path: CLASSIC_EAR, pivot: '66 76', gain: 1, curls: '' }),
    tuft: '',
    collar: false,
  }),
  vera: Object.freeze({
    id: 'vera',
    label: 'Vera',
    ink: Object.freeze({
      fur: '#7A4A30', ear: '#5E3521', earLine: '#3F2214', muzzle: '#A97452', patch: null,
      line: '#2A150C', feature: '#1E0E07', nose: '#2B150D', iris: '#A3672F', mouth: '#7A2433',
      tongue: INK.tongue, tongueLine: INK.tongueLine, blush: '#FF8FA3', tear: INK.tear,
    }),
    // Long, heavy, curly cocker spaniel ears: they move less than the pup's.
    ear: Object.freeze({
      path: VERA_EAR,
      pivot: '62 70',
      gain: 0.55,
      curls: 'M36 92 q7 5 0 11 M33 118 q7 5 0 11 q-7 6 0 12 M31 150 q7 5 0 11 M48 160 q6 4 0 9 M60 146 q6 5 0 10',
    }),
    // Curly topknot peeking above the head.
    tuft: 'M66 72 Q62 56 76 56 Q80 42 95 47 Q106 38 118 48 Q134 48 134 70 Z',
    collar: true,
  }),
});

export const DOG_SKIN_IDS = Object.freeze(Object.keys(DOG_SKINS));

const skinOf = (skin) => (typeof skin === 'object' && skin ? skin : DOG_SKINS[skin] ?? DOG_SKINS.classic);

/* ------------------------------------------------------------------ Dog parts */

const EYE_L = [78, 100];
const EYE_R = [122, 100];

const mirrorX = (markup) => `<g transform="translate(200 0) scale(-1 1)">${markup}</g>`;

/**
 * The rotation is written twice on purpose: as an attribute (static renderers
 * such as rsvg) and as a CSS variable (lets the stylesheet animate the flap).
 */
function earMarkup(skin, mood) {
  const { ear, ink } = skin;
  const angle = Math.round(mood * ear.gain);
  const [px, py] = ear.pivot.split(' ');
  return `<g class="ear" style="--ear:${angle}deg;transform-origin:${px}px ${py}px" transform="rotate(${angle} ${ear.pivot})">
    <path d="${ear.path}" fill="${ink.ear}" ${stroke(4, ink.line)}/>
    ${ear.curls ? `<path d="${ear.curls}" fill="none" ${stroke(2.5, ink.earLine)}/>` : ''}
  </g>`;
}

function starPath(cx, cy, outer, inner) {
  const points = Array.from({ length: 10 }, (_, i) => {
    const r = i % 2 ? inner : outer;
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    return `${(cx + r * Math.cos(a)).toFixed(1)} ${(cy + r * Math.sin(a)).toFixed(1)}`;
  });
  return `M${points.join(' L')} Z`;
}

/** Eye builders: (x, y, side, ink) where side = 1 for left eye, -1 for right eye. */
const EYES = {
  open: (x, y, _side, k) =>
    k.iris
      ? `<circle cx="${x}" cy="${y}" r="10" fill="${k.iris}" ${stroke(2.5, k.feature)}/><circle cx="${x}" cy="${y + 0.5}" r="6.2" fill="${k.feature}"/><circle cx="${x - 3}" cy="${y - 3.5}" r="3.2" fill="#fff"/><circle cx="${x + 3}" cy="${y + 3}" r="1.3" fill="#fff" opacity=".8"/>`
      : `<circle cx="${x}" cy="${y}" r="8" fill="${k.nose}"/><circle cx="${x - 2.5}" cy="${y - 3}" r="2.8" fill="#fff"/>`,
  happy: (x, y, _side, k) => `<path d="M${x - 9} ${y + 3} Q${x} ${y - 9} ${x + 9} ${y + 3}" fill="none" ${stroke(5, k.feature)}/>`,
  squeeze: (x, y, side, k) =>
    `<path d="M${x - 8 * side} ${y - 7} L${x + 6 * side} ${y} L${x - 8 * side} ${y + 7}" fill="none" ${stroke(4.5, k.feature)}/>`,
  star: (x, y, _side, k) => `<path d="${starPath(x, y, 12, 5.5)}" fill="${INK.gold}" ${stroke(2.5, k.feature)}/>`,
};

const BROWS = {
  sad: (x, y, side, k) => `<path d="M${x - 10 * side} ${y - 13} L${x + 8 * side} ${y - 19}" fill="none" ${stroke(4, k.feature)}/>`,
  worried: (x, y, side, k) =>
    `<path d="M${x - 10 * side} ${y - 15} Q${x} ${y - 20} ${x + 9 * side} ${y - 16}" fill="none" ${stroke(3.5, k.feature)}/>`,
};

const MOUTHS = {
  smile: (k) => `<path d="M100 131 V138 M84 136 Q92 146 100 138 Q108 146 116 136" fill="none" ${stroke(4, k.feature)}/>`,
  grin: (k) => `
    <path d="M80 137 Q100 142 120 137 Q118 162 100 164 Q82 162 80 137 Z" fill="${k.mouth}" ${stroke(3.5, k.feature)}/>
    <path d="M90 152 Q100 146 110 152 Q111 167 100 168 Q89 167 90 152 Z" fill="${k.tongue}" ${stroke(3, k.feature)}/>
    <path d="M100 153 V161" stroke="${k.tongueLine}" stroke-width="2.5" stroke-linecap="round"/>
    <path d="M100 131 V138" fill="none" ${stroke(4, k.feature)}/>`,
  flat: (k) => `<path d="M100 131 V140 M88 144 H112" fill="none" ${stroke(4, k.feature)}/>`,
  frown: (k) => `<path d="M100 131 V139 M86 150 Q100 138 114 150" fill="none" ${stroke(4, k.feature)}/>`,
  wobbly: (k) => `<path d="M100 131 V139 M82 149 q4.5 -6 9 0 t9 0 t9 0 t9 0" fill="none" ${stroke(4, k.feature)}/>`,
};

const drop = (x, y, k, scale = 1) =>
  `<path transform="translate(${x} ${y}) scale(${scale})" d="M0 0 C-5 7 -7 10 -7 13 A7 7 0 0 0 7 13 C7 10 5 7 0 0 Z" fill="${k.tear}" ${stroke(2.5, k.line)}/>`;

/** Vera's pink harness strap, painted behind the head so it shows under the chin. */
const collarMarkup = (k) => `
  <path d="M60 158 Q100 188 140 158" fill="none" stroke="${k.line}" stroke-width="17" stroke-linecap="round"/>
  <path d="M60 158 Q100 188 140 158" fill="none" stroke="#E2508A" stroke-width="11" stroke-linecap="round"/>
  <path d="M62 158 Q100 186 138 158" fill="none" stroke="#C9CDD6" stroke-width="2.5" stroke-linecap="round"/>
  <circle cx="100" cy="181" r="6" fill="#D9DDE4" ${stroke(2.5, k.line)}/>`;

/**
 * Accessories. `layer` decides where they are painted:
 *  - back: behind the head, absolute coordinates
 *  - front: on top of the head, head-local coordinates
 *  - outside: on top of everything, absolute coordinates
 */
const ACCESSORIES = {
  crown: {
    layer: 'front',
    markup: (k) => `<g transform="rotate(-6 100 50)">
      <path d="M68 64 L72 30 L87 47 L100 22 L113 47 L128 30 L132 64 Z" fill="${INK.gold}" ${stroke(4, k.line)}/>
      <circle cx="100" cy="53" r="5" fill="${INK.red}" ${stroke(2, k.line)}/>
      <circle cx="83" cy="56" r="3.5" fill="${INK.gem}" ${stroke(2, k.line)}/>
      <circle cx="117" cy="56" r="3.5" fill="${INK.gem}" ${stroke(2, k.line)}/>
    </g>`,
  },
  bowler: {
    layer: 'front',
    markup: (k) => `<g transform="rotate(-10 100 50)">
      <path d="M70 60 Q68 18 100 18 Q132 18 130 60 Z" fill="${INK.charcoal}" ${stroke(3.5, k.line)}/>
      <path d="M71 50 Q100 56 129 50 L130 59 Q100 65 70 59 Z" fill="${INK.red}"/>
      <ellipse cx="100" cy="60" rx="46" ry="8" fill="${INK.charcoal}" ${stroke(3.5, k.line)}/>
      <path d="M84 29 Q92 23 102 24" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="4" stroke-linecap="round"/>
    </g>`,
  },
  bowtie: {
    layer: 'front',
    markup: (k) => `<g transform="translate(100 160)">
      <path d="M0 0 L-21 -11 L-21 11 Z M0 0 L21 -11 L21 11 Z" fill="${INK.red}" ${stroke(3.5, k.line)}/>
      <circle cx="-13" cy="-2" r="2" fill="#fff"/><circle cx="-14" cy="5" r="2" fill="#fff"/>
      <circle cx="13" cy="-2" r="2" fill="#fff"/><circle cx="14" cy="5" r="2" fill="#fff"/>
      <circle r="5.5" fill="${INK.red}" ${stroke(3, k.line)}/>
    </g>`,
  },
  cloud: {
    layer: 'front',
    markup: (k) => `<g transform="translate(0 -8)">
      <path d="M70 44 a13 13 0 0 1 18 -16 a17 17 0 0 1 32 2 a12 12 0 0 1 10 22 H76 a11 11 0 0 1 -6 -8 Z" fill="${INK.cloud}" ${stroke(3.5, k.line)}/>
      <path d="M84 59 l-4 9 M100 59 l-4 9 M116 59 l-4 9" stroke="${k.tear}" stroke-width="3.5" stroke-linecap="round"/>
    </g>`,
  },
  flag: {
    layer: 'back',
    markup: (k) => `<g transform="translate(152 14) rotate(12)">
      <path d="M0 0 V96" stroke="${k.line}" stroke-width="5" stroke-linecap="round"/>
      ${unionJackMarkup({ x: 2, y: 4, width: 44 })}
      <rect x="2" y="4" width="44" height="22" rx="1.5" fill="none" ${stroke(3, k.line)}/>
      <circle cx="0" cy="-2" r="5" fill="${INK.gold}" ${stroke(2.5, k.line)}/>
    </g>`,
  },
  teacup: {
    layer: 'outside',
    markup: (k) => `<g transform="translate(160 162) rotate(8)">
      <path d="M-6 -24 q-5 -6 0 -12 M6 -24 q-5 -6 0 -12" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".9"/>
      <ellipse cx="0" cy="15" rx="26" ry="5" fill="#fff" ${stroke(3.5, k.line)}/>
      <path d="M14 -8 q11 0 9 9 q-2 7 -11 6" fill="none" ${stroke(3.5, k.line)}/>
      <path d="M-17 -14 H17 Q17 14 0 14 Q-17 14 -17 -14 Z" fill="#fff" ${stroke(3.5, k.line)}/>
      <path d="M-14 -4 H14" stroke="${INK.navy}" stroke-width="3"/>
      <path d="M-13 1 H13" stroke="${INK.red}" stroke-width="2.5"/>
      <ellipse cx="0" cy="-14" rx="16" ry="3.5" fill="${INK.furDark}" ${stroke(3, k.line)}/>
    </g>`,
  },
};

/* ------------------------------------------------------------------ Dog */

/**
 * @param {{
 *   eyes?: keyof EYES, mouth?: keyof MOUTHS, ears?: number, brows?: keyof BROWS | null,
 *   blush?: boolean, tears?: 0 | 1 | 2, sweat?: boolean, accessory?: keyof ACCESSORIES | null
 * }} config expression, see moods.js
 * @param {keyof DOG_SKINS | object} skin
 * @returns {string} inner SVG markup in a 200×200 coordinate space
 */
export function dogMarkup(config = {}, skin = 'classic') {
  const {
    eyes = 'open',
    mouth = 'smile',
    ears = 15,
    brows = null,
    blush = false,
    tears = 0,
    sweat = false,
    accessory = null,
  } = config;

  const s = skinOf(skin);
  const k = s.ink;
  const acc = ACCESSORIES[accessory];
  const layer = (name) => (acc?.layer === name ? acc.markup(k) : '');
  const eye = EYES[eyes] ?? EYES.open;
  const brow = BROWS[brows];
  const mouthMarkup = (MOUTHS[mouth] ?? MOUTHS.smile)(k);

  return `${layer('back')}
  <g class="dog-head" transform="translate(0 10)">
    ${earMarkup(s, ears)}${mirrorX(earMarkup(s, ears))}
    ${s.collar ? collarMarkup(k) : ''}
    ${s.tuft ? `<path d="${s.tuft}" fill="${k.fur}" ${stroke(4, k.line)}/>` : ''}
    <ellipse cx="100" cy="108" rx="60" ry="54" fill="${k.fur}" ${stroke(4.5, k.line)}/>
    ${s.tuft ? `<path d="M80 62 q4 5 9 1 M98 58 q4 5 9 1 M114 63 q4 5 9 1" fill="none" ${stroke(2.5, k.earLine)}/>` : ''}
    ${k.patch ? `<ellipse cx="124" cy="98" rx="19" ry="17" fill="${k.patch}"/>` : ''}
    <ellipse cx="100" cy="135" rx="${s.collar ? 38 : 36}" ry="${s.collar ? 27 : 25}" fill="${k.muzzle}"/>
    ${blush ? `<ellipse cx="62" cy="124" rx="10" ry="6" fill="${k.blush}" opacity=".75"/><ellipse cx="138" cy="124" rx="10" ry="6" fill="${k.blush}" opacity=".75"/>` : ''}
    ${eye(...EYE_L, 1, k)}${eye(...EYE_R, -1, k)}
    ${brow ? brow(...EYE_L, 1, k) + brow(...EYE_R, -1, k) : ''}
    <path d="M87 119 Q100 110 113 119 Q113 129 100 132 Q87 129 87 119 Z" fill="${k.nose}"/>
    <ellipse cx="95" cy="117" rx="3.5" ry="1.8" fill="#fff" opacity=".7"/>
    ${mouthMarkup}
    ${tears >= 1 ? drop(72, 108, k) : ''}${tears >= 2 ? drop(128, 108, k) : ''}
    ${sweat ? drop(152, 60, k, 1.3) : ''}
    ${layer('front')}
  </g>
  ${layer('outside')}`;
}

export function dogSvg(config, { label = 'Dog sticker', skin = 'classic' } = {}) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" role="img" aria-label="${label}">${dogMarkup(config, skin)}</svg>`;
}

/* ------------------------------------------------------------------ Smiley */

/**
 * Smiley whose colour and mouth curve are continuous.
 * @param {{ hue: number, sat: number, smile: number }} appearance smile ∈ [-1, 1]
 */
export function smileySvg({ hue = 42, sat = 40, smile = 0.35 } = {}) {
  const s = Math.max(-1, Math.min(1, smile));
  const face = `hsl(${hue} ${Math.max(sat, 60)}% 58%)`;
  const edge = `hsl(${hue} ${Math.max(sat, 60)}% 26%)`;
  const corner = 64 - s * 5;
  const control = 64 + s * 20;

  const eyes =
    s > 0.8
      ? `<path d="M29 42 Q36 32 43 42 M57 42 Q64 32 71 42" fill="none" stroke="${edge}" stroke-width="6" stroke-linecap="round"/>`
      : `<ellipse cx="36" cy="40" rx="5" ry="7" fill="${edge}"/><ellipse cx="64" cy="40" rx="5" ry="7" fill="${edge}"/>`;
  const brows =
    s < -0.4
      ? `<path d="M26 30 L42 25 M74 30 L58 25" stroke="${edge}" stroke-width="5" stroke-linecap="round"/>`
      : '';

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" aria-hidden="true">
    <circle cx="50" cy="50" r="44" fill="${face}" stroke="${edge}" stroke-width="6"/>
    ${eyes}${brows}
    <path d="M30 ${corner} Q50 ${control} 70 ${corner}" fill="none" stroke="${edge}" stroke-width="7" stroke-linecap="round"/>
  </svg>`;
}
