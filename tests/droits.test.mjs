import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { launch, openApp, makeDemo } from './helpers.mjs';

let browser;
before(async () => { browser = await launch(); });
after(async () => { await browser?.close(); });

// Ouvre l'outil au nom de Théo MARTIN, chargé d'opérations du jeu de démonstration.
async function asCharge() {
  const data = makeDemo();
  const theo = data.people.find(p => p.name === 'Théo MARTIN');
  return { ...(await openApp(browser, { user: theo.id, data })), theo };
}

test('un chargé ne voit ni les paramètres ni les actions réservées au DO', async () => {
  const { page, context, errors, theo } = await asCharge();
  const nav = await page.$$eval('#nav .nav-i', els => els.map(e => e.dataset.v));
  assert.ok(!nav.includes('settings'), 'pas d\'onglet Paramètres');
  await page.evaluate(() => go({ view: 'settings' }));
  assert.equal(await page.evaluate(() => route.view), 'dash', 'accès direct aux paramètres refusé');
  await page.click('#nav [data-v="ops"]');
  assert.equal(await page.locator('[data-a=newOp]').count(), 0, 'pas de création d\'opération');
  await page.click('.ocard:has-text("TRANCHE 2")');
  assert.equal(await page.locator('[data-a=editOp], [data-a=delOp]').count(), 0, 'opération non modifiable');
  const own = await page.evaluate(me => allItems().filter(x => x.op && x.op.name.includes('TRANCHE 2') && x.item.createdBy === me).length, theo.id);
  assert.equal(await page.locator('[data-a=delItem]').count(), own, 'la suppression se limite à ce qu\'il a créé');
  assert.deepEqual(errors, []);
  await context.close();
});

test('un chargé crée une tâche à son nom et peut supprimer ce qu\'il a créé', async () => {
  const { page, context, errors, theo } = await asCharge();
  await page.click('#nav [data-v="ops"]');
  await page.click('.ocard:has-text("TRANCHE 2")');
  const before = await page.locator('[data-a=delItem]').count();
  await page.click('.mission >> nth=0 >> .m-act [data-a=newTask]');
  await page.fill('#mform [name=title]', 'Tâche du chargé');
  await page.click('#mform button[type=submit]');
  const t = await page.evaluate(() => allItems().find(x => x.item.title === 'Tâche du chargé').item);
  assert.equal(t.createdBy, theo.id);
  assert.equal(await page.locator(`#t-${t.id} [data-a=delItem]`).count(), 1);
  assert.equal(await page.locator('[data-a=delItem]').count(), before + 1, 'les tâches des autres restent protégées');
  assert.deepEqual(errors, []);
  await context.close();
});

test('un chargé ne voit que ses comptes rendus, en lecture seule', async () => {
  const { page, context, errors } = await asCharge();
  await page.click('#nav [data-v="meet"]');
  assert.equal(await page.locator('.ptab').count(), 1, 'un seul onglet de personne');
  assert.equal(await page.locator('[data-a=newMeeting], [data-a=editMeeting], [data-a=delMeeting]').count(), 0);
  await page.click('#nav [data-v="export"]');
  assert.equal(await page.locator('[data-a=exportGlobal]').count(), 0, 'pas d\'export Directeur');
  assert.equal(await page.locator('[data-a=exportPerson]').count(), 1, 'son export individuel seulement');
  assert.deepEqual(errors, []);
  await context.close();
});

test('une action réservée appelée directement est refusée', async () => {
  const { page, context } = await asCharge();
  const before = await page.evaluate(() => db.operations.length);
  await page.evaluate(() => { const b = document.createElement('button'); b.dataset.a = 'newOp'; document.body.appendChild(b); b.click(); });
  assert.equal(await page.locator('#mform').count(), 0, 'la fenêtre de création ne s\'ouvre pas');
  assert.equal(await page.evaluate(() => db.operations.length), before);
  await context.close();
});
