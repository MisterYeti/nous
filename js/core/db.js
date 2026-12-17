/**
 * Stockage local IndexedDB — tout reste sur l'appareil.
 * Une petite couche Repository par collection, même API pour toutes.
 *
 * Collections (keyPath `id`) :
 *   notes    { id, date, author, caption, image: Blob, createdAt }
 *   days     { id: 'YYYY-MM-DD', state } (onglet retiré, collection gardée pour la compatibilité des imports)
 *   wishes   { id, text, doneAt|null, createdAt }
 *   moments  { id, date, emoji, title, text }
 *   settings { id, value }
 */
const DB_NAME = 'nous';
const DB_VERSION = 1;
export const STORES = Object.freeze(['notes', 'days', 'wishes', 'moments', 'settings']);

let dbPromise;
function open() {
  dbPromise ??= new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => STORES.forEach((s) => req.result.objectStoreNames.contains(s) || req.result.createObjectStore(s, { keyPath: 'id' }));
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
  return dbPromise;
}

const wrap = (req) => new Promise((resolve, reject) => {
  req.onsuccess = () => resolve(req.result);
  req.onerror = () => reject(req.error);
});

async function tx(store, mode, fn) {
  const db = await open();
  const t = db.transaction(store, mode);
  const result = await fn(t.objectStore(store));
  await new Promise((resolve, reject) => { t.oncomplete = resolve; t.onerror = () => reject(t.error); t.onabort = () => reject(t.error); });
  return result;
}

const listeners = new Set();
const notify = (store) => listeners.forEach((fn) => fn(store));
export const onChange = (fn) => (listeners.add(fn), () => listeners.delete(fn));

export const repo = (store) => ({
  all: () => tx(store, 'readonly', (s) => wrap(s.getAll())),
  get: (id) => tx(store, 'readonly', (s) => wrap(s.get(id))),
  put: async (item) => { await tx(store, 'readwrite', (s) => wrap(s.put(item))); notify(store); return item; },
  putMany: async (items) => { await tx(store, 'readwrite', (s) => Promise.all(items.map((i) => wrap(s.put(i))))); notify(store); },
  remove: async (id) => { await tx(store, 'readwrite', (s) => wrap(s.delete(id))); notify(store); },
});

export const notes = repo('notes');
export const days = repo('days');
export const wishes = repo('wishes');
export const moments = repo('moments');
const settingsRepo = repo('settings');

/** Valeurs neutres : le repo est public. Nos vraies valeurs arrivent par import (Réglages). */
export const DEFAULT_SETTINGS = Object.freeze({ her: 'Elle', him: 'Lui', tripName: 'Voyage', tripEmoji: '✈️', tripDate: null, tripBooked: null });

export const settings = {
  async load() {
    const rows = await settingsRepo.all();
    return { ...DEFAULT_SETTINGS, ...Object.fromEntries(rows.map((r) => [r.id, r.value])) };
  },
  set: (id, value) => settingsRepo.put({ id, value }),
};

export const uid = () => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;

/** Demande au navigateur de ne pas purger les données (photos !). */
export const persist = () => navigator.storage?.persist?.().catch(() => false);
