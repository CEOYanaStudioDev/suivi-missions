/* ============ Modales et formulaires ============ */
let modalSubmit = null;
let lastFocus = null;
function openModal(title, bodyHtml, onSubmit, submitLabel = 'Enregistrer', icon = 'pencil'){
  lastFocus = document.activeElement;
  $('#modal-box').innerHTML = `<form id="mform" novalidate><div class="modal-h"><span class="mh-ic">${ic(icon)}</span><h3 id="mtitle">${title}</h3>${ibtn('x', 'Fermer', 'data-a="closeModal"')}</div><div class="modal-b">${bodyHtml}</div><div class="modal-actions">${btn('', 'Annuler', 'data-a="closeModal"')}<button type="submit" class="btn primary">${ic('check')}<span>${submitLabel}</span></button></div></form>`;
  $('#modal').classList.remove('hidden');
  modalSubmit = onSubmit;
  const first = $('#mform .modal-b input:not([type=checkbox]):not([type=radio]), #mform .modal-b textarea, #mform .modal-b select'); if(first) first.focus();
}
function closeModal(){ $('#modal').classList.add('hidden'); modalSubmit = null; if(lastFocus && lastFocus.focus) try { lastFocus.focus(); } catch(e){} }
const fv = name => { const el = $('#mform [name="' + name + '"]'); if(!el) return undefined; if(el.type === 'radio'){ const c = $('#mform [name="' + name + '"]:checked'); return c ? c.value : ''; } return el.type === 'checkbox' ? el.checked : el.value.trim(); };
const fsec = (icon, title, content) => `<div class="fsec"><div class="fsec-h">${ic(icon)}<span>${title}</span></div><div class="fields">${content}</div></div>`;
function requireField(name, label){ const el = $('#mform [name="' + name + '"]'); if(el && !el.value.trim()){ el.focus(); el.setAttribute('aria-invalid', 'true'); toast(label + ' est obligatoire', true); return false; } return true; }

function opForm(op){
  const lock = !op && ownerLocked('op');
  op = op || {name:'', type: db.settings.types[0] || '', phase: db.settings.phases[0] || '', ownerId: lock ? currentUser() : (charges()[0]?.id || ME), sector:'', progress: 0, budgetPrev:'', budgetEng:'', budgetPaye:'', notes:''};
  const isNew = !op.id, S = db.settings;
  openModal(isNew ? 'Nouvelle opération' : 'Modifier l’opération',
    fsec('map', 'Identification', `
      <div class="field full"><label>Nom de l’opération *</label><input name="name" value="${esc(op.name)}" placeholder="Ex. ZAC des Palmiers tranche 1"></div>
      <div class="field"><label>Type</label><select name="type">${opts(S.types, op.type, '')}</select></div>
      <div class="field"><label>Phase</label><select name="phase">${opts(S.phases, op.phase, '')}</select></div>
      <div class="field"><label>Chargé référent</label><select name="ownerId">${lock ? lockedOwnerOptions([...myOpOwners()], op.ownerId) : ownerOptions(op.ownerId, false)}</select></div>
      <div class="field full"><label>Secteur d’intervention (couleur de la charte)</label><div class="sector-pick"><label style="--c:#D8DAD4"><input type="radio" name="sector" value="" ${!op.sector ? 'checked' : ''}><i></i>Aucun</label>${SECTORS.map(([n, c]) => `<label style="--c:${c}"><input type="radio" name="sector" value="${esc(n)}" ${op.sector === n ? 'checked' : ''}><i></i>${esc(n)}</label>`).join('')}</div></div>`) +
    (S.showProgress || S.showBudget ? fsec('euro', 'Avancement et budget', `
      ${S.showProgress ? `<div class="field"><label>Avancement (%)</label><input name="progress" type="number" min="0" max="100" value="${esc(op.progress)}"></div>` : ''}
      ${S.showBudget ? `<div class="field"><label>Budget prévisionnel (€)</label><input name="budgetPrev" inputmode="decimal" value="${esc(op.budgetPrev)}"></div>
      <div class="field"><label>Engagé (€)</label><input name="budgetEng" inputmode="decimal" value="${esc(op.budgetEng)}"></div>
      <div class="field"><label>Payé (€)</label><input name="budgetPaye" inputmode="decimal" value="${esc(op.budgetPaye)}"></div>` : ''}`) : '') +
    fsec('info', 'Notes', `<div class="field full"><textarea name="notes" aria-label="Notes">${esc(op.notes)}</textarea></div>`),
  () => {
    if(!requireField('name', 'Le nom')) return;
    if(isNew ? !canCreate('op', {}, {ownerId: fv('ownerId')}) : !canEdit('op', op)){ toast('Ton profil ne permet pas d\u2019enregistrer cette opération', true); return; }
    const data = {name: fv('name'), type: fv('type'), phase: fv('phase'), ownerId: fv('ownerId'), sector: fv('sector') || '', notes: fv('notes')};
    if(fv('progress') !== undefined) data.progress = Math.max(0, Math.min(100, Number(fv('progress')) || 0));
    for(const k of ['budgetPrev','budgetEng','budgetPaye']) if(fv(k) !== undefined) data[k] = num(fv(k));
    if(isNew){ const n = Object.assign({id: uid(), missions: [], progress: 0, budgetPrev:'', budgetEng:'', budgetPaye:''}, data); db.operations.push(n); persist(); closeModal(); go({view:'op', id:n.id}); toast('Opération créée'); }
    else { Object.assign(op, data); persist(); closeModal(); render(); toast('Opération mise à jour'); }
  }, isNew ? 'Créer' : 'Enregistrer', 'map');
}
function itemForm(kind, item, ctx){
  const K = KIND_OF[kind], pctx = {op: ctx && ctx.op, mission: ctx && ctx.mission};
  const lock = !item && ownerLocked(K, pctx);
  item = item || {title:'', ownerId: lock ? currentUser() : (ctx && ctx.defOwner) || (kind === 'Ponctuelle' ? (charges()[0]?.id || ME) : ''), due:'', status:'À faire', blocked:false, blockReason:'', waitingFor:'', category:'', notes:''};
  const isNew = !item.id;
  const label = {Mission:'mission', 'Tâche':'tâche', Ponctuelle:'tâche ponctuelle'}[kind];
  const icon = {Mission:'target', 'Tâche':'circle', Ponctuelle:'listc'}[kind];
  openModal((isNew ? 'Nouvelle ' : 'Modifier la ') + label + (ctx && ctx.opName ? ' · ' + esc(ctx.opName) : ''),
    fsec(icon, 'Description', `
      <div class="field full"><label>Intitulé *</label><input name="title" value="${esc(item.title)}" placeholder="${kind === 'Mission' ? 'Ex. Lancer le marché de MOE' : 'Commence par un verbe : relancer, préparer, transmettre…'}"></div>
      ${kind === 'Mission' ? `<div class="field"><label>Catégorie</label><select name="category">${opts(db.settings.categories, item.category, '(aucune)')}</select></div>` : ''}`) +
    fsec('calendar', 'Responsable et planning', `
      <div class="field"><label>Responsable</label><select name="ownerId">${lock ? lockedOwnerOptions([currentUser()], item.ownerId) : kind === 'Ponctuelle' ? ownerOptions(item.ownerId, false) : ownerOptions(item.ownerId, true, kind === 'Mission' ? '(référent de l’opération)' : '(responsable de la mission)')}</select></div>
      <div class="field"><label>Échéance</label><input type="date" name="due" value="${esc(item.due)}"></div>
      <div class="field"><label>Statut</label><select name="status">${opts(STATUTS, item.status)}</select></div>`) +
    fsec('hourglass', 'Suivi', `
      <div class="field"><label>En attente de</label><input name="waitingFor" list="dl-interloc" value="${esc(item.waitingFor)}" placeholder="DO, DG, DGTM, prestataire…"><datalist id="dl-interloc">${db.settings.interlocutors.map(i => `<option value="${esc(i)}">`).join('')}</datalist></div>
      <div class="field"><label>&nbsp;</label><label class="check"><input type="checkbox" name="blocked" ${item.blocked ? 'checked' : ''}> Point de blocage à traiter</label></div>
      <div class="field full" id="brWrap" ${item.blocked ? '' : 'hidden'}><label>Nature du blocage (l’obstacle, pas l’action)</label><input name="blockReason" value="${esc(item.blockReason)}"></div>
      <div class="field full"><div class="toggle-note"><b>Bloqué</b> : un obstacle à lever, à traiter en réunion. <b>Suspendu</b> (statut) : mise en pause décidée par la hiérarchie ou un partenaire, hors alertes. <b>En attente de</b> : une autre personne ou un autre service doit répondre ou agir.</div></div>`) +
    fsec('info', 'Notes', `<div class="field full"><textarea name="notes" aria-label="Notes">${esc(item.notes)}</textarea></div>`) + (item.createdAt ? `<div class="small muted" style="display:flex;gap:6px;align-items:center;flex-wrap:wrap">${ic('history')}Créé le ${fmtStamp(item.createdAt)}${item.createdBy ? ' par ' + esc(pName(item.createdBy)) : ''}${item.updatedAt && item.updatedAt !== item.createdAt ? ' · modifié le ' + fmtStamp(item.updatedAt) + (item.updatedBy ? ' par ' + esc(pName(item.updatedBy)) : '') : ''}</div>` : ''),
  () => {
    if(!requireField('title', 'L’intitulé')) return;
    if(isNew ? !canCreate(K, pctx, {ownerId: fv('ownerId')}) : !canEditR({kind, item, op: ctx.op, mission: ctx.mission})){ toast('Ton profil ne permet pas d\u2019enregistrer cet élément', true); return; }
    const data = {title: fv('title'), ownerId: fv('ownerId'), due: fv('due'), status: fv('status'), blocked: fv('blocked'), blockReason: fv('blocked') ? fv('blockReason') : '', waitingFor: fv('waitingFor'), notes: fv('notes')};
    if(kind === 'Mission') data.category = fv('category');
    if(isNew){ const n = Object.assign({id: uid(), createdAt: new Date().toISOString()}, data); if(kind === 'Mission'){ n.tasks = []; n.journal = []; } ctx.list.push(n); }
    else Object.assign(item, data);
    persist(); closeModal(); render(); toast(isNew ? label.charAt(0).toUpperCase() + label.slice(1) + ' ajoutée' : 'Modifications enregistrées');
  }, isNew ? 'Ajouter' : 'Enregistrer', icon);
}
function personForm(p){
  p = p || {name:'', role:'charge', attachedTo: null, active: true};
  const isNew = !p.id;
  openModal(isNew ? 'Ajouter une personne' : 'Modifier ' + esc(p.name), fsec('user', 'Identité et rattachement', `
    <div class="field full"><label>Nom *</label><input name="name" value="${esc(p.name)}" placeholder="Prénom NOM"></div>
    <div class="field"><label>Rôle</label><select name="role"><option value="charge" ${p.role === 'charge' ? 'selected' : ''}>Chargé(e) d’opérations</option><option value="stagiaire" ${p.role === 'stagiaire' ? 'selected' : ''}>Stagiaire</option></select></div>
    <div class="field"><label>Rattachement (stagiaire)</label><select name="attachedTo"><option value="${ME}" ${p.attachedTo === ME ? 'selected' : ''}>Directeur opérationnel</option>${charges().filter(c => c.id !== p.id).map(c => `<option value="${c.id}" ${p.attachedTo === c.id ? 'selected' : ''}>${esc(c.name)}</option>`).join('')}</select></div>`), () => {
    if(!requireField('name', 'Le nom')) return;
    const data = {name: fv('name'), role: fv('role'), attachedTo: fv('role') === 'stagiaire' ? fv('attachedTo') : null};
    if(isNew) db.people.push(Object.assign({id: uid(), active: true}, data)); else Object.assign(p, data);
    persist(); closeModal(); render(); toast(isNew ? 'Personne ajoutée' : 'Modifications enregistrées');
  }, isNew ? 'Ajouter' : 'Enregistrer', 'userplus');
}
function meetingForm(personId, m){
  m = m || {date: isoToday(), notes:'', decisions:'', actions:'', nextAgenda:'', linkedItems:[]};
  const isNew = !m.id;
  const linked = new Set(m.linkedItems || []);
  const cands = allItems().filter(x => ((x.owner === personId && x.item.status !== 'Terminé') || linked.has(x.item.id)) && !(x.kind === 'Mission' && x.item.tasks.length && !linked.has(x.item.id)));
  const groups = {};
  for(const x of cands){ const g = x.op ? x.op.name : 'Tâches ponctuelles'; (groups[g] = groups[g] || []).push(x); }
  const checklist = Object.keys(groups).length ? `<div class="checklist">${Object.entries(groups).map(([g, xs]) => `<div class="grp">${esc(g)}</div>${xs.map(x => `<label><input type="checkbox" name="lk" value="${x.item.id}" ${linked.has(x.item.id) ? 'checked' : ''}> <span>${x.kind === 'Tâche' ? '<span class="muted">' + esc(x.mission.title) + ' › </span>' : ''}${esc(x.item.title)}</span></label>`).join('')}`).join('')}</div>` : '<div class="small muted">Aucune tâche ouverte.</div>';
  openModal((isNew ? 'Compte rendu · ' : 'Modifier le compte rendu · ') + esc(pName(personId)),
    fsec('calendar', 'Réunion', `<div class="field"><label>Date du point *</label><input type="date" name="date" value="${esc(m.date)}"></div>
      <div class="field full"><label>Échanges</label><textarea name="notes">${esc(m.notes)}</textarea></div>
      <div class="field full"><label>Décisions (une par ligne)</label><textarea name="decisions">${esc(m.decisions)}</textarea></div>`) +
    fsec('link', 'Tâches suivies pendant le point', `<div class="field full">${checklist}<div class="hint">Coche les tâches existantes dont vous avez parlé : leur état à jour s’affichera dans le compte rendu.</div></div>`) +
    fsec('listc', 'Nouvelles actions', `<div class="field full"><label>Une par ligne, seulement si elles n’existent pas déjà</label><textarea name="actions">${esc(m.actions)}</textarea></div>
      ${isNew && canCreate('adhoc', {}, {ownerId: personId}) ? `<div class="field"><label class="check"><input type="checkbox" name="mkTasks"> Transformer en tâches ponctuelles</label></div><div class="field"><label>Échéance de ces tâches</label><input type="date" name="actDue"></div>` : ''}`) +
    fsec('flag', 'Prochain point', `<div class="field full"><label>Ordre du jour (une ligne par sujet)</label><textarea name="nextAgenda">${esc(m.nextAgenda)}</textarea></div>`),
  () => {
    if(!requireField('date', 'La date')) return;
    if(isNew ? !canWriteMeeting(personId) : !canChangeMeeting(m)){ toast('Ton profil ne permet pas d\u2019enregistrer ce compte rendu', true); return; }
    const data = {date: fv('date'), notes: fv('notes'), decisions: fv('decisions'), actions: fv('actions'), nextAgenda: fv('nextAgenda'), linkedItems: [...document.querySelectorAll('#mform [name=lk]:checked')].map(i => i.value)};
    if(isNew){
      if(fv('mkTasks') && lines(data.actions).length){
        const due = fv('actDue');
        for(const a of lines(data.actions)){ const t = {id: uid(), createdAt: new Date().toISOString(), title: a, ownerId: personId, due, status: 'À faire', blocked: false, blockReason: '', waitingFor: '', notes: 'Issue du point du ' + fmtD(data.date)}; db.adhoc.push(t); data.linkedItems.push(t.id); }
        data.actions = '';
      }
      db.meetings.push(Object.assign({id: uid(), personId}, data));
    } else Object.assign(m, data);
    persist(); closeModal(); ui.meetPerson = personId; if(route.view !== 'meet') go({view:'meet'}); else render(); toast('Compte rendu enregistré');
  }, 'Enregistrer', 'calcheck');
}
let accessPending = false;
function checkUser(){
  if(accessPending) return;
  const u = storedUser();
  const known = u === ME || !!person(u);
  const ask = f => { accessPending = true; setTimeout(() => { accessPending = false; if($('#modal').classList.contains('hidden')) f(); }, 300); };
  if((!u && db.people.length) || (u && !known)) ask(() => chooseUser(true));
  else if(u && !codeOk(u)) ask(() => askCode(u));
}
function chooseUser(first){
  const cur = storedUser();
  const opts2 = [[ME, 'Directeur opérationnel']].concat(activePeople().map(p => [p.id, p.name]));
  openModal(first ? 'Qui utilise l’outil sur ce poste ?' : 'Changer d’utilisateur', fsec('user', 'Utilisateur', `<div class="field full who">${opts2.map(([id, n]) => `<label><input type="radio" name="who" value="${id}" ${id === cur ? 'checked' : ''}>${avatar(id, 'sm')}<span class="grow">${esc(n)}</span>${codeOf(id) ? ic('lock') : ''}</label>`).join('')}<div class="hint">Ton nom est enregistré sur chaque mission, tâche ou fait que tu crées ou modifies. Le choix est mémorisé sur ce poste. Si ton profil a un code, il est demandé une fois sur chaque poste.</div></div>`), () => {
    const v = fv('who'); if(!v){ toast('Choisis ton nom dans la liste', true); return; }
    if(!codeOk(v)) return askCode(v);
    loginAs(v);
  }, 'Valider', 'user');
}
function loginAs(v){
  setCurrentUser(v); ui.meetPerson = isDO() ? ui.meetPerson : v;
  closeModal(); renderTop(); render(); toast('Connecté : ' + pName(v));
}
// Saisie du code d'un profil. Le DO peut aussi saisir son code de secours.
function askCode(id){
  const doProfile = id === ME;
  openModal('Code d’accès · ' + esc(pName(id)), fsec('lock', 'Code', `<div class="field full"><label>${doProfile ? 'Code d’accès ou code de secours' : 'Ton code d’accès'}</label><input type="password" name="code" autocomplete="off"></div>
    <div class="field full"><div class="hint">Le code est demandé une fois sur ce poste. ${doProfile ? 'Code oublié : saisis le code de secours noté à la création, tu choisiras ensuite un nouveau code.' : 'Code oublié : demande au directeur opérationnel de l’effacer, tu en choisiras un nouveau.'}</div></div>
    <div class="field full"><button type="button" class="link" data-a="chooseUser">Ce n’est pas moi, changer d’utilisateur</button></div>`), async () => {
    const code = fv('code'), c = codeOf(id);
    if(!code){ toast('Saisis le code', true); return; }
    if(!c){ loginAs(id); return; }
    try {
      if(await checkCode(code, c.salt, c.hash)){ rememberCode(id); loginAs(id); return; }
      if(doProfile && c.rsalt && await checkCode(cleanRescue(code), c.rsalt, c.rhash)){ rememberCode(id); loginAs(id); toast('Code de secours accepté. Choisis un nouveau code.'); codeForm(); return; }
    } catch(e){ toast('Vérification impossible dans ce navigateur : ' + e.message, true); return; }
    const el = $('#mform [name=code]'); el.value = ''; el.setAttribute('aria-invalid', 'true'); el.focus();
    toast('Code incorrect', true);
  }, 'Valider', 'lock');
}
// Choix ou changement du code de l'utilisateur connecté. Pour le DO, un nouveau code de secours est créé à chaque fois.
function codeForm(){
  const u = currentUser(); if(!u) return;
  const doProfile = u === ME;
  openModal(codeOf(u) ? 'Changer mon code d’accès' : 'Choisir mon code d’accès', fsec('lock', 'Code d’accès', `<div class="field"><label>Nouveau code (4 caractères au moins)</label><input type="password" name="code1" autocomplete="new-password"></div>
    <div class="field"><label>Confirme le code</label><input type="password" name="code2" autocomplete="new-password"></div>
    <div class="field full"><div class="hint">Ce code évite qu’un collègue travaille sous ton nom par erreur. Il ne protège pas les données : le fichier partagé reste lisible et modifiable hors de l’outil.${doProfile ? ' Un code de secours te sera affiché une seule fois, à noter hors de l’outil.' : ''}</div></div>`), async () => {
    const a = fv('code1'), b = fv('code2');
    if(a.length < 4){ toast('Le code doit faire 4 caractères au moins', true); return; }
    if(a !== b){ toast('Les deux saisies sont différentes', true); return; }
    let rescue = '';
    try {
      const c = await makeCode(a);
      if(doProfile){ rescue = newRescueCode(); const r = await makeCode(cleanRescue(rescue)); db.settings.doCode = {salt: c.salt, hash: c.hash, rsalt: r.salt, rhash: r.hash}; }
      else { const p = person(u); if(!p) return; p.code = c; }
    } catch(e){ toast('Impossible de créer le code dans ce navigateur : ' + e.message, true); return; }
    rememberCode(u); persist(); closeModal(); render();
    if(rescue) showRescue(rescue); else toast('Code enregistré');
  }, 'Enregistrer', 'lock');
}
function showRescue(code){
  openModal('Ton code de secours', fsec('shield', 'À noter maintenant', `<div class="field full"><div class="rescue" aria-label="Code de secours">${esc(code)}</div>
    <div class="hint">Il permet de retrouver l’accès au profil de directeur opérationnel si tu oublies ton code. Il ne sera plus affiché. Note-le sur papier ou dans un endroit sûr, hors du fichier de données.</div></div>`), () => closeModal(), 'C’est noté', 'check');
}
function lockedOwnerOptions(ids, sel){ return ids.filter(id => id === ME || person(id)).map(id => `<option value="${id}" ${id === sel ? 'selected' : ''}>${esc(pName(id))}</option>`).join(''); }
function quickMeeting(){
  if(!isDO()) return canWriteMeeting(currentUser()) ? meetingForm(currentUser()) : toast(REFUSED, true);
  const people = activePeople(); if(!people.length) return toast('Ajoute d’abord une personne', true);
  openModal('Nouveau compte rendu', fsec('user', 'Avec qui ?', `<div class="field full"><select name="pid">${people.map(p => `<option value="${p.id}" ${p.id === ui.meetPerson ? 'selected' : ''}>${esc(p.name)}</option>`).join('')}</select></div>`), () => meetingForm(fv('pid')), 'Continuer', 'calcheck');
}
function quickMission(){
  if(!db.operations.length) return canCreate('op') ? opForm() : toast('Aucune opération pour l\u2019instant', true);
  const cur = route.view === 'op' ? route.id : '';
  openModal('Nouvelle mission', fsec('map', 'Dans quelle opération ?', `<div class="field full"><select name="oid">${[...db.operations].sort((a, b) => a.name.localeCompare(b.name, 'fr')).map(o => `<option value="${o.id}" ${o.id === cur ? 'selected' : ''}>${esc(o.name)}</option>`).join('')}</select></div>`), () => {
    const op = db.operations.find(o => o.id === fv('oid')); if(!op) return;
    route = {view:'op', id: op.id}; render();
    itemForm('Mission', null, {list: op.missions, opName: op.name, defOwner: op.ownerId, op});
  }, 'Continuer', 'target');
}

/* ============ Résolution des chemins d'éléments ============ */
function resolve(path){
  const [k, a, b, c] = path.split(':');
  if(k === 'adhoc') return {kind:'Ponctuelle', item: db.adhoc.find(t => t.id === a), list: db.adhoc};
  const op = db.operations.find(o => o.id === a); if(!op) return {};
  if(k === 'mission') return {kind:'Mission', op, item: op.missions.find(m => m.id === b), list: op.missions};
  const m = op.missions.find(x => x.id === b); if(!m) return {};
  return {kind:'Tâche', op, mission: m, item: m.tasks.find(t => t.id === c), list: m.tasks};
}
