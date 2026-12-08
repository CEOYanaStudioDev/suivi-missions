/* ============ Synchronisation à plusieurs ============ */
let baseHashes = new Map();
let lastFileMod = 0;
let syncing = false;
function hashEnt(x){ const {updatedAt, updatedBy, createdBy, ...r} = x; return JSON.stringify(r); }
function flatten(d){
  const map = new Map(), order = [];
  const add = (id, kind, parent, ref, data) => { if(!id || map.has(id)) return; map.set(id, {kind, parent, ref, data}); order.push(id); };
  add('__settings', 'settings', null, d.settings, d.settings);
  for(const p of d.people) add(p.id, 'person', null, p, p);
  for(const op of d.operations){
    const {missions, ...o} = op; add(op.id, 'op', null, op, o);
    for(const m of op.missions){
      const {tasks, journal, ...mm} = m; add(m.id, 'mission', op.id, m, mm);
      for(const t of m.tasks) add(t.id, 'task', m.id, t, t);
      for(const j of m.journal) add(j.id, 'journal', m.id, j, j);
    }
  }
  for(const t of d.adhoc) add(t.id, 'adhoc', null, t, t);
  for(const mt of d.meetings) add(mt.id, 'meeting', null, mt, mt);
  return {map, order};
}
function resetBase(){ baseHashes = new Map(); for(const [id, e] of flatten(db).map) baseHashes.set(id, hashEnt(e.data)); }
function stampChanges(){
  const now = new Date().toISOString(), me = currentUser() || (isDO() ? ME : '');
  const f = flatten(db);
  for(const [id, e] of f.map){
    const h = hashEnt(e.data);
    if(baseHashes.get(id) !== h){
      if(!baseHashes.has(id) && !e.ref.createdBy && e.kind !== 'settings') e.ref.createdBy = me;
      e.ref.updatedAt = now; e.ref.updatedBy = me; baseHashes.set(id, h);
    }
  }
  for(const id of [...baseHashes.keys()]) if(!f.map.has(id)){ db.deleted.push({id, at: now, by: me}); baseHashes.delete(id); }
}
function mergeDb(L, R){
  const fl = flatten(L), fr = flatten(R);
  const tomb = new Map();
  for(const t of [...(R.deleted || []), ...(L.deleted || [])]) if(t && t.id && (!tomb.has(t.id) || tomb.get(t.id).at < t.at)) tomb.set(t.id, t);
  const ids = [...fr.order, ...fl.order.filter(id => !fr.map.has(id))];
  const out = new Map(); let remoteChanged = false;
  for(const id of ids){
    if(tomb.has(id)){ if(fl.map.has(id)) remoteChanged = true; continue; }
    const a = fl.map.get(id), b = fr.map.get(id);
    if(a && !b && a.kind === 'person' && !a.data.updatedAt && R.people.length){ remoteChanged = true; continue; }
    let pick = a && b ? ((a.data.updatedAt || '') > (b.data.updatedAt || '') ? a : b) : (a || b);
    if(pick === b && (!a || hashEnt(a.data) !== hashEnt(b.data))) remoteChanged = true;
    out.set(id, pick);
  }
  const limit = Date.now() - 90 * 864e5;
  const deleted = [...tomb.values()].filter(t => new Date(t.at).getTime() > limit);
  const clone = x => JSON.parse(JSON.stringify(x));
  const d = {version: 3, savedAt: new Date().toISOString(), settings: null, people: [], operations: [], adhoc: [], meetings: [], deleted};
  const ops = new Map(), ms = new Map();
  for(const id of ids){ const e = out.get(id); if(!e) continue; const x = clone(e.data);
    if(e.kind === 'settings') d.settings = x;
    else if(e.kind === 'person') d.people.push(x);
    else if(e.kind === 'op'){ x.missions = []; ops.set(id, x); d.operations.push(x); }
    else if(e.kind === 'adhoc') d.adhoc.push(x);
    else if(e.kind === 'meeting') d.meetings.push(x);
  }
  for(const id of ids){ const e = out.get(id); if(!e || e.kind !== 'mission') continue; const op = ops.get(e.parent); if(!op) continue; const x = clone(e.data); x.tasks = []; x.journal = []; ms.set(id, x); op.missions.push(x); }
  for(const id of ids){ const e = out.get(id); if(!e || (e.kind !== 'task' && e.kind !== 'journal')) continue; const m = ms.get(e.parent); if(!m) continue; (e.kind === 'task' ? m.tasks : m.journal).push(clone(e.data)); }
  if(!d.settings) d.settings = clone((R.settings || L.settings));
  return {db: normalize(d), remoteChanged};
}
async function readFileDb(h){
  const f = await h.getFile();
  const txt = await f.text();
  return {fdb: txt.trim() ? normalize(JSON.parse(txt)) : null, mod: f.lastModified};
}
function saveLocal(){ try { localStorage.setItem(LS_KEY, JSON.stringify(db)); } catch(e){} }
function persist(){
  stampChanges();
  db.savedAt = new Date().toISOString();
  dirty = true;
  saveLocal();
  clearTimeout(saveTimer);
  saveTimer = setTimeout(writeFile, 500);
  renderFileStatus();
}
async function writeFile(){
  if(!fileHandle){ renderFileStatus(); return; }
  if(syncing){ clearTimeout(saveTimer); saveTimer = setTimeout(writeFile, 400); return; }
  syncing = true;
  try {
    const {fdb} = await readFileDb(fileHandle);
    let remote = false;
    if(fdb){ const r = mergeDb(db, fdb); db = r.db; remote = r.remoteChanged; }
    db.savedAt = new Date().toISOString();
    const w = await fileHandle.createWritable();
    await w.write(JSON.stringify(db, null, 2));
    await w.close();
    lastFileMod = (await fileHandle.getFile()).lastModified;
    resetBase(); saveLocal();
    dirty = false; saveError = null; lastSaved = new Date();
    if(remote){ softRender(); toast('Modifications de l’équipe intégrées'); }
  } catch(e){ saveError = e.message || String(e); toast('Enregistrement impossible : ' + saveError, true); }
  syncing = false;
  renderFileStatus();
}
async function pollFile(){
  if(!fileHandle || syncing || dirty || document.visibilityState !== 'visible') return;
  try {
    const f = await fileHandle.getFile();
    if(f.lastModified === lastFileMod) return;
    syncing = true;
    const fdb = (await f.text()).trim() ? normalize(JSON.parse(await f.text())) : null;
    lastFileMod = f.lastModified;
    if(fdb && !dirty){ const r = mergeDb(db, fdb); db = r.db; resetBase(); saveLocal(); if(r.remoteChanged){ softRender(); toast('Mises à jour reçues de l’équipe'); } }
    lastSaved = new Date();
  } catch(e){ /* fichier momentanément indisponible : nouvel essai au prochain passage */ }
  syncing = false;
  renderFileStatus();
}
function softRender(){
  const a = document.activeElement;
  const typing = a && /INPUT|TEXTAREA/.test(a.tagName) && a.closest('#view');
  if(typing){ setTimeout(softRender, 3000); return; }
  render();
}
setInterval(pollFile, 30000);
document.addEventListener('visibilitychange', () => { if(document.visibilityState === 'visible') pollFile(); });
