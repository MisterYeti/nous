const DISMISSED_KEY = 'nous.installHint.dismissed';

const isStandalone = () => navigator.standalone === true || matchMedia('(display-mode: standalone)').matches;
const isIOS = () =>
  /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

/** Astuce « Ajouter à l'écran d'accueil », affichée une seule fois. */
export function setupInstallHint(doc = document) {
  const hint = doc.getElementById('installHint');
  if (!hint || isStandalone() || localStorage.getItem(DISMISSED_KEY) === '1') return;
  doc.getElementById('installClose').addEventListener('click', () => {
    hint.hidden = true;
    localStorage.setItem(DISMISSED_KEY, '1');
  });
  if (isIOS()) {
    doc.getElementById('installText').textContent = 'Ajoute Nous : ••• › Partager › « Sur l’écran d’accueil ».';
    hint.hidden = false;
  }
}
