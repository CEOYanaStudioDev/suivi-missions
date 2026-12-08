/* ============ Navigation, barre supérieure ============ */
const TABS = [
  ['Pilotage', [['dash','Tableau de bord','dash'],['wait','En attente','hourglass'],['ops','Opérations','map'],['adhoc','Tâches ponctuelles','listc'],['meet','Points hebdo','calcheck']]],
  ['Organisation', [['team','Équipe','users'],['export','Exports','download'],['settings','Paramètres','sliders']]]
];
function navCount(k){
  const all = allItems();
  if(k === 'dash'){ const n = all.filter(x => isOpen(x) && alertOf(x.item) === 'late').length; return n ? [n, 'red'] : null; }
  if(k === 'wait'){ const me = all.filter(x => x.item.status !== 'Terminé' && waitsMe(x)).length; const n = all.filter(x => x.item.status !== 'Terminé' && (x.item.waitingFor || '').trim()).length; return n ? [n, me ? 'amber' : ''] : null; }
  if(k === 'ops') return db.operations.length ? [db.operations.length, ''] : null;
  if(k === 'adhoc'){ const n = db.adhoc.filter(t => t.status !== 'Terminé' && t.status !== 'Suspendu').length; return n ? [n, ''] : null; }
  return null;
}
function renderNav(){
  const cur = route.view === 'op' ? 'ops' : route.view;
  $('#nav').innerHTML = TABS.map(([g, items]) => `<div class="nav-g">${g}</div>` + items.filter(([k]) => isDO() || k !== 'settings').map(([k, l, icn]) => { const c = navCount(k); return `<a class="nav-i ${cur === k ? 'active' : ''}" data-a="nav" data-v="${k}" title="${l}">${ic(icn)}<span>${l}</span>${c ? `<span class="cnt ${c[1]}">${c[0]}</span>` : ''}</a>`; }).join('')).join('');
}
function renderTop(){
  $('#topbar').innerHTML = `<div class="search">${ic('search')}<input id="gsearch" placeholder="Rechercher une opération, une mission, une tâche, une personne…" autocomplete="off" aria-label="Recherche globale"><kbd>Ctrl K</kbd><div id="gresults" class="dropdown hidden" role="listbox"></div></div>
  <span class="grow"></span>
  ${btn('printer', '', 'data-a="print" title="Imprimer la page"', 'ghost')}
  <div class="newmenu">${btn('plus', 'Nouveau', 'data-a="toggleNew" aria-haspopup="true"', 'primary')}
    <div id="newmenu" class="dropdown hidden" role="menu">
      ${isDO() ? `<div class="mi" data-a="newOp"><span class="mi-ic">${ic('map')}</span><div><b>Opération</b><span class="s">Nouvelle fiche opération</span></div></div>` : ''}
      <div class="mi" data-a="quickMission"><span class="mi-ic">${ic('target')}</span><div><b>Mission</b><span class="s">Dans une opération existante</span></div></div>
      <div class="mi" data-a="newAdhoc"><span class="mi-ic">${ic('listc')}</span><div><b>Tâche ponctuelle</b><span class="s">Hors opération</span></div></div>
      ${isDO() ? `<div class="mi" data-a="quickMeeting"><span class="mi-ic">${ic('calcheck')}</span><div><b>Compte rendu</b><span class="s">Après un point individuel</span></div></div>
      <div class="mi" data-a="newPerson"><span class="mi-ic">${ic('userplus')}</span><div><b>Personne</b><span class="s">Chargé(e) ou stagiaire</span></div></div>` : ''}
    </div></div>`;
}
const norm = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
function highlight(t, q){ const n = norm(t), i = n.indexOf(q); if(i < 0) return esc(t); return esc(t.slice(0, i)) + '<mark>' + esc(t.slice(i, i + q.length)) + '</mark>' + esc(t.slice(i + q.length)); }
function searchAll(raw){
  const q = norm(raw).trim(); if(q.length < 2) return [];
  const r = [];
  for(const o of db.operations) if(norm(o.name).includes(q)) r.push({icon:'map', t:o.name, s:'Opération · ' + (o.type || '') + (o.phase ? ' · ' + o.phase : ''), a:`data-a="openOp" data-id="${o.id}"`});
  for(const p of db.people) if(norm(p.name).includes(q)) r.push({icon:'user', t:p.name, s:'Équipe · préparer le point', a:`data-a="prepMeet" data-id="${p.id}"`});
  for(const x of allItems()) if(norm(x.item.title).includes(q) || norm(x.item.notes).includes(q)) r.push({icon: x.kind === 'Mission' ? 'target' : x.kind === 'Ponctuelle' ? 'listc' : 'circle', t:x.item.title, s:x.kind + ' · ' + (x.op ? x.op.name : 'hors opération') + (x.item.status === 'Terminé' ? ' · terminé' : ''), a:`data-a="goItem" data-path="${itemPath(x)}"`});
  return r.slice(0, 14).map(e => Object.assign(e, {q}));
}
function renderSearch(){
  const inp = $('#gsearch'), box = $('#gresults');
  const res = searchAll(inp.value);
  if(!inp.value.trim() || inp.value.trim().length < 2){ box.classList.add('hidden'); return; }
  box.innerHTML = res.length ? res.map((e, i) => `<div class="sr ${i === 0 ? 'sel' : ''}" ${e.a}>${ic(e.icon)}<div><div>${highlight(e.t, e.q)}</div><div class="small muted">${esc(e.s)}</div></div></div>`).join('') : `<div class="empty sm">${ic('search')}<span>Aucun résultat</span></div>`;
  box.classList.remove('hidden');
}
function closeDropdowns(){ $('#gresults')?.classList.add('hidden'); $('#newmenu')?.classList.add('hidden'); }

function go(r){ route = r; render(); window.scrollTo(0, 0); }
function render(){
  if(route.view === 'settings' && !isDO()) route = {view: 'dash'};
  renderBrand(); renderNav(); renderFileStatus();
  const v = {dash: viewDash, wait: viewWait, ops: viewOps, op: viewOp, adhoc: viewAdhoc, meet: viewMeet, team: viewTeam, export: viewExport, settings: viewSettings}[route.view] || viewDash;
  let banner = '';
  if(!fileHandle && route.view !== 'settings'){
    banner = pendingHandle
      ? `<div class="banner">${ic('refresh')}<span class="bt">Ton fichier de données <b>${esc(pendingHandle.name)}</b> doit être reconnecté (Edge le demande à chaque ouverture).</span>${btn('refresh', 'Reconnecter', 'data-a="reconnect"', 'primary')}</div>`
      : `<div class="banner">${ic('alert')}<span class="bt">${isDO() ? 'Les données ne sont gardées que dans le navigateur. Enregistre-les dans un fichier sur ton disque ou le réseau partagé pour ne rien perdre.' : 'Ouvre le fichier de données partagé sur le réseau pour travailler avec l\u2019équipe. Tant qu\u2019il n\u2019est pas ouvert, tes modifications restent sur ce poste.'}</span>${fsSupported ? (isDO() ? btn('save', 'Créer le fichier de données', 'data-a="newFile"', 'primary') + btn('folder', 'Ouvrir un fichier', 'data-a="openFile"') : btn('folder', 'Ouvrir le fichier partagé', 'data-a="openFile"', 'primary')) : btn('download', 'Télécharger une sauvegarde', 'data-a="exportJson"')}</div>`;
  }
  $('#view').innerHTML = banner + v();
}
