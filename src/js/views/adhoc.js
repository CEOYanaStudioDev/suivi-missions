/* ============ Vue : tâches ponctuelles ============ */
function viewAdhoc(){
  const own = ui.adhocOwner, me = currentUser() || ME, mine = scopeMine();
  const list = db.adhoc.map(t => ({kind:'Ponctuelle', item:t, owner:t.ownerId})).filter(x => (!own || x.owner === own) && (!mine || x.owner === me));
  const open = list.filter(isOpen).sort(byDue), susp = list.filter(isSuspOpen), done = list.filter(x => x.item.status === 'Terminé');
  const rows = l => `<div class="rows">${l.map(x => taskRow(x.item, 'adhoc:' + x.item.id, x.owner)).join('')}</div>`;
  return pageHead('listc', 'Tâches ponctuelles', 'Actions hors opération, par exemple une demande de la direction ou une suite de réunion.', (canCreate('adhoc') ? btn('plus', 'Tâche ponctuelle', 'data-a="newAdhoc"', 'primary') : '')) +
  `${scopeBar()}<div class="filters"><select data-change="adhocOwner" aria-label="Filtrer par responsable"><option value="">Tout le monde</option>${ownerOptions(own, false)}</select></div>
  ${card({icon:'circle', title:'En cours', count:open.length, body: open.length ? rows(open) : emptyState('checkc', 'Rien en cours.', true)})}
  ${susp.length ? card({icon:'pause', title:'Suspendues', count:susp.length, body:rows(susp)}) : ''}
  ${done.length ? card({icon:'checkc', title:'Terminées', count:done.length, body:rows(done)}) : ''}`;
}
