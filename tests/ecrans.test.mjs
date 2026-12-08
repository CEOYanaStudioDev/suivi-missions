import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { launch, openApp } from './helpers.mjs';

let browser;
before(async () => { browser = await launch(); });
after(async () => { await browser?.close(); });

test('chaque écran s\'affiche sans erreur pour le directeur opérationnel', async () => {
  const { page, context, errors } = await openApp(browser);
  for (const view of ['dash', 'wait', 'ops', 'adhoc', 'meet', 'team', 'export', 'settings']) {
    await page.click(`#nav [data-v="${view}"]`);
    const html = await page.innerHTML('#view');
    assert.ok(html.length > 200, `écran ${view} vide`);
  }
  await page.click('#nav [data-v="ops"]');
  await page.click('.ocard >> nth=0');
  assert.ok(await page.locator('.mission').count() > 0, 'la fiche opération affiche ses missions');
  assert.deepEqual(errors, []);
  await context.close();
});

test('le tableau de bord compte les alertes du jeu de démonstration', async () => {
  const { page, context, errors } = await openApp(browser);
  const kpi = async cls => (await page.textContent(`.kpi.${cls} .v`)).trim();
  assert.equal(await kpi('late'), '2', 'deux éléments en retard');
  assert.equal(await kpi('block'), '1', 'un point de blocage');
  assert.equal(await kpi('me'), '2', 'deux éléments attendent le DO');
  // Un élément suspendu ne compte ni en retard ni en blocage.
  const susp = await page.evaluate(() => allItems().filter(isSuspOpen).length);
  assert.equal(susp, 2, 'la mission suspendue et sa tâche sont listées à part');
  assert.deepEqual(errors, []);
  await context.close();
});

test('la recherche globale retrouve une tâche et y mène', async () => {
  const { page, context, errors } = await openApp(browser);
  await page.keyboard.press('Control+k');
  await page.keyboard.type('geotechnicien');
  await page.waitForSelector('#gresults .sr');
  await page.keyboard.press('Enter');
  assert.equal(await page.evaluate(() => route.view), 'op');
  assert.deepEqual(errors, []);
  await context.close();
});

test('la page ne déborde pas en largeur sur un téléphone', async () => {
  const { page, context } = await openApp(browser, { viewport: { width: 375, height: 800 } });
  const over = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  assert.ok(over <= 0, `débordement horizontal de ${over} px`);
  await context.close();
});
