import { moments, uid } from '../core/db.js';
import { dayKey, formatLong } from '../core/dates.js';
import { esc, openSheet } from './dom.js';

/** Onglet « Moments » : la frise de nos grandes (et petites) dates. */
export async function renderMoments(root) {
  const list = (await moments.all()).sort((a, b) => b.date.localeCompare(a.date));
  const today = dayKey();

  root.innerHTML = `
    <header class="view-head">
      <h2 class="view-title">Nos moments</h2>
      <p class="view-sub">La frise de notre histoire, du plus récent au tout début.</p>
    </header>
    <button class="btn btn-primary btn-wide" type="button" id="addMoment">✨ Ajouter un moment</button>
    <ol class="timeline">
      ${list.map((m) => `
        <li class="${m.date > today ? 'future' : ''}">
          <button type="button" data-edit="${m.id}">
            <span class="tl-emoji" aria-hidden="true">${esc(m.emoji || '✨')}</span>
            <span class="tl-date">${esc(formatLong(m.date))}${m.date > today ? ' · bientôt' : ''}</span>
            <strong class="tl-title">${esc(m.title)}</strong>
            ${m.text ? `<span class="tl-text">${esc(m.text)}</span>` : ''}
          </button>
        </li>`).join('') || '<li class="empty">Votre premier moment ?</li>'}
    </ol>
  `;

  root.querySelector('#addMoment').addEventListener('click', () => edit());
  root.querySelectorAll('[data-edit]').forEach((b) => b.addEventListener('click', () => edit(list.find((m) => m.id === b.dataset.edit))));
}

function edit(m) {
  openSheet(`
    <h3 class="sheet-title">${m ? 'Modifier le moment' : 'Nouveau moment'}</h3>
    <form class="form" id="momentForm">
      <div class="row">
        <label class="field field-emoji"><span>Emoji</span><input name="emoji" maxlength="4" value="${esc(m?.emoji ?? '✨')}"></label>
        <label class="field"><span>Date</span><input type="date" name="date" value="${esc(m?.date ?? dayKey())}" required></label>
      </div>
      <label class="field"><span>Titre</span><input name="title" maxlength="70" value="${esc(m?.title ?? '')}" required></label>
      <label class="field"><span>Quelques mots</span><textarea name="text" rows="3" maxlength="400">${esc(m?.text ?? '')}</textarea></label>
      <button class="btn btn-primary" type="submit">Enregistrer</button>
      ${m ? '<button class="btn btn-danger" type="button" id="deleteMoment">Supprimer</button>' : ''}
    </form>`, (body, close) => {
    body.querySelector('#momentForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      const f = Object.fromEntries(new FormData(e.currentTarget));
      await moments.put({ id: m?.id ?? uid(), createdAt: m?.createdAt ?? Date.now(), updatedAt: Date.now(), ...f });
      close();
    });
    body.querySelector('#deleteMoment')?.addEventListener('click', async () => {
      if (!confirm('Supprimer ce moment ?')) return;
      await moments.remove(m.id);
      close();
    });
  });
}
