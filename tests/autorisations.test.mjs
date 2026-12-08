import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { launch, openApp, makeDemo, DO } from './helpers.mjs';

let browser;
before(async () => { browser = await launch(); });
after(async () => { await browser?.close(); });

// Jeu de démonstration avec des autorisations modifiées. perms : {charge: {...}, stagiaire: {...}}
// où chaque rôle peut contenir grid (partielle), deleteOnlyCreated, meetings, exportPerson, exportGlobal.
function demoWith(perms = {}, edit) {
  const data = makeDemo();
  data.settings.permissions = perms;
  if (edit) edit(data);
  return data;
}
async function openAs(name, data = makeDemo()) {
  const p = data.people.find(x => x.name === name);
  return { ...(await openApp(browser, { user: p ? p.id : name, data })), data, me: p };
}
async function openOp(page, label) {
  await page.click('#nav [data-v="ops"]');
  await page.click(`.ocard:has-text("${label}")`);
}
// Recharge la page comme un nouveau lancement sur le même poste. Chrome écrit le localStorage
// de façon différée : sans cette attente, un rechargement immédiat peut relire l'ancienne valeur.
async function relaunch(page, key) {
  await page.waitForFunction(k => localStorage.getItem(k) !== null, key);
  await page.waitForTimeout(300);
  await page.reload();
  await page.waitForSelector('#nav .nav-i');
}
const modalOpen = page => page.locator('#modal:not(.hidden) #mform').count();
const clickAction = (page, attrs) => page.evaluate(attrs => {
  const b = document.createElement('button');
  for (const [k, v] of Object.entries(attrs)) b.dataset[k] = v;
  document.body.appendChild(b); b.click(); b.remove();
}, attrs);

test('un fichier sans autorisations reprend les droits de la version 4.1', async () => {
  const { page, context, errors } = await openApp(browser);
  const r = await page.evaluate(() => ({ p: db.settings.permissions, def: defaultPermissions(), code: db.settings.doCode }));
  assert.deepEqual(r.p, r.def);
  assert.equal(r.code, null);
  assert.deepEqual(r.p.charge.grid.op, { create: 'none', edit: 'none', delete: 'none' });
  assert.deepEqual(r.p.charge.grid.task, { create: 'all', edit: 'all', delete: 'all' });
  assert.equal(r.p.charge.deleteOnlyCreated, true);
  assert.equal(r.p.charge.meetings, 'read');
  assert.equal(r.p.stagiaire.grid.task.delete, 'none', 'pas de suppression pour un stagiaire');
  assert.equal(r.p.stagiaire.exportPerson, false, 'pas d\'export pour un stagiaire');
  assert.deepEqual(errors, []);
  await context.close();
});

test('des autorisations partielles ou invalides sont complétées sans perdre les réglages valides', async () => {
  const data = demoWith({ charge: { grid: { mission: { create: 'own', edit: 'n importe quoi' } }, meetings: 'write' } });
  const { page, context } = await openApp(browser, { data });
  const p = await page.evaluate(() => db.settings.permissions.charge);
  assert.equal(p.grid.mission.create, 'own');
  assert.equal(p.grid.mission.edit, 'all', 'valeur invalide remplacée par la valeur par défaut');
  assert.equal(p.meetings, 'write');
  assert.equal(p.exportPerson, true);
  await context.close();
});

test('le directeur opérationnel règle les autorisations dans Paramètres', async () => {
  const { page, context, errors } = await openApp(browser);
  await page.click('#nav [data-v="settings"]');
  assert.equal(await page.locator('table.perm').count(), 2, 'une grille par rôle');
  await page.selectOption('[data-perm="charge.mission.create"]', 'none');
  await page.uncheck('[data-perm="stagiaire.deleteOnlyCreated"]');
  await page.selectOption('[data-perm="charge.meetings"]', 'write');
  const r = await page.evaluate(() => ({ p: db.settings.permissions, stamped: !!db.settings.updatedAt }));
  assert.equal(r.p.charge.grid.mission.create, 'none');
  assert.equal(r.p.stagiaire.deleteOnlyCreated, false);
  assert.equal(r.p.charge.meetings, 'write');
  assert.ok(r.stamped, 'la modification est horodatée pour la fusion');
  await page.click('[data-a=resetPerms]');
  assert.deepEqual(await page.evaluate(() => db.settings.permissions), await page.evaluate(() => defaultPermissions()));
  assert.deepEqual(errors, []);
  await context.close();
});

test('un droit retiré masque les boutons et refuse l\'action appelée directement', async () => {
  const data = demoWith({ charge: { grid: { mission: { create: 'none' }, task: { create: 'none', edit: 'none' }, adhoc: { create: 'none' } } } });
  const { page, context, errors } = await openAs('Théo MARTIN', data);
  await openOp(page, 'TRANCHE 2');
  assert.equal(await page.locator('[data-a=newMission], [data-a=newTask]').count(), 0);
  assert.equal(await page.locator('.trow [data-a=editItem]').count(), 0, 'tâches non modifiables');
  assert.ok(await page.locator('.mission-h [data-a=editItem]').count() > 0, 'les missions restent modifiables');
  assert.ok(await page.locator('.trow select.st[disabled]').count() > 0, 'statut des tâches verrouillé');
  assert.ok(await page.locator('.trow .chk[disabled]').count() > 0, 'case « terminé » verrouillée');
  const op = data.operations.find(o => o.name.includes('TRANCHE 2')), m = op.missions[0], t = m.tasks[0];
  await clickAction(page, { a: 'newTask', op: op.id, m: m.id });
  await clickAction(page, { a: 'editItem', path: `task:${op.id}:${m.id}:${t.id}` });
  assert.equal(await modalOpen(page), 0, 'aucune fenêtre de saisie ne s\'ouvre');
  await clickAction(page, { a: 'toggleDone', path: `task:${op.id}:${m.id}:${t.id}` });
  assert.equal(await page.evaluate(id => findById(id).item.status, t.id), t.status, 'statut inchangé');
  await page.click('[data-a=toggleNew]');
  assert.equal(await page.locator('#newmenu [data-a=quickMission], #newmenu [data-a=newAdhoc]').count(), 0, 'menu « Nouveau » réduit');
  assert.deepEqual(errors, []);
  await context.close();
});

test('au niveau « les siennes », un chargé modifie ses opérations et ce dont il est responsable', async () => {
  const data = demoWith({ charge: { grid: { task: { create: 'own', edit: 'own' }, mission: { edit: 'own' } } } }, d => {
    // Une tâche de la tranche 1 (référente : Camille) confiée à Théo.
    d.operations[0].missions[0].tasks[4].ownerId = d.people.find(p => p.name === 'Théo MARTIN').id;
  });
  const { page, context, errors, me } = await openAs('Théo MARTIN', data);
  await openOp(page, 'TRANCHE 2');
  const own = await page.locator('.trow [data-a=editItem]').count();
  assert.equal(own, await page.locator('.trow').count(), 'toutes les tâches de son opération');
  await openOp(page, 'TRANCHE 1');
  assert.equal(await page.locator('.trow [data-a=editItem]').count(), 1, 'seulement la tâche dont il est responsable');
  assert.equal(await page.locator('.mission-h [data-a=editItem]').count(), 0, 'missions de Camille non modifiables');
  const op = data.operations[0], m = op.missions[0], other = m.tasks[0];
  await clickAction(page, { a: 'editItem', path: `task:${op.id}:${m.id}:${other.id}` });
  assert.equal(await modalOpen(page), 0, 'la tâche de Camille ne s\'ouvre pas');
  // Création hors de ses opérations : le responsable est forcément lui-même.
  await page.click('.mission >> nth=0 >> .m-act [data-a=newTask]');
  const options = await page.$$eval('#mform [name=ownerId] option', os => os.map(o => o.textContent));
  assert.deepEqual(options, ['Théo MARTIN']);
  await page.fill('#mform [name=title]', 'Relancer le géomètre');
  await page.click('#mform button[type=submit]');
  const t = await page.evaluate(() => allItems().find(x => x.item.title === 'Relancer le géomètre').item);
  assert.equal(t.ownerId, me.id);
  assert.deepEqual(errors, []);
  await context.close();
});

test('un stagiaire agit dans les opérations de son référent, sans suppression ni export par défaut', async () => {
  const data = demoWith({ stagiaire: { grid: { task: { edit: 'own' } } } });
  const { page, context, errors } = await openAs('Noa PETIT', data);
  await openOp(page, 'TRANCHE 1');
  const rows = await page.locator('.trow').count();
  assert.equal(await page.locator('.trow [data-a=editItem]').count(), rows, 'opération de Camille, sa référente');
  assert.equal(await page.locator('[data-a=delItem], [data-a=delJournal]').count(), 0, 'aucune suppression, même de ce qu\'il a créé');
  await openOp(page, 'TRANCHE 2');
  assert.equal(await page.locator('.trow [data-a=editItem]').count(), 0, 'opération de Théo');
  await page.click('#nav [data-v="export"]');
  assert.equal(await page.locator('[data-a=exportPerson], [data-a=exportGlobal]').count(), 0);
  assert.ok((await page.textContent('#view')).includes('aucun export'));
  assert.deepEqual(errors, []);
  await context.close();
});

test('sans la limite « ce qu\'on a créé », la suppression suit la grille', async () => {
  const data = demoWith({ charge: { deleteOnlyCreated: false } });
  const { page, context, errors } = await openAs('Théo MARTIN', data);
  await openOp(page, 'TRANCHE 1');
  assert.equal(await page.locator('.trow [data-a=delItem]').count(), await page.locator('.trow').count());
  await page.click(".trow [data-a=delItem] >> nth=0");
  assert.equal(await page.evaluate(() => db.deleted.length), 1, 'suppression effectuée et tracée');
  assert.deepEqual(errors, []);
  await context.close();
});

test('un chargé rédige ses comptes rendus et lit ceux du DO sans les modifier', async () => {
  const { page, context, errors, me } = await openAs('Théo MARTIN', demoWith({ charge: { meetings: 'write' } }));
  await page.click('#nav [data-v="meet"]');
  assert.equal(await page.locator('[data-a=editMeeting], [data-a=delMeeting]').count(), 0, 'compte rendu du DO en lecture seule');
  await page.click('.ph-act [data-a=newMeeting]');
  await page.fill('#mform [name=notes]', 'Point préparé par Théo');
  await page.click('#mform button[type=submit]');
  const m = await page.evaluate(() => db.meetings.find(x => x.notes === 'Point préparé par Théo'));
  assert.equal(m.personId, me.id);
  assert.equal(m.createdBy, me.id);
  assert.equal(await page.locator('[data-a=editMeeting]').count(), 1, 'il modifie le sien');
  await clickAction(page, { a: 'newMeeting', id: makeDemo().people[0].id });
  assert.equal(await modalOpen(page), 0, 'pas de compte rendu pour un collègue');
  assert.deepEqual(errors, []);
  await context.close();
});

test('sans accès aux comptes rendus, le point hebdo garde la préparation seulement', async () => {
  const { page, context, errors } = await openAs('Théo MARTIN', demoWith({ charge: { meetings: 'none' } }));
  await page.click('#nav [data-v="meet"]');
  const txt = await page.textContent('#view');
  assert.ok(!txt.includes('Historique des comptes rendus'));
  assert.ok(!txt.includes('Point sur les études'), 'contenu du compte rendu masqué');
  assert.ok(txt.includes('En retard'), 'la préparation reste visible');
  assert.deepEqual(errors, []);
  await context.close();
});

test('l\'export global peut être ouvert à un chargé', async () => {
  const { page, context, errors } = await openAs('Théo MARTIN', demoWith({ charge: { exportGlobal: true } }));
  await page.click('#nav [data-v="export"]');
  const [dl] = await Promise.all([page.waitForEvent('download'), page.click('[data-a=exportGlobal]')]);
  assert.match(dl.suggestedFilename(), /Suivi_global/);
  assert.deepEqual(errors, []);
  await context.close();
});

test('un poste où personne n\'a choisi son nom n\'a pas les droits du DO', async () => {
  const { page, context, errors } = await openApp(browser, { user: null });
  assert.equal(await page.evaluate(() => isDO()), false);
  const nav = await page.$$eval('#nav .nav-i', els => els.map(e => e.dataset.v));
  assert.ok(!nav.includes('settings'));
  await page.waitForSelector('#mform [name=who]');
  assert.deepEqual(errors, []);
  await context.close();
});

test('le code du DO est demandé une fois par poste, et le code de secours le remplace', async () => {
  // 1. Le DO choisit son code et note le code de secours.
  const a = await openApp(browser);
  await a.page.click('.banner [data-a=myCode]');
  await a.page.fill('#mform [name=code1]', 'palmier');
  await a.page.fill('#mform [name=code2]', 'palmier');
  await a.page.click('#mform button[type=submit]');
  const rescue = (await a.page.textContent('.rescue')).trim();
  assert.match(rescue, /^[A-Z2-9]{4}-[A-Z2-9]{4}-[A-Z2-9]{4}$/);
  await a.page.click('#mform button[type=submit]');
  assert.equal(await a.page.evaluate(() => isDO()), true, 'le poste du DO reste connecté');
  const shared = await a.page.evaluate(() => JSON.parse(JSON.stringify(db)));
  assert.ok(!JSON.stringify(shared).includes('palmier'), 'le code n\'est pas écrit en clair');
  await a.context.close();

  // 2. Un autre poste : le profil DO demande le code, un mauvais code est refusé.
  const b = await openApp(browser, { data: shared });
  await b.page.waitForSelector('#mform [name=code]');
  assert.equal(await b.page.evaluate(() => isDO()), false, 'pas de droits avant le code');
  await b.page.fill('#mform [name=code]', 'cocotier');
  await b.page.click('#mform button[type=submit]');
  await b.page.waitForTimeout(300);
  assert.equal(await b.page.evaluate(() => isDO()), false);
  await b.page.fill('#mform [name=code]', 'palmier');
  await b.page.click('#mform button[type=submit]');
  await b.page.waitForFunction(() => isDO());
  await relaunch(b.page, 'suiviDO_acces');
  await b.page.waitForTimeout(500);
  assert.equal(await modalOpen(b.page), 0, 'code mémorisé sur ce poste');
  assert.equal(await b.page.evaluate(() => isDO()), true);
  await b.context.close();

  // 3. Code oublié : le code de secours ouvre le profil et propose d'en choisir un nouveau.
  const c = await openApp(browser, { data: shared });
  await c.page.waitForSelector('#mform [name=code]');
  await c.page.fill('#mform [name=code]', rescue.toLowerCase().replace(/-/g, ' '));
  await c.page.click('#mform button[type=submit]');
  await c.page.waitForSelector('#mform [name=code1]');
  assert.equal(await c.page.evaluate(() => isDO()), true);
  await c.context.close();
});

test('le code d\'un chargé est demandé, et le DO peut l\'effacer', async () => {
  const setup = await openApp(browser);
  const data = await setup.page.evaluate(async () => {
    const d = JSON.parse(JSON.stringify(db));
    d.people.find(p => p.name === 'Théo MARTIN').code = await makeCode('awara');
    return d;
  });
  await setup.context.close();
  const theo = data.people.find(p => p.name === 'Théo MARTIN');

  const t = await openApp(browser, { user: theo.id, data });
  await t.page.waitForSelector('#mform [name=code]');
  assert.equal(await t.page.evaluate(() => currentUser()), '', 'pas d\'utilisateur reconnu avant le code');
  await t.page.fill('#mform [name=code]', 'awara');
  await t.page.click('#mform button[type=submit]');
  await t.page.waitForFunction(id => currentUser() === id, theo.id);
  await t.context.close();

  const d = await openApp(browser, { user: DO, data });
  await d.page.click('#nav [data-v="team"]');
  await d.page.click(`[data-a=resetCode][data-id="${theo.id}"]`);
  const p = await d.page.evaluate(id => person(id), theo.id);
  assert.equal(p.code, undefined, 'code effacé');
  assert.ok(p.updatedAt, 'effacement horodaté pour la fusion');
  assert.deepEqual(d.errors, []);
  await d.context.close();
});

test('le choix « Mes éléments » est libre et mémorisé sur le poste', async () => {
  const { page, context, errors } = await openAs('Théo MARTIN');
  await page.click('#nav [data-v="ops"]');
  const all = await page.locator('.ocard').count();
  assert.equal(all, 5, 'toute l\'équipe par défaut');
  await page.click('[data-a=scope][data-s=mine]');
  assert.equal(await page.locator('.ocard').count(), 1, 'ses opérations seulement');
  await relaunch(page, 'suiviDO_vue');
  await page.click('#nav [data-v="adhoc"]');
  const owners = await page.$$eval('.trow', rows => rows.length);
  assert.equal(owners, 1, 'sa tâche ponctuelle seulement, après rechargement');
  assert.deepEqual(errors, []);
  await context.close();
});
