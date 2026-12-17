import { settings } from '../core/db.js';
import { countdown, formatLong } from '../core/dates.js';
import { esc, openSheet } from './dom.js';

/**
 * Onglet « Voyage » : compte à rebours + check-list des envies sur place.
 * Nom, emoji, dates et check-list viennent des réglages (rien de perso dans le code public).
 */
export async function renderTrip(root, ctx) {
  const s = ctx.settings;
  const list = Array.isArray(s.tripList) ? s.tripList : [];

  if (!s.tripDate) {
    root.innerHTML = `
      <header class="view-head">
        <h2 class="view-title">${esc(s.tripName)} ${esc(s.tripEmoji)}</h2>
        <p class="view-sub">Le prochain voyage à deux, et tout ce qu’on veut y faire.</p>
      </header>
      <section class="trip-hero">
        <p class="trip-label">Quand part-on ?</p>
        <button class="btn btn-ghost btn-small" type="button" id="tripEdit">Choisir la date</button>
      </section>`;
    root.querySelector('#tripEdit').addEventListener('click', () => editTrip(ctx));
    return;
  }

  const c = countdown(s.tripDate, new Date(), s.tripBooked);
  root.innerHTML = `
    <header class="view-head">
      <h2 class="view-title">${esc(s.tripName)} <span aria-hidden="true">${esc(s.tripEmoji)}</span></h2>
      <p class="view-sub">${esc(formatLong(s.tripDate))}</p>
    </header>
    <section class="trip-hero">
      ${c.past ? `<p class="trip-number">On y est ! ${esc(s.tripEmoji)}</p>` : `
        <p class="trip-number"><span>${c.days}</span></p>
        <p class="trip-label">${c.days === 0 ? 'C’est aujourd’hui !!' : c.days === 1 ? 'dodo avant le départ' : 'dodos avant le départ'}</p>
        <p class="trip-small">soit ${c.weeks} semaine${c.weeks > 1 ? 's' : ''}${c.days % 7 ? ` et ${c.days % 7} jour${c.days % 7 > 1 ? 's' : ''}` : ''}</p>`}
      ${c.progress != null ? `<div class="progress" style="--p:${(c.progress * 100).toFixed(1)}%"><span></span></div>` : ''}
      <button class="btn btn-ghost btn-small" type="button" id="tripEdit">Changer la date</button>
    </section>

    <h3 class="section-title">À faire là-bas</h3>
    <ul class="checks">
      ${list.map((item, i) => `
        <li><label><input type="checkbox" data-i="${i}" ${item.done ? 'checked' : ''}><span>${esc(item.text)}</span></label></li>`).join('') || '<li class="empty">Ajoutez vos envies pour là-bas 👇</li>'}
    </ul>
    <form class="inline-form" id="tripAdd">
      <input name="text" maxlength="90" placeholder="Ajouter une envie…" autocomplete="off">
      <button class="btn btn-primary" type="submit">+</button>
    </form>
  `;

  const save = async (next) => { await settings.set('tripList', next); ctx.refresh(); };
  root.querySelectorAll('[data-i]').forEach((box) =>
    box.addEventListener('change', () => save(list.map((it, i) => (i === Number(box.dataset.i) ? { ...it, done: box.checked } : it)))),
  );
  root.querySelector('#tripAdd').addEventListener('submit', (e) => {
    e.preventDefault();
    const text = new FormData(e.currentTarget).get('text').toString().trim();
    if (text) save([...list, { text, done: false }]);
  });
  root.querySelector('#tripEdit').addEventListener('click', () => editTrip(ctx));
}

function editTrip(ctx) {
  const s = ctx.settings;
  openSheet(`
    <h3 class="sheet-title">Le voyage</h3>
    <form class="form" id="tripForm">
      <div class="row">
        <label class="field field-emoji"><span>Emoji</span><input name="tripEmoji" maxlength="4" value="${esc(s.tripEmoji)}"></label>
        <label class="field"><span>Destination</span><input name="tripName" maxlength="30" value="${esc(s.tripName)}" required></label>
      </div>
      <label class="field"><span>Départ</span><input type="date" name="tripDate" value="${esc(s.tripDate ?? '')}" required></label>
      <label class="field"><span>Réservé le (pour la barre de progression)</span><input type="date" name="tripBooked" value="${esc(s.tripBooked ?? '')}"></label>
      <button class="btn btn-primary" type="submit">Enregistrer</button>
    </form>`, (body, close) => {
    body.querySelector('#tripForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      const f = Object.fromEntries(new FormData(e.currentTarget));
      for (const k of ['tripEmoji', 'tripName', 'tripDate']) await settings.set(k, f[k]);
      await settings.set('tripBooked', f.tripBooked || null);
      close();
      ctx.refresh();
    });
  });
}
