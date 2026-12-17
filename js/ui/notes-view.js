import { notes, uid } from '../core/db.js';
import { dayKey, formatLong, formatShort } from '../core/dates.js';
import { compressImage } from '../core/image.js';
import { esc, toast, openSheet, blobUrl } from './dom.js';
import { ravioleSvg } from './raviole.js';

/** Onglet « Petits mots » : on photographie nos mots manuscrits, datés, en polaroïds. */
export async function renderNotes(root, ctx) {
  const list = (await notes.all()).sort((a, b) => b.date.localeCompare(a.date) || b.createdAt - a.createdAt);
  const tilt = (i) => (((i * 37) % 5) - 2) * 0.9;

  root.innerHTML = `
    <header class="view-head">
      <h2 class="view-title">Nos petits mots</h2>
      <p class="view-sub">${list.length ? `${list.length} mot${list.length > 1 ? 's' : ''} gardé${list.length > 1 ? 's' : ''} précieusement` : 'Ceux qu’on se laisse sur la table, sous l’oreiller, dans un sac…'}</p>
    </header>
    <label class="btn btn-primary btn-wide">
      <span aria-hidden="true">📷</span> Ajouter un petit mot
      <input type="file" id="noteInput" accept="image/*" capture="environment" hidden>
    </label>
    ${list.length ? `
      <ul class="polaroids">
        ${list.map((n, i) => `
          <li class="polaroid" style="--tilt:${tilt(i)}deg">
            <button type="button" data-open="${n.id}" aria-label="Voir le mot du ${esc(formatLong(n.date))}">
              <img src="${blobUrl(n.image)}" alt="" loading="lazy">
              <span class="polaroid-caption">${esc(n.caption || formatShort(n.date))}</span>
              <span class="polaroid-meta">${esc(formatShort(n.date))} · ${esc(n.author === 'him' ? ctx.settings.him : ctx.settings.her)}</span>
            </button>
          </li>`).join('')}
      </ul>` : `
      <div class="empty-state">
        <div class="sticker">${ravioleSvg({ face: 'love' })}</div>
        <p>Le premier mot vous attend.</p>
      </div>`}
  `;

  root.querySelector('#noteInput').addEventListener('change', async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (file) editNote({ file }, ctx);
  });
  root.querySelectorAll('[data-open]').forEach((b) =>
    b.addEventListener('click', () => viewNote(list.find((n) => n.id === b.dataset.open), ctx)),
  );
}

function editNote({ file, note }, ctx) {
  const preview = note ? blobUrl(note.image) : URL.createObjectURL(file);
  openSheet(`
    <h3 class="sheet-title">${note ? 'Modifier le mot' : 'Nouveau petit mot'}</h3>
    <img class="sheet-photo" src="${preview}" alt="">
    <form class="form" id="noteForm">
      <label class="field"><span>Date</span><input type="date" name="date" value="${esc(note?.date ?? dayKey())}" required></label>
      <fieldset class="segmented">
        <legend>Écrit par</legend>
        <label><input type="radio" name="author" value="her" ${note?.author !== 'him' ? 'checked' : ''}><span>${esc(ctx.settings.her)}</span></label>
        <label><input type="radio" name="author" value="him" ${note?.author === 'him' ? 'checked' : ''}><span>${esc(ctx.settings.him)}</span></label>
      </fieldset>
      <label class="field"><span>Une légende (facultatif)</span><input name="caption" maxlength="80" value="${esc(note?.caption ?? '')}" placeholder="« Have a lovely day »"></label>
      <button class="btn btn-primary" type="submit">Garder ce mot</button>
    </form>`, (body, close) => {
    body.querySelector('#noteForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      const form = Object.fromEntries(new FormData(e.currentTarget));
      const image = note?.image ?? (await compressImage(file));
      await notes.put({ id: note?.id ?? uid(), createdAt: note?.createdAt ?? Date.now(), updatedAt: Date.now(), image, ...form });
      close();
      toast('Mot rangé dans la boîte 💌');
    });
  });
}

function viewNote(note, ctx) {
  openSheet(`
    <img class="sheet-photo sheet-photo-full" src="${blobUrl(note.image)}" alt="">
    <p class="sheet-caption">${esc(note.caption || '')}</p>
    <p class="sheet-meta">${esc(formatLong(note.date))} · écrit par ${esc(note.author === 'him' ? ctx.settings.him : ctx.settings.her)}</p>
    <div class="row">
      <button class="btn" type="button" id="editNote">Modifier</button>
      <button class="btn btn-danger" type="button" id="deleteNote">Supprimer</button>
    </div>`, (body, close) => {
    body.querySelector('#editNote').onclick = () => { close(); editNote({ note }, ctx); };
    body.querySelector('#deleteNote').onclick = async () => {
      if (!confirm('Supprimer ce petit mot ?')) return;
      await notes.remove(note.id);
      close();
    };
  });
}
