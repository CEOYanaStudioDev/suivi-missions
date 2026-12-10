import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { launch, openApp, makeDemo, FAKE_FILE } from './helpers.mjs';

let browser;
before(async () => { browser = await launch(); });
after(async () => { await browser?.close(); });

test('la fusion garde les modifications des deux côtés', async () => {
  const { page, context, errors } = await openApp(browser);
  const r = await page.evaluate(() => {
    const remote = JSON.parse(JSON.stringify(db));
    const later = new Date(Date.now() + 5000).toISOString();
    // Côté fichier : un collègue termine une tâche et note un fait.
    const rm = remote.operations[1].missions[0];
    rm.tasks[0].status = 'Terminé'; rm.tasks[0].updatedAt = later; rm.tasks[0].updatedBy = remote.people[1].id;
    rm.journal.push({ id: 'fait-distant', date: '2026-01-01', text: 'Fait distant', updatedAt: later, updatedBy: remote.people[1].id });
    // Côté local : le DO modifie une autre tâche, en supprime une et ajoute une mission.
    const op = db.operations[0];
    op.missions[0].tasks[1].notes = 'Note locale';
    const removed = op.missions[0].tasks[4].id; op.missions[0].tasks.splice(4, 1);
    op.missions.push({ id: uid(), title: 'Mission locale', ownerId: '', due: '', status: 'À faire', blocked: false, blockReason: '', waitingFor: '', notes: '', category: '', tasks: [], journal: [] });
    stampChanges();
    const merged = mergeDb(db, remote);
    const all = flatten(merged.db).map;
    return {
      remoteChanged: merged.remoteChanged,
      remoteStatus: all.get(rm.tasks[0].id).data.status,
      remoteFact: all.has('fait-distant'),
      localNote: all.get(op.missions[0].tasks[1].id).data.notes,
      removedGone: !all.has(removed),
      tombstone: merged.db.deleted.some(t => t.id === removed),
      localMission: merged.db.operations[0].missions.some(m => m.title === 'Mission locale')
    };
  });
  assert.deepEqual(r, { remoteChanged: true, remoteStatus: 'Terminé', remoteFact: true, localNote: 'Note locale', removedGone: true, tombstone: true, localMission: true });
  assert.deepEqual(errors, []);
  await context.close();
});

test('sur un même élément, la modification la plus récente l\'emporte', async () => {
  const { page, context } = await openApp(browser);
  const r = await page.evaluate(() => {
    const remote = JSON.parse(JSON.stringify(db));
    const t = db.operations[0].missions[0].tasks[0];
    t.notes = 'locale'; t.updatedAt = '2030-01-01T10:00:00.000Z';
    const rt = remote.operations[0].missions[0].tasks[0];
    rt.notes = 'distante'; rt.updatedAt = '2030-01-01T10:00:30.000Z';
    return flatten(mergeDb(db, remote).db).map.get(t.id).data.notes;
  });
  assert.equal(r, 'distante');
  await context.close();
});

test('deux postes enregistrent dans le même fichier sans s\'écraser', async () => {
  const { page, context, errors } = await openApp(browser);
  await page.addScriptTag({ content: FAKE_FILE });
  const r = await page.evaluate(async () => {
    const f = makeFakeFile(JSON.stringify(db));
    fileHandle = f; resetBase(); lastFileMod = f.mod;
    // 1. Ce poste termine une tâche.
    const t1 = db.operations[0].missions[0].tasks[0]; t1.status = 'Terminé'; persist(); await writeFile();
    // 2. Un autre poste ajoute une tâche dans le fichier.
    const other = JSON.parse(f.content);
    const stampNow = new Date(Date.now() + 1000).toISOString();
    other.operations[1].missions[1].tasks.push({ id: 'ajout-distant', title: 'Ajout distant', status: 'À faire', ownerId: '', due: '', blocked: false, blockReason: '', waitingFor: '', notes: '', updatedAt: stampNow, updatedBy: other.people[1].id, createdBy: other.people[1].id });
    f.content = JSON.stringify(other); f.mod++;
    // 3. Ce poste, sans avoir relu le fichier, modifie une autre tâche puis enregistre.
    const t2 = db.operations[0].missions[0].tasks[1]; t2.notes = 'Seconde modification'; persist(); await writeFile();
    const saved = flatten(JSON.parse(f.content)).map;
    const afterSave = { t1: saved.get(t1.id).data.status, t2: saved.get(t2.id).data.notes, distant: saved.has('ajout-distant') };
    // 4. L'autre poste supprime sa tâche : la relecture périodique doit la retirer ici aussi.
    const o2 = JSON.parse(f.content);
    o2.operations[1].missions[1].tasks = o2.operations[1].missions[1].tasks.filter(t => t.id !== 'ajout-distant');
    o2.deleted.push({ id: 'ajout-distant', at: new Date(Date.now() + 2000).toISOString(), by: o2.people[1].id });
    f.content = JSON.stringify(o2); f.mod++;
    await pollFile();
    return { afterSave, stillThere: !!findById('ajout-distant'), dirty };
  });
  assert.deepEqual(r.afterSave, { t1: 'Terminé', t2: 'Seconde modification', distant: true });
  assert.equal(r.stillThere, false, 'la suppression distante est appliquée');
  assert.equal(r.dirty, false);
  assert.deepEqual(errors, []);
  await context.close();
});

test('un poste neuf qui ouvre le fichier partagé n\'y ajoute rien et demande qui l\'utilise', async () => {
  const { page, context, errors } = await openApp(browser, { data: null, user: null });
  await page.addScriptTag({ content: FAKE_FILE });
  const shared = makeDemo();
  const r = await page.evaluate(async content => {
    const f = makeFakeFile(content);
    await loadFromHandle(f);
    const saved = JSON.parse(f.content);
    return { local: db.people.length, file: saved.people.length, ops: saved.operations.length };
  }, JSON.stringify(shared));
  assert.deepEqual(r, { local: shared.people.length, file: shared.people.length, ops: shared.operations.length });
  await page.waitForSelector('#mform [name=who]');
  assert.equal(await page.locator('#mform [name=who]:checked').count(), 0, 'aucun nom présélectionné');
  assert.deepEqual(errors, []);
  await context.close();
});

test('d\'anciennes personnes par défaut, jamais modifiées, n\'entrent pas dans le fichier partagé', async () => {
  const stale = makeDemo();
  stale.operations = []; stale.adhoc = []; stale.meetings = [];
  stale.people = stale.people.slice(0, 3).map((p, i) => ({ ...p, id: 'ancien' + i + 'abcde' }));
  const { page, context } = await openApp(browser, { data: stale, user: null });
  await page.addScriptTag({ content: FAKE_FILE });
  const shared = makeDemo();
  const names = await page.evaluate(async content => {
    const f = makeFakeFile(content);
    await loadFromHandle(f);
    return JSON.parse(f.content).people.map(p => p.id);
  }, JSON.stringify(shared));
  assert.deepEqual(names, shared.people.map(p => p.id));
  await context.close();
});

test('les autorisations réglées par le DO passent sur les autres postes', async () => {
  const { page, context, errors } = await openApp(browser);
  const r = await page.evaluate(() => {
    // Poste d'un chargé : copie locale sans réglage. Le fichier contient la grille modifiée par le DO.
    const local = JSON.parse(JSON.stringify(db));
    const remote = JSON.parse(JSON.stringify(db));
    remote.settings.permissions.charge.grid.mission.create = 'none';
    remote.settings.updatedAt = new Date(Date.now() + 1000).toISOString(); remote.settings.updatedBy = 'DO';
    const a = mergeDb(local, remote).db.settings.permissions.charge.grid.mission.create;
    // Poste du DO : il modifie la grille, le fichier vient d'une version qui ne connaissait pas les autorisations.
    const old = JSON.parse(JSON.stringify(remote)); delete old.settings.permissions; delete old.settings.doCode; delete old.settings.updatedAt;
    db.settings.permissions.stagiaire.exportPerson = true; stampChanges();
    const b = mergeDb(db, old).db.settings.permissions.stagiaire.exportPerson;
    return { a, b };
  });
  assert.deepEqual(r, { a: 'none', b: true });
  assert.deepEqual(errors, []);
  await context.close();
});

test('un code effacé par le DO disparaît aussi du poste du chargé', async () => {
  const { page, context } = await openApp(browser);
  const r = await page.evaluate(async () => {
    const p = db.people[1]; p.code = await makeCode('awara'); p.updatedAt = '2030-01-01T10:00:00.000Z';
    const remote = JSON.parse(JSON.stringify(db));
    const rp = remote.people[1]; delete rp.code; rp.updatedAt = '2030-01-01T10:05:00.000Z'; rp.updatedBy = 'DO';
    return mergeDb(db, remote).db.people[1].code;
  });
  assert.equal(r, undefined);
  await context.close();
});

test('le fichier enregistre la version de l\'outil qui l\'a écrit', async () => {
  const { page, context, errors } = await openApp(browser);
  await page.addScriptTag({ content: FAKE_FILE });
  const r = await page.evaluate(async () => {
    const f = makeFakeFile(JSON.stringify(db));
    await loadFromHandle(f);
    db.operations[0].notes = 'Modifié'; persist(); await writeFile();
    return { file: JSON.parse(f.content).appVersion, app: APP_VERSION, banner: document.querySelector('#view').textContent.includes('version') };
  });
  assert.equal(r.file, r.app);
  assert.equal(r.banner, false, 'aucun avertissement entre postes à jour');
  assert.deepEqual(errors, []);
  await context.close();
});

test('les versions se comparent numéro par numéro', async () => {
  const { page, context } = await openApp(browser);
  const r = await page.evaluate(() => [cmpVersion('4.10.0', '4.9.2'), cmpVersion('4.3.0', '4.3.0'), cmpVersion('4.2.9', '4.3'), cmpVersion('', '4.3.0')]);
  assert.deepEqual(r, [1, 0, -1, -1]);
  await context.close();
});

test('un fichier écrit par une version plus récente déclenche un avertissement', async () => {
  const { page, context, errors } = await openApp(browser);
  await page.addScriptTag({ content: FAKE_FILE });
  const txt = await page.evaluate(async () => {
    const d = JSON.parse(JSON.stringify(db)); d.appVersion = '99.0.0';
    await loadFromHandle(makeFakeFile(JSON.stringify(d)));
    return document.querySelector('#view').textContent;
  });
  assert.ok(txt.includes('version 99.0.0'), 'la version du fichier est citée');
  assert.ok(txt.includes('Récupère la nouvelle version'));
  assert.deepEqual(errors, []);
  await context.close();
});

test('un poste resté sur une ancienne version est signalé, pas une simple mise à jour', async () => {
  const { page, context, errors } = await openApp(browser);
  await page.addScriptTag({ content: FAKE_FILE });
  const r = await page.evaluate(async () => {
    // Fichier venant de la 4.2, sans version : c'est la mise à jour, pas d'avertissement.
    const old = JSON.parse(JSON.stringify(db)); delete old.appVersion;
    const f = makeFakeFile(JSON.stringify(old));
    await loadFromHandle(f);
    const atLoad = document.querySelector('#view').textContent.includes('Un poste vient');
    // Puis un autre poste, resté en 4.2, réécrit le fichier : il supprime le champ appVersion.
    const other = JSON.parse(f.content); delete other.appVersion;
    other.operations[0].notes = 'Écrit par un poste en 4.2'; other.operations[0].updatedAt = new Date(Date.now() + 1000).toISOString();
    f.content = JSON.stringify(other); f.mod++;
    await pollFile();
    const afterPoll = document.querySelector('#view').textContent;
    document.querySelector('[data-a=hideOldVersion]').click();
    const hidden = !document.querySelector('#view').textContent.includes('Un poste vient');
    // Un ancien poste peut aussi réécrire le fichier sans rien y changer : l'avertissement doit revenir quand même.
    const same = JSON.parse(f.content); delete same.appVersion; same.appVersion = '4.2.0';
    f.content = JSON.stringify(same); f.mod++;
    await pollFile();
    const again = document.querySelector('#view').textContent.includes('la version 4.2.0');
    return { atLoad, warned: afterPoll.includes('Un poste vient') && afterPoll.includes('antérieure à la 4.3.0'), hidden, again };
  });
  assert.deepEqual(r, { atLoad: false, warned: true, hidden: true, again: true });
  assert.deepEqual(errors, []);
  await context.close();
});
