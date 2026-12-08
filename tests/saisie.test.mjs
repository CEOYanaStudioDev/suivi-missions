import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { launch, openApp, DO } from './helpers.mjs';

let browser;
before(async () => { browser = await launch(); });
after(async () => { await browser?.close(); });

const selectedOwner = page => page.$eval('#mform [name=ownerId]', e => e.options[e.selectedIndex].text);

test('le responsable est présélectionné d\'après le référent de l\'opération', async () => {
  const { page, context, errors } = await openApp(browser);
  await page.click('#nav [data-v="ops"]');
  await page.click('.ocard:has-text("TRANCHE 2")');
  await page.click('.hero [data-a=newMission]');
  assert.equal(await selectedOwner(page), 'Théo MARTIN', 'nouvelle mission');
  await page.click('#mform .modal-actions [data-a=closeModal]');
  await page.click('.mission >> nth=0 >> .m-act [data-a=newTask]');
  assert.equal(await selectedOwner(page), 'Théo MARTIN', 'nouvelle tâche');
  assert.deepEqual(errors, []);
  await context.close();
});

test('une tâche créée est horodatée et signée, puis se termine d\'un clic', async () => {
  const { page, context, errors } = await openApp(browser);
  await page.click('#nav [data-v="ops"]');
  await page.click('.ocard:has-text("TRANCHE 1")');
  await page.click('.mission >> nth=0 >> .m-act [data-a=newTask]');
  await page.fill('#mform [name=title]', 'Tâche de test');
  await page.click('#mform button[type=submit]');
  const t = await page.evaluate(() => { const x = allItems().find(x => x.item.title === 'Tâche de test'); return x.item; });
  assert.ok(t.createdAt, 'date de création enregistrée');
  assert.equal(t.createdBy, DO);
  assert.equal(t.updatedBy, DO);
  await page.click(`#t-${t.id} .chk`);
  assert.equal(await page.evaluate(id => findById(id).item.status, t.id), 'Terminé');
  assert.deepEqual(errors, []);
  await context.close();
});

test('la date de création des anciens éléments se déduit de leur identifiant', async () => {
  const { page, context } = await openApp(browser);
  const r = await page.evaluate(() => ({ total: allItems().length, dated: allItems().filter(x => x.item.createdAt).length }));
  assert.equal(r.dated, r.total);
  await context.close();
});

test('un fait s\'ajoute au journal par le bouton comme par la touche Entrée', async () => {
  const { page, context, errors } = await openApp(browser);
  await page.click('#nav [data-v="ops"]');
  await page.click('.ocard:has-text("TRANCHE 1")');
  await page.locator('details.journal').first().locator('summary').click();
  const facts = () => page.evaluate(() => db.operations.find(o => o.name.includes('TRANCHE 1')).missions[0].journal.map(j => j.text));
  await page.locator('details.journal').first().locator('[name=jtext]').fill('Fait saisi au bouton');
  await page.locator('details.journal').first().locator('form button').click();
  await page.locator('details.journal').first().locator('[name=jtext]').fill('Fait saisi au clavier');
  await page.keyboard.press('Enter');
  const all = await facts();
  assert.ok(all.includes('Fait saisi au bouton'), 'ajout par le bouton');
  assert.ok(all.includes('Fait saisi au clavier'), 'ajout par la touche Entrée');
  assert.deepEqual(errors, []);
  await context.close();
});

test('un intitulé vide est refusé', async () => {
  const { page, context } = await openApp(browser);
  const before = await page.evaluate(() => db.adhoc.length);
  await page.click('[data-a=toggleNew]');
  await page.click('#newmenu [data-a=newAdhoc]');
  await page.click('#mform button[type=submit]');
  assert.equal(await page.evaluate(() => db.adhoc.length), before);
  assert.ok(await page.locator('#mform').count(), 'la fenêtre reste ouverte');
  await context.close();
});
