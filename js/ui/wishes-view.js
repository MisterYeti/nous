import { wishes, uid } from '../core/db.js';
import { formatShort, dayKey } from '../core/dates.js';
import { esc, openSheet } from './dom.js';
import { dogSvg } from './stickers.js';

const STARTERS = [
  'Cabine photo puis chocolat chaud',
  'Cours de swing improvisé dans le salon',
  'Pique-nique sous un plaid',
  'Afternoon tea à l’anglaise',
  'Une soirée sans écrans',
];

/** Onglet « Envies » : le bocal à idées, qu'on tire au sort. */
export async function renderWishes(root) {
  const all = (await wishes.all()).sort((a, b) => b.createdAt - a.createdAt);
  const todo = all.filter((w) => !w.doneAt);
  const done = all.filter((w) => w.doneAt).sort((a, b) => b.doneAt.localeCompare(a.doneAt));

  root.innerHTML = `
    <header class="view-head">
      <h2 class="view-title">Le bocal à envies</h2>
      <p class="view-sub">On y glisse des idées, on en tire une quand on ne sait pas quoi faire.</p>
    </header>
    <section class="jar">
      <div class="jar-glass" aria-hidden="true">${todo.slice(0, 14).map((_, i) => `<span class="paper" style="--i:${i}"></span>`).join('')}</div>
      <button class="btn btn-primary" type="button" id="draw" ${todo.length ? '' : 'disabled'}>Tirer une envie au sort</button>
    </section>
    <form class="inline-form" id="addWish">
      <input name="text" maxlength="120" placeholder="Glisser une idée dans le bocal…" autocomplete="off">
      <button class="btn btn-primary" type="submit">+</button>
    </form>
    ${!all.length ? `<p class="view-sub">Besoin d’inspiration ? ${STARTERS.map((s) => `<button type="button" class="chip" data-starter="${esc(s)}">${esc(s)}</button>`).join(' ')}</p>` : ''}
    <ul class="wishes">
      ${todo.map((w) => `<li><span>${esc(w.text)}</span><button type="button" class="chip" data-done="${w.id}">Fait ✓</button></li>`).join('')}
    </ul>
    ${done.length ? `<h3 class="section-title">Déjà vécues</h3>
      <ul class="wishes wishes-done">${done.map((w) => `<li><span>${esc(w.text)}</span><small>${esc(formatShort(w.doneAt))}</small></li>`).join('')}</ul>` : ''}
  `;

  const add = (text) => text && wishes.put({ id: uid(), text, doneAt: null, createdAt: Date.now() });
  root.querySelector('#addWish').addEventListener('submit', (e) => {
    e.preventDefault();
    add(new FormData(e.currentTarget).get('text').toString().trim());
  });
  root.querySelectorAll('[data-starter]').forEach((b) => b.addEventListener('click', () => add(b.dataset.starter)));
  root.querySelectorAll('[data-done]').forEach((b) =>
    b.addEventListener('click', async () => {
      const w = todo.find((x) => x.id === b.dataset.done);
      await wishes.put({ ...w, doneAt: dayKey(), updatedAt: Date.now() });
    }),
  );
  root.querySelector('#draw').addEventListener('click', () => {
    const w = todo[Math.floor(Math.random() * todo.length)];
    openSheet(`
      <div class="draw-result">
        <div class="sticker">${dogSvg({ eyes: 'star', mouth: 'grin', ears: 40, blush: true }, { skin: 'vera', label: '' })}</div>
        <p class="draw-kicker">Le bocal a choisi :</p>
        <p class="draw-text">${esc(w.text)}</p>
        <div class="row">
          <button class="btn btn-primary" type="button" id="accept">On fait ça !</button>
          <button class="btn" type="button" id="again">Une autre</button>
        </div>
      </div>`, (body, close) => {
      body.querySelector('#accept').onclick = close;
      body.querySelector('#again').onclick = () => { close(); root.querySelector('#draw').click(); };
    });
  });
}
