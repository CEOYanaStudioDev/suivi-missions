/* ============ Vue : tableau de bord ============ */
function viewDash(){
  const S = db.settings;
  const me = currentUser() || ME, doUser = isDO();
  const mineOnly = doUser ? ui.scope === 'mine' : ui.scope !== 'all';
  const all = allItems().filter(x => !mineOnly || x.owner === me);
  const items = all.filter(isOpen);
  const late = items.filter(x => alertOf(x.item) === 'late').sort(byDue);
  const soon = items.filter(x => alertOf(x.item) === 'soon').sort(byDue);
  const blocked = items.filter(x => x.item.blocked).sort(byDue);
  const mine = all.filter(x => x.item.status !== 'Terminé' && waitsMe(x)).sort(byDue);
  const susp = all.filter(isSuspOpen);
  const activeOps = db.operations.filter(o => o.phase !== 'Clôture');
  const people = activePeople();
  const d = new Date().toLocaleDateString('fr-FR', {weekday:'long', day:'numeric', month:'long', year:'numeric'});
  const kpi = (icon, v, l, cls, a) => `<button class="kpi ${cls} ${v ? 'on' : ''}" ${a}><span class="kpi-ic">${ic(icon)}</span><span><span class="v">${v}</span><span class="l">${l}</span></span></button>`;
  const tile = (icon, t, s, a) => `<button class="tile" ${a}><span class="t-ic">${ic(icon)}</span><span><b>${t}</b><span class="s">${s}</span></span></button>`;
  const welcome = S.showBanner !== false
    ? `<div class="welcome"><div class="w-txt"><div class="w-k">${esc(S.appSubtitle)}</div><h1>Tableau de bord</h1><div class="w-d">${d.charAt(0).toUpperCase() + d.slice(1)}</div><div>${btn('eyeoff', 'Masquer la bannière', 'data-a="toggleBanner"', 'sm ghost w-hide')}</div></div><div class="w-img"><img src="${ASSETS.banner}" alt="Fleuve et forêt guyanaise, bannière EPFA Guyane"></div></div>`
    : `<div class="welcome nobanner"><div class="w-txt"><div class="w-k">${esc(S.appSubtitle)}</div><h1>Tableau de bord</h1><div class="w-d">${d.charAt(0).toUpperCase() + d.slice(1)}</div></div><div class="w-pil"><img src="${ASSETS.icono1}" alt=""></div></div>`;
  const recent = allItems().filter(x => x.item.updatedAt && x.item.updatedBy && x.item.updatedBy !== me).sort((a, b) => b.item.updatedAt.localeCompare(a.item.updatedAt)).slice(0, 8);
  const scopeBar = `<div class="pills" style="margin-bottom:14px"><button class="pill ${mineOnly ? 'on' : ''}" data-a="scope" data-s="mine">${ic('user')}Mes éléments</button><button class="pill ${!mineOnly ? 'on' : ''}" data-a="scope" data-s="all">${ic('users')}Toute l\u2019équipe</button></div>`;
  return `${welcome}
  ${scopeBar}
  <div class="kpis">
    ${kpi('map', activeOps.length, 'Opérations actives sur ' + db.operations.length, '', 'data-a="nav" data-v="ops"')}
    ${kpi('alert', late.length, 'Éléments en retard', 'late', 'data-a="scrollTo" data-t="sec-late"')}
    ${kpi('clock', soon.length, 'Échéances sous ' + S.alertDays + ' jours', 'soon', 'data-a="scrollTo" data-t="sec-soon"')}
    ${kpi('block', blocked.length, 'Points de blocage', 'block', 'data-a="scrollTo" data-t="sec-block"')}
    ${kpi('hourglass', mine.length, doUser ? 'En attente de ta décision' : 'En attente du DO', 'me', 'data-a="scrollTo" data-t="sec-me"')}
  </div>
  <div class="sec-t">${ic('star')}<h2>Raccourcis</h2></div>
  <div class="tiles">
    ${doUser ? tile('map', 'Nouvelle opération', 'Créer une fiche', 'data-a="newOp"') : ''}
    ${tile('target', 'Nouvelle mission', 'Dans une opération', 'data-a="quickMission"')}
    ${tile('listc', 'Tâche ponctuelle', 'Hors opération', 'data-a="newAdhoc"')}
    ${doUser ? tile('calcheck', 'Compte rendu', 'Après un point', 'data-a="quickMeeting"') + tile('sheet', 'Export Directeur', 'Excel global du jour', 'data-a="exportGlobal"') : tile('calcheck', 'Mon point hebdo', 'Dernier compte rendu', `data-a="prepMeet" data-id="${me}"`) + tile('sheet', 'Mon export Excel', 'Mes éléments ouverts', `data-a="exportPerson" data-id="${me}"`)}
  </div>
  ${recent.length ? card({icon:'history', title:'Activité récente de l\u2019équipe', count:recent.length, body:`<div class="rows">${recent.map(x => { const [cls, icn] = rowState(x); return `<div class="row click" data-a="goItem" data-path="${itemPath(x)}"><span class="row-ic ${cls}">${ic(icn)}</span><div class="row-main"><div class="row-t">${esc(x.item.title)}</div><div class="row-s">${context(x)}</div></div><div class="row-meta"><span class="small muted">${esc(pName(x.item.updatedBy))} · ${relTime(x.item.updatedAt)}</span>${avatar(x.item.updatedBy, 'sm')}</div></div>`; }).join('')}</div>`}) : ''}
  ${mine.length ? card({icon:'hourglass', title: doUser ? 'En attente de ta décision' : 'En attente du DO', count:mine.length, cls:'hl', id:'sec-me', body:itemsTable(mine)}) : '<div id="sec-me"></div>'}
  <div class="sec-t">${ic('users')}<h2>Équipe</h2><span class="grow"></span>${btn('calcheck', 'Tous les points', 'data-a="nav" data-v="meet"', 'sm')}</div>
  ${people.length ? `<div class="pcards">${people.map(p => personCard(p)).join('')}</div>` : card({body:emptyState('users', 'Aucune personne dans l’équipe.')})}
  <div class="sec-t">${ic('alert')}<h2>Alertes</h2></div>
  <div class="grid cols2">
    ${card({icon:'alert', title:'En retard', count:late.length, id:'sec-late', body:itemsTable(late, {empty:'Aucun retard.'})})}
    ${card({icon:'clock', title:'Échéances proches', count:soon.length, id:'sec-soon', body:itemsTable(soon, {empty:'Aucune échéance dans la période.'})})}
  </div>
  <div style="height:18px"></div>
  ${card({icon:'block', title:'Points de blocage', count:blocked.length, id:'sec-block', body:itemsTable(blocked, {empty:'Aucun blocage déclaré.'})})}
  ${susp.length ? card({icon:'pause', title:'Suspendus', count:susp.length, body:`<p class="small muted" style="margin:-4px 0 6px">Mis en pause par décision extérieure, hors alertes et hors compteurs.</p>` + itemsTable(susp)}) : ''}`;
}
function personCard(p, foot){
  const s = statsFor(p.id); const lm = lastMeeting(p.id);
  return `<div class="pcard ${p.active === false ? 'off' : ''}">
    <div class="pc-top">${avatar(p.id, 'lg')}<div class="grow"><div class="pc-n">${esc(p.name)}</div><div class="pc-r">${p.role === 'stagiaire' ? 'Stagiaire · ' + esc(pName(p.attachedTo)) : 'Chargé(e) d’opérations'} · ${s.ops} opération${s.ops > 1 ? 's' : ''}</div></div></div>
    <div class="pc-stats"><div><b>${s.open}</b><span>ouverts</span></div><div class="${s.late ? 'late' : ''}"><b>${s.late}</b><span>retards</span></div><div class="${s.blocked ? 'block' : ''}"><b>${s.blocked}</b><span>bloqués</span></div><div class="${s.nodate ? 'warn' : ''}"><b>${s.nodate}</b><span>sans date</span></div></div>
    <div class="pc-foot">${foot || `<span class="date">${ic('calendar')}Dernier point : ${lm ? fmtD(lm.date) : 'aucun'}</span>${(isDO() || p.id === currentUser()) ? ibtn('sheet', 'Export Excel individuel', `data-a="exportPerson" data-id="${p.id}"`) : ''}${(isDO() || p.id === currentUser()) ? btn('calcheck', isDO() ? 'Préparer' : 'Mon point', `data-a="prepMeet" data-id="${p.id}"`, 'sm soft') : ''}`}</div>
  </div>`;
}
