/* ============ Vue : opérations ============ */
function viewOps(){
  const f = ui.opFilter, S = db.settings;
  const me = currentUser() || ME, mine = scopeMine();
  const list = db.operations.filter(o => (!mine || o.ownerId === me || allItems().some(x => x.op === o && x.owner === me)) && (!f.owner || o.ownerId === f.owner) && (!f.type || o.type === f.type) && (!f.phase || o.phase === f.phase) && (!f.sector || o.sector === f.sector) && (!f.q || norm(o.name).includes(norm(f.q)))).sort((a, b) => a.name.localeCompare(b.name, 'fr'));
  return pageHead('map', 'Opérations', `${db.operations.length} opération${db.operations.length > 1 ? 's' : ''} suivie${db.operations.length > 1 ? 's' : ''}`, (canCreate('op') ? btn('plus', 'Nouvelle opération', 'data-a="newOp"', 'primary') : '')) +
  `${scopeBar()}<div class="filters">
    <div class="sbox">${ic('search')}<input placeholder="Filtrer par nom…" data-filter="q" value="${esc(f.q)}"></div>
    <select data-filter="owner"><option value="">Tous les référents</option>${activePeople().map(p => `<option value="${p.id}" ${f.owner === p.id ? 'selected' : ''}>${esc(p.name)}</option>`).join('')}<option value="${ME}" ${f.owner === ME ? 'selected' : ''}>Directeur opérationnel</option></select>
    <select data-filter="type">${opts(S.types, f.type, 'Tous les types')}</select>
    <select data-filter="phase">${opts(S.phases, f.phase, 'Toutes les phases')}</select>
    <select data-filter="sector">${opts(SECTORS.map(s => s[0]), f.sector, 'Tous les secteurs')}</select>
    ${(f.owner || f.type || f.phase || f.q || f.sector) ? btn('x', 'Effacer', 'data-a="clearFilters"', 'sm ghost') : ''}
  </div>
  ${list.length ? `<div class="ocards">${list.map(opCard).join('')}</div>` : card({body: emptyState('map', db.operations.length ? (mine ? 'Aucune opération à ton nom. Choisis « Toute l\u2019équipe » pour tout voir.' : 'Aucune opération ne correspond aux filtres.') : 'Aucune opération pour l’instant. Commence par en créer une.')})}`;
}
function opCard(o){
  const a = opAlerts(o), S = db.settings;
  return `<div class="ocard" data-a="openOp" data-id="${o.id}" style="--sector:${sectorColor(o.sector) || 'var(--line)'}">
    <div class="oc-top">${o.type ? `<span class="chip">${esc(o.type)}</span>` : ''}${sectorTag(o.sector)}<span class="grow"></span>${a.late ? `<span class="badge b-late">${ic('alert')}${a.late}</span>` : ''}${a.soon ? `<span class="badge b-soon">${ic('clock')}${a.soon}</span>` : ''}${a.blocked ? `<span class="badge b-block">${ic('block')}${a.blocked}</span>` : ''}</div>
    <div class="oc-n">${esc(o.name)}</div>
    ${phaseStepper(o.phase)}<div class="oc-ph">${esc(o.phase || 'Phase non renseignée')}</div>
    ${S.showProgress ? `<div style="display:flex;align-items:center;gap:8px"><div class="bar" style="flex:1" role="progressbar" aria-valuenow="${Number(o.progress) || 0}" aria-valuemin="0" aria-valuemax="100"><i style="width:${Number(o.progress) || 0}%"></i></div><span class="small muted">${Number(o.progress) || 0} %</span></div>` : ''}
    <div class="oc-foot">${avatar(o.ownerId, 'sm')}<span>${esc(pName(o.ownerId))}</span><span class="grow"></span><span class="m">${ic('target')}${o.missions.length}</span><span class="m">${ic('circle')}${a.total} ouverts</span></div>
  </div>`;
}
function viewOp(){
  const op = db.operations.find(o => o.id === route.id);
  if(!op){ route = {view:'ops'}; return viewOps(); }
  const S = db.settings;
  const a = opAlerts(op); const tp = taskProgress(op);
  const eng = num(op.budgetEng), prev = num(op.budgetPrev), paye = num(op.budgetPaye);
  const pctEng = prev && eng !== '' ? Math.round(100 * eng / prev) : null;
  const cats = [...new Set(op.missions.map(m => m.category || '').filter(Boolean))];
  if(ui.catFilter && !cats.includes(ui.catFilter)) ui.catFilter = '';
  const missions = op.missions.filter(m => !ui.catFilter || (m.category || '') === ui.catFilter);
  const cnt = c => op.missions.filter(m => (m.category || '') === c).length;
  return `<div class="crumb"><a data-a="nav" data-v="ops">${ic('chevl')}Opérations</a>${ic('chevr')}<span>${esc(op.name)}</span></div>
  <section class="card hero" style="border-top:5px solid ${sectorColor(op.sector) || 'var(--brand)'}">
    <div class="hero-top"><div class="grow"><div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center">${op.type ? `<span class="chip">${esc(op.type)}</span>` : ''}${sectorTag(op.sector)}</div><h1>${esc(op.name)}</h1></div>
      <div class="ph-act">${canCreate('mission', {op}) ? btn('plus', 'Mission', `data-a="newMission" data-op="${op.id}"`, 'primary') : ''}${canEdit('op', op) ? btn('pencil', 'Modifier', `data-a="editOp" data-id="${op.id}"`) : ''}${canRemove('op', op) ? ibtn('trash', 'Supprimer l’opération', `data-a="delOp" data-id="${op.id}"`, 'danger bordered') : ''}</div></div>
    ${phaseStepper(op.phase, true)}
    <div class="meta">
      <div><span class="k">${ic('user')}Référent</span><b>${avatar(op.ownerId, 'sm')}${esc(pName(op.ownerId))}</b></div>
      <div><span class="k">${ic('target')}Missions</span><b>${op.missions.length} <span class="small muted">· ${a.total} éléments ouverts</span></b></div>
      <div><span class="k">${ic('alert')}Alertes</span><b>${a.late ? `<span class="badge b-late">${a.late} retard</span>` : ''}${a.soon ? `<span class="badge b-soon">${a.soon} proche</span>` : ''}${a.blocked ? `<span class="badge b-block">${a.blocked} bloqué</span>` : ''}${!a.late && !a.soon && !a.blocked ? '<span class="badge b-ok">RAS</span>' : ''}</b></div>
      ${S.showProgress ? `<div><span class="k">${ic('trend')}Avancement déclaré</span><b>${Number(op.progress) || 0} %</b><div class="bar" style="margin-top:6px"><i style="width:${Number(op.progress) || 0}%"></i></div>${tp !== null ? `<div class="small muted" style="margin-top:4px">Tâches terminées : ${tp} %</div>` : ''}</div>` : ''}
      ${S.showBudget ? `<div><span class="k">${ic('euro')}Prévisionnel</span><b>${euro(prev) || '—'}</b></div><div><span class="k">${ic('euro')}Engagé</span><b>${euro(eng) || '—'}</b>${pctEng !== null ? `<div class="small muted">${pctEng} % du prévisionnel</div>` : ''}</div><div><span class="k">${ic('euro')}Payé</span><b>${euro(paye) || '—'}</b></div>` : ''}
    </div>
    ${op.notes ? `<div class="notes-box">${esc(op.notes)}</div>` : ''}
  </section>
  <div class="sec-t">${ic('target')}<h2>Missions</h2><span class="count chip grey">${op.missions.length}</span><span class="grow"></span>
    ${cats.length ? `<div class="pills"><button class="pill ${!ui.catFilter ? 'on' : ''}" data-a="catFilter" data-c="">Toutes <span class="n">${op.missions.length}</span></button>${cats.map(c => `<button class="pill ${c === ui.catFilter ? 'on' : ''}" data-a="catFilter" data-c="${esc(c)}">${esc(c)} <span class="n">${cnt(c)}</span></button>`).join('')}</div>` : ''}</div>
  ${missions.length ? missions.map(m => missionBlock(op, m)).join('') : card({body: emptyState('target', 'Aucune mission. Ajoute la première, par exemple « Lancer le marché de MOE ».')})}`;
}
function missionState(m){
  if(m.status === 'Suspendu') return 'st-susp';
  if(m.status === 'Terminé') return 'st-done';
  if(m.blocked) return 'st-blocked';
  if(alertOf(m) === 'late' || m.tasks.some(t => alertOf(t, m) === 'late')) return 'st-late';
  return '';
}
function missionBlock(op, m){
  const path = `mission:${op.id}:${m.id}`;
  const j = [...m.journal].sort((a, b) => (b.date || '').localeCompare(a.date || ''));
  const open = m.tasks.filter(t => t.status !== 'Terminé').length;
  const ctx = {op, mission: m}, addTask = canCreate('task', ctx);
  return `<div class="mission ${missionState(m)}" id="m-${m.id}"><div class="mission-h">
    <span class="m-ic">${ic('target')}</span>
    <div class="m-tt"><div class="t">${esc(m.title)}</div><div class="m-meta">${catBadge(m.category)}${avatar(m.ownerId || op.ownerId, 'sm')}<span>${esc(pName(m.ownerId || op.ownerId))}</span>${m.createdAt ? `<span title="Créée le ${fmtStamp(m.createdAt)}">créée le ${fmtD(m.createdAt.slice(0, 10))} (${ageLabel(ageDays(m.createdAt))})</span>` : ''}${dueChip(m)}${alertBadge(m)}${blockBadge(m)}${waitBadge(m)}<span>· ${m.tasks.length ? open + '/' + m.tasks.length + ' tâche' + (m.tasks.length > 1 ? 's' : '') + ' ouverte' + (open > 1 ? 's' : '') : 'aucune tâche'}</span></div></div>
    ${statusSelect(m, path, !canEdit('mission', m, ctx))}
    <div class="m-act">${addTask ? ibtn('plus', 'Ajouter une tâche', `data-a="newTask" data-op="${op.id}" data-m="${m.id}"`) : ''}${canEdit('mission', m, ctx) ? ibtn('pencil', 'Modifier la mission', `data-a="editItem" data-path="${path}"`) : ''}${canRemove('mission', m, ctx) ? ibtn('trash', 'Supprimer la mission', `data-a="delItem" data-path="${path}"`, 'danger') : ''}</div>
  </div><div class="mission-b">
    ${m.blocked && m.blockReason ? `<div class="callout block">${ic('block')}<span><b>Blocage :</b> ${esc(m.blockReason)}</span></div>` : ''}
    ${m.notes ? `<div class="callout note">${ic('info')}<span>${esc(m.notes)}</span></div>` : ''}
    ${m.tasks.length ? `<div class="rows">${m.tasks.map(t => taskRow(t, `task:${op.id}:${m.id}:${t.id}`, t.ownerId || m.ownerId || op.ownerId, m)).join('')}</div>` : ''}
    ${addTask ? `<button class="addrow" data-a="newTask" data-op="${op.id}" data-m="${m.id}">${ic('plus')}Ajouter une tâche</button>` : ''}
    <details class="journal" data-mid="${m.id}" ${ui.openJournals.has(m.id) ? 'open' : ''}><summary>${ic('book')}Journal de la mission (${j.length})</summary>
      ${j.map(e => `<div class="jentry"><span class="jd">${e.date ? fmtD(e.date) : 'sans date'}</span><span class="jt">${esc(e.text)}</span>${canEdit('journal', e, ctx) ? `<button class="link" data-a="editJournal" data-op="${op.id}" data-m="${m.id}" data-id="${e.id}">modifier</button>` : ''}${canRemove('journal', e, ctx) ? `<button class="link danger" data-a="delJournal" data-op="${op.id}" data-m="${m.id}" data-id="${e.id}">suppr.</button>` : ''}${e.createdBy ? `<span class="small muted">${esc(pName(e.createdBy))}</span>` : ''}</div>`).join('') || emptyState('book', 'Aucun fait noté.', true)}
      ${canCreate('journal', ctx) ? `<form class="jform" data-op="${op.id}" data-m="${m.id}"><input type="date" name="jdate" value="${isoToday()}" aria-label="Date du fait"><input name="jtext" placeholder="Fait à noter : devis reçu, mail envoyé, réunion tenue…" aria-label="Fait à noter">${btn('plus', 'Ajouter', 'type="submit"', 'sm')}</form>` : ''}
    </details>
  </div></div>`;
}
function taskRow(t, path, owner, parent){
  const done = t.status === 'Terminé', r = resolve(path), edit = canEditR(r);
  return `<div class="trow ${done ? 'done' : ''}" id="t-${t.id}">
    <button class="chk ${done ? 'on' : ''}" ${edit ? '' : 'disabled'} data-a="toggleDone" data-path="${path}" title="${done ? 'Rouvrir' : 'Marquer comme terminée'}" aria-label="${done ? 'Rouvrir' : 'Marquer comme terminée'}">${ic('check')}</button>
    <div class="row-main"><div class="row-t">${esc(t.title)}</div>${t.blocked && t.blockReason ? `<div class="row-n txt-block">Blocage : ${esc(t.blockReason)}</div>` : ''}${t.notes ? `<div class="row-n">${esc(t.notes)}</div>` : ''}</div>
    <div class="row-meta">${waitBadge(t)}${blockBadge(t)}${alertBadge(t, parent)}${ageChip(t)}${dueChip(t)}${avatar(owner, 'sm')}${statusSelect(t, path, !edit)}${edit ? ibtn('pencil', 'Modifier', `data-a="editItem" data-path="${path}"`) : ''}${canRemoveR(r) ? ibtn('trash', 'Supprimer', `data-a="delItem" data-path="${path}"`, 'danger') : ''}</div>
  </div>`;
}
