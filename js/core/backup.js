/**
 * Sauvegarde & échange entre nos deux téléphones (AirDrop d'un fichier .json).
 * Fusion par `id` : l'élément le plus récent gagne, rien n'est jamais supprimé par un import.
 */

/** Fusion pure de deux listes d'éléments identifiés par `id`. */
export function mergeById(local, incoming, stamp = (x) => x.updatedAt ?? x.createdAt ?? 0) {
  const map = new Map(local.map((x) => [x.id, x]));
  for (const item of incoming) {
    const current = map.get(item.id);
    if (!current || stamp(item) >= stamp(current)) map.set(item.id, item);
  }
  return [...map.values()];
}

export const blobToDataUrl = (blob) => new Promise((resolve, reject) => {
  const r = new FileReader();
  r.onload = () => resolve(r.result);
  r.onerror = () => reject(r.error);
  r.readAsDataURL(blob);
});

export const dataUrlToBlob = async (url) => (await fetch(url)).blob();

/** Sérialise toutes les collections (images en data URL). */
export async function exportAll(db) {
  const [notes, days, wishes, moments, settings] = await Promise.all([db.notes.all(), db.days.all(), db.wishes.all(), db.moments.all(), db.settings.load()]);
  const notesOut = await Promise.all(notes.map(async (n) => ({ ...n, image: n.image ? await blobToDataUrl(n.image) : null })));
  return JSON.stringify({ app: 'nous', version: 1, exportedAt: new Date().toISOString(), notes: notesOut, days, wishes, moments, settings });
}

/** Importe et fusionne un fichier d'export. */
export async function importAll(db, text) {
  const data = JSON.parse(text);
  if (data?.app !== 'nous') throw new Error('Ce fichier ne vient pas de Nous');
  const notesIn = await Promise.all((data.notes ?? []).map(async (n) => ({ ...n, image: n.image ? await dataUrlToBlob(n.image) : null })));
  const [notes, days, wishes, moments] = await Promise.all([db.notes.all(), db.days.all(), db.wishes.all(), db.moments.all()]);
  await db.notes.putMany(mergeById(notes, notesIn));
  await db.days.putMany(mergeById(days, data.days ?? [], () => 0));
  await db.wishes.putMany(mergeById(wishes, data.wishes ?? []));
  await db.moments.putMany(mergeById(moments, data.moments ?? []));
  for (const [k, v] of Object.entries(data.settings ?? {})) await db.settings.set(k, v);
  return { notes: notesIn.length, days: (data.days ?? []).length, wishes: (data.wishes ?? []).length, moments: (data.moments ?? []).length };
}
