import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import ExcelJS from 'exceljs';
import { launch, openApp } from './helpers.mjs';

let browser;
const tmp = mkdtempSync(join(tmpdir(), 'suivi-'));
before(async () => { browser = await launch(); });
after(async () => { await browser?.close(); });

async function download(page, selector) {
  const [dl] = await Promise.all([page.waitForEvent('download'), page.click(selector)]);
  const file = join(tmp, dl.suggestedFilename());
  await dl.saveAs(file);
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.readFile(file);
  return { name: dl.suggestedFilename(), wb };
}
const header = ws => ws.getRow(1).values.filter(Boolean);

test('l\'export global porte le préfixe de date et les feuilles attendues', async () => {
  const { page, context, errors } = await openApp(browser);
  await page.click('#nav [data-v="export"]');
  const { name, wb } = await download(page, '[data-a=exportGlobal]');
  assert.match(name, /^\d{4}\.\d{2}\.\d{2}_Suivi_global_Direction_operationnelle\.xlsx$/);
  const sheets = wb.worksheets.map(w => w.name);
  for (const s of ['Synthèse', 'Par personne', 'Opérations', 'Retards et blocages', 'Échéances à venir', 'Suspendus', 'Tous les éléments ouverts'])
    assert.ok(sheets.includes(s), `feuille « ${s} » absente`);
  const cols = header(wb.getWorksheet('Tous les éléments ouverts'));
  for (const c of ['Opération', 'Mission', 'Tâche', 'Responsable', 'Échéance', 'Créé le', 'Ancienneté (j)', 'En attente de'])
    assert.ok(cols.includes(c), `colonne « ${c} » absente`);
  assert.ok(header(wb.getWorksheet('Opérations')).includes('Budget prév.'), 'budgets affichés par défaut');
  assert.deepEqual(errors, []);
  await context.close();
});

test('l\'export individuel ne contient pas les budgets par défaut', async () => {
  const { page, context, errors } = await openApp(browser);
  await page.click('#nav [data-v="export"]');
  const { name, wb } = await download(page, '.row:has-text("Camille DURAND") [data-a=exportPerson]');
  assert.match(name, /_Suivi_Camille_DURAND\.xlsx$/);
  assert.ok(!header(wb.getWorksheet('Opérations')).includes('Budget prév.'));
  assert.ok(wb.getWorksheet('Missions et tâches').rowCount > 1, 'des tâches sont listées');
  assert.deepEqual(errors, []);
  await context.close();
});

test('le préfixe de date des fichiers est réglable', async () => {
  const { page, context } = await openApp(browser);
  const r = await page.evaluate(() => { db.settings.datePrefix = 'EPFA_aaaammjj-'; return datePrefix(new Date(2026, 10, 18)); });
  assert.equal(r, 'EPFA_20261118-');
  await context.close();
});
