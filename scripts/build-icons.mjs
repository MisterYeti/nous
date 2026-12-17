/**
 * Generates the app icons from the same sticker factory used in the app.
 *   npm run icons      (requires `rsvg-convert`: brew install librsvg)
 */
import { execFileSync } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { dogMarkup } from '../js/ui/stickers.js';

const ICONS_DIR = join(dirname(fileURLToPath(import.meta.url)), '..', 'icons');
const ICON_DOG = { eyes: 'happy', mouth: 'grin', ears: 40, blush: true, accessory: null };
const ICON_SKIN = 'vera';
const SIZE = 512;

/** @param {number} padding fraction of the canvas kept empty around the dog */
function iconSvg(padding) {
  const scale = (SIZE * (1 - 2 * padding)) / 200;
  const offset = SIZE * padding;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${SIZE} ${SIZE}">
  <defs>
    <radialGradient id="bg" cx="50%" cy="30%" r="80%">
      <stop offset="0" stop-color="#FBE3E8"/>
      <stop offset="1" stop-color="#E08C9E"/>
    </radialGradient>
    <filter id="sticker" x="-20%" y="-20%" width="140%" height="140%">
      <feMorphology in="SourceAlpha" operator="dilate" radius="4" result="grown"/>
      <feFlood flood-color="#fff"/>
      <feComposite in2="grown" operator="in" result="outline"/>
      <feGaussianBlur in="grown" stdDeviation="5" result="blur"/>
      <feOffset in="blur" dy="6" result="blurOffset"/>
      <feFlood flood-color="#3B2418" flood-opacity=".3"/>
      <feComposite in2="blurOffset" operator="in" result="shadow"/>
      <feMerge><feMergeNode in="shadow"/><feMergeNode in="outline"/><feMergeNode in="SourceGraphic"/></feMerge>
    </filter>
  </defs>
  <rect width="${SIZE}" height="${SIZE}" fill="url(#bg)"/>
  <g transform="translate(${offset} ${offset + SIZE * 0.02}) scale(${scale})" filter="url(#sticker)">${dogMarkup(ICON_DOG, ICON_SKIN)}</g>
</svg>`;
}

const outputs = [
  { svg: 'icon.svg', padding: 0.09, pngs: [['icon-192.png', 192], ['icon-512.png', 512], ['apple-touch-icon.png', 180]] },
  { svg: 'icon-maskable.svg', padding: 0.2, pngs: [['icon-maskable-512.png', 512]] },
];

for (const { svg, padding, pngs } of outputs) {
  const svgPath = join(ICONS_DIR, svg);
  writeFileSync(svgPath, iconSvg(padding));
  for (const [png, size] of pngs) {
    execFileSync('rsvg-convert', ['-w', String(size), '-h', String(size), svgPath, '-o', join(ICONS_DIR, png)]);
    console.log(`✓ icons/${png}`);
  }
}
