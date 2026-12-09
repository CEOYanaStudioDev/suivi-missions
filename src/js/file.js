/* ============ Fichier de données : ouverture, reconnexion, sauvegarde JSON ============ */
async function loadFromHandle(h){
  const {fdb, mod} = await readFileDb(h);
  checkFileVersion(fdb, true);
  fileHandle = h; pendingHandle = null;
  await idbSet('handle', h);
  if(fdb){ const r = mergeDb(db, fdb); db = r.db; resetBase(); saveLocal(); lastFileMod = mod; lastSaved = new Date(); dirty = false; await writeFile(); }
  else { await writeFile(); }
  render();
  toast('Fichier connecté : ' + h.name);
  checkUser();
}
async function openDataFile(){
  if(!fsSupported) return importJson();
  try {
    const [h] = await window.showOpenFilePicker({types:[{description:'Données de suivi', accept:{'application/json':['.json']}}]});
    if(await h.requestPermission({mode:'readwrite'}) !== 'granted') return toast('Autorisation d’écriture refusée', true);
    await loadFromHandle(h);
  } catch(e){ if(e.name !== 'AbortError') toast(e.message, true); }
}
async function newDataFile(){
  if(!fsSupported) return exportJson();
  try {
    const h = await window.showSaveFilePicker({suggestedName:'suivi_missions_donnees.json', types:[{description:'Données de suivi', accept:{'application/json':['.json']}}]});
    fileHandle = h; pendingHandle = null; await idbSet('handle', h); await writeFile(); render();
    toast('Données enregistrées dans ' + h.name);
  } catch(e){ if(e.name !== 'AbortError') toast(e.message, true); }
}
async function reconnect(){
  if(!pendingHandle) return;
  try {
    if(await pendingHandle.requestPermission({mode:'readwrite'}) === 'granted') await loadFromHandle(pendingHandle);
    else toast('Autorisation refusée', true);
  } catch(e){ toast('Fichier introuvable, ouvre-le à nouveau. (' + e.message + ')', true); pendingHandle = null; renderFileStatus(); }
}
async function initFile(){
  if(!fsSupported) return;
  const h = await idbGet('handle');
  if(!h) return;
  try {
    if(await h.queryPermission({mode:'readwrite'}) === 'granted'){ await loadFromHandle(h); return; }
  } catch(e){}
  pendingHandle = h; renderFileStatus(); render();
}
function exportJson(){
  db.appVersion = APP_VERSION;
  const blob = new Blob([JSON.stringify(db, null, 2)], {type:'application/json'});
  download(blob, datePrefix() + 'suivi_missions_sauvegarde.json');
}
function importJson(){
  const inp = document.createElement('input'); inp.type = 'file'; inp.accept = '.json,application/json';
  inp.onchange = async () => {
    const f = inp.files[0]; if(!f) return;
    try { const d = normalize(JSON.parse(await f.text())); if(!confirm('Remplacer toutes les données actuelles par celles de ' + f.name + ' ?')) return; db = d; persist(); render(); toast('Données importées'); }
    catch(e){ toast('Fichier illisible : ' + e.message, true); }
  };
  inp.click();
}
window.addEventListener('beforeunload', e => { if(dirty && fileHandle){ e.preventDefault(); e.returnValue = ''; } });

function renderFileStatus(){
  const el = $('#filestatus'); if(!el) return;
  let html;
  if(fileHandle){
    const cls = saveError ? 'err' : (dirty ? '' : 'ok');
    const txt = saveError ? 'Erreur d’enregistrement' : (dirty ? 'Enregistrement…' : 'Enregistré' + (lastSaved ? ' à ' + lastSaved.toLocaleTimeString('fr-FR',{hour:'2-digit',minute:'2-digit'}) : ''));
    html = `<div class="fs"><div class="fs-l"><span class="dot ${cls}"></span><span class="fs-n" title="${esc(fileHandle.name)}">${esc(fileHandle.name)}</span></div><div class="fs-s">${txt}</div></div>`;
  } else if(pendingHandle){
    html = `<div class="fs"><div class="fs-l"><span class="dot"></span><span class="fs-n">${esc(pendingHandle.name)}</span></div><div class="fs-s">À reconnecter</div><div class="fs-b"><button data-a="reconnect">${ic('refresh')}<span>Reconnecter</span></button></div></div>`;
  } else {
    html = `<div class="fs"><div class="fs-l"><span class="dot err"></span><span class="fs-n">Aucun fichier</span></div><div class="fs-s">Copie navigateur seulement</div>${fsSupported ? `<div class="fs-b"><button data-a="openFile">${ic('folder')}<span>Ouvrir</span></button>${isDO() ? `<button data-a="newFile">${ic('save')}<span>Créer</span></button>` : ''}</div>` : ''}</div>`;
  }
  const u = currentUser();
  const ver = `<div class="fs-ver">Version ${esc(APP_VERSION)}</div>`;
  const su = storedUser();
  const who = u ? `<div class="fs-user">${avatar(u, 'sm')}<span class="fs-n">${esc(pName(u))}</span>${codeOf(u) ? `<button class="link" data-a="myCode">code</button>` : ''}<button class="link" data-a="chooseUser">changer</button></div>`
    : su && (su === ME || person(su)) ? `<div class="fs-user">${avatar(su, 'sm')}<span class="fs-n">${esc(pName(su))}</span><button class="link" data-a="askCode">code à saisir</button></div>` : '';
  el.innerHTML = who + html + ver;
}
