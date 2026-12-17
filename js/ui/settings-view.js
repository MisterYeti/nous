import * as db from '../core/db.js';
import { exportAll, importAll } from '../core/backup.js';
import { dayKey } from '../core/dates.js';
import { esc, openSheet, toast, downloadFile } from './dom.js';

/** Feuille « Réglages » : prénoms, voyage, sauvegarde & échange entre téléphones. */
export function openSettings(ctx) {
  const s = ctx.settings;
  openSheet(`
    <h3 class="sheet-title">Réglages</h3>
    <form class="form" id="settingsForm">
      <div class="row">
        <label class="field"><span>Elle</span><input name="her" value="${esc(s.her)}" maxlength="20"></label>
        <label class="field"><span>Lui</span><input name="him" value="${esc(s.him)}" maxlength="20"></label>
      </div>
      <div class="row">
        <label class="field field-emoji"><span>Emoji</span><input name="tripEmoji" maxlength="4" value="${esc(s.tripEmoji)}"></label>
        <label class="field"><span>Le voyage</span><input name="tripName" maxlength="30" value="${esc(s.tripName)}"></label>
      </div>
      <button class="btn btn-primary" type="submit">Enregistrer</button>
    </form>
    <h4 class="section-title">Sauvegarde & partage</h4>
    <p class="hint">Tout est stocké sur ce téléphone, nulle part ailleurs. Pour partager avec l’autre téléphone : « Exporter », AirDrop du fichier, puis « Importer » de l’autre côté (rien n’est écrasé, tout est fusionné).</p>
    <div class="row">
      <button class="btn" type="button" id="exportBtn">Exporter</button>
      <label class="btn">Importer<input type="file" id="importInput" accept="application/json,.json" hidden></label>
    </div>
    <p class="signature">Tommy <span aria-hidden="true">♥</span></p>`, (body, close) => {
    body.querySelector('#settingsForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      for (const [k, v] of new FormData(e.currentTarget)) await db.settings.set(k, String(v).trim());
      close();
      ctx.refresh();
    });
    body.querySelector('#exportBtn').addEventListener('click', async () => {
      downloadFile(`nous-${dayKey()}.json`, await exportAll(db));
      toast('Sauvegarde prête 📦');
    });
    body.querySelector('#importInput').addEventListener('change', async (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      try {
        const n = await importAll(db, await file.text());
        close();
        ctx.refresh();
        toast(`Importé : ${n.notes} mots, ${n.days} jours, ${n.moments} moments`);
      } catch (err) {
        toast(err.message);
      }
    });
  });
}
