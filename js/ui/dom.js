/** Utilitaires DOM partagés : échappement, toast, feuille modale. */

const ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ESC[c]);

let toastTimer;
export function toast(message) {
  const el = document.getElementById('toast');
  el.textContent = message;
  el.hidden = false;
  requestAnimationFrame(() => el.classList.add('show'));
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    el.classList.remove('show');
    setTimeout(() => (el.hidden = true), 250);
  }, 2000);
}

/**
 * Ouvre une feuille modale en bas d'écran.
 * @param {string} html contenu
 * @param {(root: HTMLElement, close: () => void) => void} [setup]
 */
export function openSheet(html, setup) {
  const dialog = document.getElementById('sheet');
  const body = dialog.querySelector('.sheet-body');
  body.innerHTML = html;
  const close = () => dialog.close();
  dialog.querySelector('.sheet-close').onclick = close;
  dialog.onclick = (e) => e.target === dialog && close();
  setup?.(body, close);
  dialog.showModal();
  return close;
}

export function downloadFile(name, content, type = 'application/json') {
  const url = URL.createObjectURL(new Blob([content], { type }));
  const a = Object.assign(document.createElement('a'), { href: url, download: name });
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

/** URL objet pour un Blob, libérée au prochain rendu de la vue. */
const urls = new Set();
export function blobUrl(blob) {
  const u = URL.createObjectURL(blob);
  urls.add(u);
  return u;
}
export function releaseUrls() {
  urls.forEach((u) => URL.revokeObjectURL(u));
  urls.clear();
}
