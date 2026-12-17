import { settings, onChange, persist } from './core/db.js';
import { releaseUrls, esc } from './ui/dom.js';
import { renderNotes } from './ui/notes-view.js';
import { renderTrip } from './ui/trip-view.js';
import { renderWishes } from './ui/wishes-view.js';
import { renderMoments } from './ui/moments-view.js';
import { openSettings } from './ui/settings-view.js';
import { setupInstallHint } from './ui/install-hint.js';
import { ravioleSvg } from './ui/raviole.js';

const VIEWS = { mots: renderNotes, voyage: renderTrip, envies: renderWishes, moments: renderMoments };
const root = document.getElementById('view');
let current = 'mots';

/** Contexte partagé par les vues (réglages + re-rendu). */
const ctx = {
  settings: await settings.load(),
  async refresh() {
    ctx.settings = await settings.load();
    await render();
  },
};

async function render() {
  releaseUrls();
  const tripTab = document.querySelector('[data-tab="voyage"]');
  const { tripName, tripEmoji } = ctx.settings;
  tripTab.innerHTML = `<span aria-hidden="true">${esc(tripEmoji)}</span>${esc(tripName.length <= 8 ? tripName : 'Voyage')}`;
  await VIEWS[current](root, ctx);
  document.querySelectorAll('[data-tab]').forEach((b) => b.setAttribute('aria-current', String(b.dataset.tab === current)));
}

async function show(tab) {
  current = VIEWS[tab] ? tab : 'mots';
  history.replaceState(null, '', `#${current}`);
  window.scrollTo({ top: 0 });
  await render();
}

document.querySelectorAll('[data-tab]').forEach((b) => b.addEventListener('click', () => show(b.dataset.tab)));
document.getElementById('openSettings').addEventListener('click', () => openSettings(ctx));
document.getElementById('brandMascot').innerHTML = ravioleSvg({ face: 'happy', heart: true });

// Re-rendu automatique quand une collection change (ajout, import…).
let pending;
onChange(() => {
  clearTimeout(pending);
  pending = setTimeout(render, 30);
});

persist();
setupInstallHint();
show(location.hash.slice(1));
