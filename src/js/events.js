/* ============ Événements ============ */
// Actions réservées au DO quels que soient les réglages. Les autres sont contrôlées une à une selon les autorisations.
const DO_ONLY = new Set(['newPerson','editPerson','togglePerson','delPerson','resetCode','importJson','applyCharte','theme','loadLogo','officialLogo','delLogo','toggleBanner','resetPerms','delDoCode']);
const REFUSED = 'Ton profil ne permet pas cette action';
document.addEventListener('mousedown', e => { if(e.target.id === 'modal') closeModal(); });
document.addEventListener('click', async e => {
  if(!e.target.closest('.search') && !e.target.closest('.newmenu')) closeDropdowns();
  const el = e.target.closest('[data-a]'); if(!el) return;
  if(el.tagName === 'SELECT' || e.target.tagName === 'SELECT' || e.target.tagName === 'OPTION') return;
  const a = el.dataset.a, id = el.dataset.id;
  if(a !== 'toggleNew') closeDropdowns();
  if(DO_ONLY.has(a) && !isDO()){ toast('Action réservée au directeur opérationnel', true); return; }
  const no = () => toast(REFUSED, true);
  if(el.closest('#gresults')){ $('#gsearch').value = ''; }
  switch(a){
    case 'nav': go({view: el.dataset.v}); break;
    case 'toggleNew': $('#newmenu').classList.toggle('hidden'); $('#gresults').classList.add('hidden'); break;
    case 'scrollTo': { const t = document.getElementById(el.dataset.t); if(t && t.offsetHeight){ t.scrollIntoView({behavior:'smooth', block:'start'}); } else toast('Rien à afficher dans cette rubrique'); break; }
    case 'openFile': if(!fsSupported && !isDO()) { no(); break; } openDataFile(); break;
    case 'newFile': newDataFile(); break;
    case 'reconnect': reconnect(); break;
    case 'exportJson': exportJson(); break;
    case 'importJson': importJson(); break;
    case 'closeModal': closeModal(); break;
    case 'newOp': if(!canCreate('op')){ no(); break; } opForm(); break;
    case 'quickMission': if(!canCreate('mission')){ no(); break; } quickMission(); break;
    case 'quickMeeting': quickMeeting(); break;
    case 'openOp': go({view:'op', id}); break;
    case 'editOp': { const op = db.operations.find(o => o.id === id); if(!op) break; if(!canEdit('op', op)){ no(); break; } opForm(op); break; }
    case 'delOp': { const op = db.operations.find(o => o.id === id); if(op && !canRemove('op', op)){ no(); break; } if(op && confirm('Supprimer l’opération « ' + op.name + ' » et toutes ses missions ?')){ db.operations = db.operations.filter(o => o.id !== id); persist(); go({view:'ops'}); toast('Opération supprimée'); } break; }
    case 'newMission': { const op = db.operations.find(o => o.id === el.dataset.op); if(!op) break; if(!canCreate('mission', {op})){ no(); break; } itemForm('Mission', null, {list: op.missions, opName: op.name, defOwner: op.ownerId, op}); break; }
    case 'newTask': { const op = db.operations.find(o => o.id === el.dataset.op); const m = op && op.missions.find(x => x.id === el.dataset.m); if(!m) break; if(!canCreate('task', {op, mission: m})){ no(); break; } itemForm('Tâche', null, {list: m.tasks, opName: m.title, defOwner: m.ownerId || op.ownerId, op, mission: m}); break; }
    case 'newAdhoc': if(!canCreate('adhoc')){ no(); break; } itemForm('Ponctuelle', null, {list: db.adhoc}); break;
    case 'editItem': { const r = resolve(el.dataset.path); if(!r.item) break; if(!canEditR(r)){ no(); break; } itemForm(r.kind, r.item, r); break; }
    case 'delItem': { const r = resolve(el.dataset.path); if(r.item && !canRemoveR(r)){ no(); break; } if(r.item && confirm('Supprimer « ' + r.item.title + ' » ?' + (r.kind === 'Mission' && r.item.tasks.length ? ' Ses ' + r.item.tasks.length + ' tâche(s) seront aussi supprimées.' : ''))){ r.list.splice(r.list.indexOf(r.item), 1); persist(); render(); toast('Élément supprimé'); } break; }
    case 'toggleDone': { const r = resolve(el.dataset.path); if(r.item && !canEditR(r)){ no(); break; } if(r.item){ r.item.status = r.item.status === 'Terminé' ? 'À faire' : 'Terminé'; persist(); render(); toast(r.item.status === 'Terminé' ? 'Tâche terminée' : 'Tâche rouverte'); } break; }
    case 'goItem': { const r = resolve(el.dataset.path); if(r.kind === 'Ponctuelle'){ ui.adhocOwner = ''; go({view:'adhoc'}); const t = document.getElementById('t-' + r.item.id); if(t){ t.scrollIntoView({block:'center'}); flash(t); } } else if(r.op){ ui.catFilter = ''; go({view:'op', id: r.op.id}); const target = document.getElementById((r.kind === 'Tâche' ? 't-' : 'm-') + r.item.id); if(target){ target.scrollIntoView({block:'center'}); flash(target); } } break; }
    case 'meetPerson': ui.meetPerson = id; render(); break;
    case 'newMeeting': if(!canWriteMeeting(id)){ no(); break; } meetingForm(id); break;
    case 'editMeeting': { const m = db.meetings.find(x => x.id === id); if(!m) break; if(!canChangeMeeting(m)){ no(); break; } meetingForm(m.personId, m); break; }
    case 'delMeeting': if(!canChangeMeeting(db.meetings.find(x => x.id === id))){ no(); break; } if(confirm('Supprimer ce compte rendu ?')){ db.meetings = db.meetings.filter(x => x.id !== id); persist(); render(); } break;
    case 'newPerson': personForm(); break;
    case 'editPerson': personForm(person(id)); break;
    case 'togglePerson': { const p = person(id); p.active = p.active === false; persist(); render(); toast(p.active ? 'Personne réactivée' : 'Personne archivée'); break; }
    case 'delPerson': {
      const p = person(id); const used = allItems().some(x => x.item.ownerId === id) || db.operations.some(o => o.ownerId === id) || db.meetings.some(m => m.personId === id);
      if(used){ alert(p.name + ' a des opérations, tâches ou comptes rendus. Archive plutôt la personne pour garder l’historique, ou réattribue d’abord ses éléments.'); break; }
      if(confirm('Supprimer ' + p.name + ' ?')){ db.people = db.people.filter(x => x.id !== id); persist(); render(); } break;
    }
    case 'exportPerson': if(!canExportPerson(id)){ no(); break; } exportPerson(id); break;
    case 'exportGlobal': if(!canExportGlobal()){ no(); break; } exportGlobal(); break;
    case 'print': window.print(); break;
    case 'catFilter': ui.catFilter = el.dataset.c; render(); break;
    case 'scope': setScope(el.dataset.s); render(); break;
    case 'chooseUser': chooseUser(false); break;
    case 'askCode': if(storedUser()) askCode(storedUser()); break;
    case 'myCode': codeForm(); break;
    case 'hideOldVersion': fileVersion.older = null; render(); break;
    case 'resetCode': { const p = person(id); if(p && p.code && confirm('Effacer le code d\u2019accès de ' + p.name + ' ? La personne en choisira un nouveau à sa prochaine connexion.')){ delete p.code; persist(); render(); toast('Code effacé'); } break; }
    case 'delDoCode': if(codeOf(ME) && confirm('Supprimer le code du profil directeur opérationnel ? N\u2019importe qui sur un poste pourra alors choisir ce profil.')){ db.settings.doCode = null; rememberCode(ME); persist(); render(); toast('Code supprimé'); } break;
    case 'resetPerms': if(confirm('Rétablir les autorisations par défaut pour les deux rôles ?')){ db.settings.permissions = defaultPermissions(); persist(); render(); toast('Autorisations par défaut rétablies'); } break;
    case 'prepMeet': if(!isDO() && id !== currentUser()) break; ui.meetPerson = id; go({view:'meet'}); break;
    case 'clearFilters': ui.opFilter = {owner:'', type:'', phase:'', q:'', sector:''}; render(); break;
    case 'delJournal': { const r = resolve(`mission:${el.dataset.op}:${el.dataset.m}`); const je = r.item && r.item.journal.find(x => x.id === id); if(je && !canRemove('journal', je, {op: r.op, mission: r.item})){ no(); break; } if(r.item && confirm('Supprimer cette entrée du journal ?')){ r.item.journal = r.item.journal.filter(x => x.id !== id); ui.openJournals.add(r.item.id); persist(); render(); } break; }
    case 'editJournal': { const r = resolve(`mission:${el.dataset.op}:${el.dataset.m}`); const en = r.item && r.item.journal.find(x => x.id === id); if(en && !canEdit('journal', en, {op: r.op, mission: r.item})){ no(); break; } if(en){ const t = prompt('Modifier l’entrée du journal :', en.text); if(t !== null && t.trim()){ en.text = t.trim(); ui.openJournals.add(r.item.id); persist(); render(); } } break; }
    case 'loadLogo': loadLogo(); break;
    case 'officialLogo': db.settings.logo = ''; db.settings.officialLogo = true; persist(); render(); toast('Logo officiel rétabli'); break;
    case 'delLogo': db.settings.logo = ''; db.settings.officialLogo = false; persist(); render(); break;
    case 'theme': setTheme(el.dataset.c); break;
    case 'toggleBanner': db.settings.showBanner = false; persist(); render(); toast('Bannière masquée (réactivable dans Paramètres)'); break;
    case 'applyCharte': Object.assign(db.settings, {themeColor:'#2B2A29', logo:'', officialLogo:true, showBanner:true}); persist(); render(); toast('Charte EPFA appliquée'); break;
  }
});
function flash(el){ el.style.transition = 'box-shadow .3s'; el.style.boxShadow = '0 0 0 3px var(--focus)'; setTimeout(() => el.style.boxShadow = '', 1800); }
document.addEventListener('change', e => {
  const el = e.target;
  if(el.name === 'blocked' && el.closest('#mform')){ const w = $('#brWrap'); if(w) w.hidden = !el.checked; return; }
  if(el.dataset.change === 'status'){ const r = resolve(el.dataset.path); if(r.item && !canEditR(r)){ toast(REFUSED, true); render(); return; } if(r.item){ r.item.status = el.value; persist(); render(); } }
  else if(el.dataset.change === 'adhocOwner'){ ui.adhocOwner = el.value; render(); }
  else if(el.dataset.filter && el.tagName === 'SELECT'){ ui.opFilter[el.dataset.filter] = el.value; render(); }
  else if(el.dataset.perm){
    if(!isDO()) return;
    const [role, k, a] = el.dataset.perm.split('.'), P = db.settings.permissions[role]; if(!P) return;
    if(a) P.grid[k][a] = el.value;
    else if(k === 'meetings') P.meetings = el.value;
    else P[k] = el.checked;
    persist(); toast('Autorisation enregistrée');
  }
  else if(el.dataset.setting){
    if(!isDO()) return;
    const k = el.dataset.setting, s = db.settings;
    if(k === 'alertDays') s.alertDays = Math.max(0, Number(el.value) || 0);
    else if(['budgetInIndividual','showProgress','showBudget','showBanner'].includes(k)) s[k] = el.checked;
    else if(['types','phases','categories','interlocutors'].includes(k)){ const l = el.value.split('\n').map(x => x.trim()).filter(Boolean); if(l.length) s[k] = l; }
    else if(k === 'themeColor'){ setTheme(el.value); return; }
    else s[k] = el.value;
    persist(); renderBrand(); toast('Paramètre enregistré');
  }
});
let searchSel = 0;
document.addEventListener('input', e => {
  const el = e.target;
  if(el.id === 'gsearch'){ searchSel = 0; renderSearch(); return; }
  if(el.dataset.filter === 'q'){ ui.opFilter.q = el.value; const pos = el.selectionStart; render(); const n = document.querySelector('[data-filter="q"]'); n.focus(); n.setSelectionRange(pos, pos); }
  else if(el.dataset.setting === 'appTitle' || el.dataset.setting === 'appSubtitle'){ db.settings[el.dataset.setting] = el.value; renderBrand(); }
  else if(el.dataset.setting === 'datePrefix'){ db.settings.datePrefix = el.value; const pv = $('#prefixPreview'); if(pv) pv.textContent = datePrefix(); }
});
document.addEventListener('focusin', e => { if(e.target.id === 'gsearch' && e.target.value.trim().length >= 2) renderSearch(); });
function setTheme(c){
  const rgb = hexToRgb(c); if(!rgb) return;
  db.settings.themeColor = rgbToHex(rgb); persist(); render();
  if(luminance(rgb) > .3) toast('Couleur claire : le texte blanc des boutons risque d’être peu lisible', true);
}
document.addEventListener('submit', e => {
  if(e.target.id === 'mform'){ e.preventDefault(); if(modalSubmit) modalSubmit(); return; }
  if(e.target.classList.contains('jform')){
    e.preventDefault();
    const f = e.target, r = resolve(`mission:${f.dataset.op}:${f.dataset.m}`);
    const text = f.jtext.value.trim(); if(!text || !r.item) return;
    if(!canCreate('journal', {op: r.op, mission: r.item})){ toast(REFUSED, true); return; }
    r.item.journal.push({id: uid(), date: f.jdate.value, text});
    ui.openJournals.add(r.item.id); persist(); render();
    const nf = document.querySelector(`form.jform[data-m="${f.dataset.m}"] [name=jtext]`); if(nf) nf.focus();
  }
});
document.addEventListener('toggle', e => { const d = e.target; if(d.classList && d.classList.contains('journal')){ if(d.open) ui.openJournals.add(d.dataset.mid); else ui.openJournals.delete(d.dataset.mid); } }, true);
document.addEventListener('keydown', e => {
  const modalOpen = !$('#modal').classList.contains('hidden');
  if(e.key === 'Escape'){ if(modalOpen) closeModal(); else { closeDropdowns(); if(document.activeElement && document.activeElement.id === 'gsearch') document.activeElement.blur(); } return; }
  if(modalOpen) return;
  const typing = /INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName || '');
  if((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k' || (e.key === '/' && !typing)){ e.preventDefault(); $('#gsearch').focus(); $('#gsearch').select(); return; }
  if(document.activeElement && document.activeElement.id === 'gsearch'){
    const items = [...document.querySelectorAll('#gresults .sr')]; if(!items.length) return;
    if(e.key === 'ArrowDown' || e.key === 'ArrowUp'){ e.preventDefault(); searchSel = (searchSel + (e.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length; items.forEach((x, i) => x.classList.toggle('sel', i === searchSel)); items[searchSel].scrollIntoView({block:'nearest'}); }
    else if(e.key === 'Enter'){ e.preventDefault(); items[searchSel].click(); }
    return;
  }
  if(!typing && e.altKey && e.key.toLowerCase() === 'n'){ e.preventDefault(); $('#newmenu').classList.toggle('hidden'); }
});

let toastTimer;
function toast(msg, err){ const t = $('#toast'); t.innerHTML = ic(err ? 'alert' : 'checkc') + '<span>' + esc(msg) + '</span>'; t.className = 'show' + (err ? ' err' : ''); t.setAttribute('role', err ? 'alert' : 'status'); clearTimeout(toastTimer); toastTimer = setTimeout(() => t.className = '', 3200); }
function download(blob, name){ const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000); }
