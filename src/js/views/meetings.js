/* ============ Vue : points hebdo ============ */
function viewMeet(){
  const people = isDO() ? activePeople() : activePeople().filter(p => p.id === currentUser());
  if(!isDO()) ui.meetPerson = currentUser();
  if(!people.length) return pageHead('calcheck', 'Points hebdo') + card({body: emptyState('users', 'Ajoute d’abord des personnes dans l’onglet Équipe.')});
  if(!ui.meetPerson || !person(ui.meetPerson)) ui.meetPerson = people[0].id;
  const p = person(ui.meetPerson), S = db.settings;
  const all = allItems().filter(x => x.owner === p.id);
  const mine = all.filter(isOpen).sort(byDue);
  const late = mine.filter(x => alertOf(x.item) === 'late');
  const blocked = mine.filter(x => x.item.blocked);
  const soon = mine.filter(x => alertOf(x.item) === 'soon');
  const waiting = all.filter(x => x.item.status !== 'Terminé' && (x.item.waitingFor || '').trim()).sort(byDue);
  const nodate = mine.filter(x => !x.item.due && !(x.kind === 'Mission' && x.item.tasks.length));
  const susp = all.filter(isSuspOpen);
  const ops = db.operations.filter(o => o.ownerId === p.id);
  const stag = stagiairesOf(p.id);
  const seeCR = canSeeMeetings(p.id), writeCR = canWriteMeeting(p.id);
  const history = seeCR ? db.meetings.filter(m => m.personId === p.id).sort((a, b) => b.date.localeCompare(a.date)) : [];
  const last = history[0];
  const s = statsFor(p.id);
  return pageHead('calcheck', 'Points hebdo', 'Préparation et comptes rendus des réunions individuelles') +
  `<div class="ptabs">${people.map(x => `<button class="ptab ${x.id === p.id ? 'on' : ''}" data-a="meetPerson" data-id="${x.id}">${avatar(x.id, 'sm')}${esc(x.name)}</button>`).join('')}</div>
  <section class="card"><div class="phead">${avatar(p.id, 'xl')}<div><div class="pc-n" style="font-size:18px">${esc(p.name)}</div><div class="pc-r">${p.role === 'stagiaire' ? 'Stagiaire · ' + esc(pName(p.attachedTo)) : 'Chargé(e) d’opérations'} · dernier point : ${last ? fmtD(last.date) : 'aucun'}</div></div>
    <div class="pc-stats"><div><b>${s.open}</b><span>ouverts</span></div><div class="${s.late ? 'late' : ''}"><b>${s.late}</b><span>retards</span></div><div class="${s.blocked ? 'block' : ''}"><b>${s.blocked}</b><span>bloqués</span></div><div class="${s.nodate ? 'warn' : ''}"><b>${s.nodate}</b><span>sans date</span></div></div>
    <div class="ph-act">${writeCR ? btn('plus', 'Compte rendu', `data-a="newMeeting" data-id="${p.id}"`, 'primary') : ''}${canExportPerson(p.id) ? btn('sheet', 'Excel', `data-a="exportPerson" data-id="${p.id}"`) : ''}${ibtn('printer', 'Imprimer', 'data-a="print"', 'bordered')}</div></div></section>
  ${last && last.nextAgenda ? card({icon:'flag', title:`Ordre du jour prévu`, cls:'agenda', actions:`<span class="small muted">fixé le ${fmtD(last.date)}</span>`, body:`<ul class="tight">${lines(last.nextAgenda).map(l => `<li>${esc(l)}</li>`).join('')}</ul>`}) : ''}
  ${seeCR ? card({icon:'msg', title:'Dernier point' + (last ? ' · ' + fmtD(last.date) : ''), body: last ? meetingBody(last, true) : emptyState('msg', 'Aucun point enregistré.', true)}) : ''}
  <div class="grid cols2">
    ${card({icon:'alert', title:'En retard', count:late.length, body:itemsTable(late, {showOwner:false, empty:'Aucun retard.'})})}
    ${card({icon:'block', title:'Bloqués', count:blocked.length, body:itemsTable(blocked, {showOwner:false, empty:'Aucun blocage.'})})}
  </div><div style="height:18px"></div>
  ${card({icon:'clock', title:`Échéances dans les ${S.alertDays} jours`, count:soon.length, body:itemsTable(soon, {showOwner:false, empty:'Aucune échéance proche.'})})}
  ${waiting.length ? card({icon:'hourglass', title:'En attente d’un tiers', count:waiting.length, body:itemsTable(waiting, {showOwner:false})}) : ''}
  ${nodate.length ? card({icon:'calendar', title:'Sans échéance', count:nodate.length, body:`<p class="small muted" style="margin:-4px 0 6px">À dater pendant le point : sans date, aucune alerte possible.</p>` + itemsTable(nodate, {showOwner:false})}) : ''}
  ${ops.length ? card({icon:'map', title:'Opérations dont ' + esc(p.name) + ' est référent', count:ops.length, body:`<div class="ocards">${ops.map(opCard).join('')}</div>`}) : ''}
  ${susp.length ? card({icon:'pause', title:'Suspendus', count:susp.length, body:itemsTable(susp, {showOwner:false})}) : ''}
  ${stag.length ? card({icon:'users', title:'Stagiaires rattachés', body:`<div class="pcards">${stag.map(p => personCard(p)).join('')}</div>`}) : ''}
  ${seeCR ? card({icon:'book', title:'Historique des comptes rendus', count:history.length, actions: writeCR ? btn('plus', 'Nouveau', `data-a="newMeeting" data-id="${p.id}"`, 'sm') : '', body: history.length ? `<div class="timeline">${history.map(m => `<div class="cr"><div class="d">${fmtD(m.date)}${!isDO() && m.createdBy !== currentUser() ? '<span class="small muted">rédigé par le directeur opérationnel</span>' : ''}${isDO() && m.createdBy && m.createdBy !== ME ? `<span class="small muted">rédigé par ${esc(pName(m.createdBy))}</span>` : ''}<span class="grow"></span>${canChangeMeeting(m) ? ibtn('pencil', 'Modifier', `data-a="editMeeting" data-id="${m.id}"`) + ibtn('trash', 'Supprimer', `data-a="delMeeting" data-id="${m.id}"`, 'danger') : ''}</div>${meetingBody(m)}</div>`).join('')}</div>` : emptyState('book', 'Aucun compte rendu.', true)}) : ''}`;
}
function meetingBody(m, hideAgenda){
  const L = (icon, t) => `<div class="lab">${ic(icon)}${t}</div>`;
  let h = '';
  if(m.notes) h += L('msg', 'Échanges') + `<div style="white-space:pre-wrap">${esc(m.notes)}</div>`;
  if(lines(m.decisions).length) h += L('checkc', 'Décisions') + `<ul class="tight">${lines(m.decisions).map(l => `<li>${esc(l)}</li>`).join('')}</ul>`;
  const linked = (m.linkedItems || []).map(findById).filter(Boolean);
  if(linked.length) h += L('link', 'Tâches suivies (état actuel)') + `<div class="rows">${linked.map(x => { const [cls, icn] = rowState(x); return `<div class="row click" data-a="goItem" data-path="${itemPath(x)}"><span class="row-ic ${cls}">${ic(icn)}</span><div class="row-main"><div class="row-t">${esc(x.item.title)}</div><div class="row-s">${context(x)}</div></div><div class="row-meta"><span class="badge b-done">${esc(x.item.status)}</span>${alertBadge(x.item, x.kind === 'Tâche' ? x.mission : null)}${waitBadge(x.item)}${dueChip(x.item)}</div></div>`; }).join('')}</div>`;
  if(lines(m.actions).length) h += L('listc', 'Nouvelles actions') + `<ul class="tight">${lines(m.actions).map(l => `<li>${esc(l)}</li>`).join('')}</ul>`;
  if(!hideAgenda && lines(m.nextAgenda).length) h += L('flag', 'Ordre du jour du prochain point') + `<ul class="tight">${lines(m.nextAgenda).map(l => `<li>${esc(l)}</li>`).join('')}</ul>`;
  return `<div class="crb">${h || '<div class="muted small">Compte rendu vide.</div>'}</div>`;
}
