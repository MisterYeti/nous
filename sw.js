/**
 * Service worker — hors ligne, versions atomiques (même principe que Marks).
 * Incrémenter VERSION à chaque déploiement. tests/sw.test.mjs vérifie ASSETS.
 */
const VERSION = 'nous-v2';

const ASSETS = [
  './',
  './index.html',
  './manifest.webmanifest',
  './css/styles.css',
  './js/app.js',
  './js/core/backup.js',
  './js/core/dates.js',
  './js/core/db.js',
  './js/core/image.js',
  './js/sw-register.js',
  './js/ui/dom.js',
  './js/ui/install-hint.js',
  './js/ui/moments-view.js',
  './js/ui/notes-view.js',
  './js/ui/raviole.js',
  './js/ui/trip-view.js',
  './js/ui/settings-view.js',
  './js/ui/stickers.js',
  './js/ui/wishes-view.js',
  './icons/icon.svg',
  './icons/icon-192.png',
  './icons/apple-touch-icon.png',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(VERSION)
      .then((cache) => cache.addAll(ASSETS.map((url) => new Request(url, { cache: 'reload' }))))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET' || new URL(request.url).origin !== self.location.origin) return;
  event.respondWith(
    caches.open(VERSION).then(async (cache) => (await cache.match(request, { ignoreSearch: true })) ?? fetch(request)),
  );
});
