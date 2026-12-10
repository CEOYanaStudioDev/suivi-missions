/* ============ Vue : en attente ============ */
function viewWait(){
  const me = currentUser() || ME, mine = scopeMine();
  const list = allItems().filter(x => x.item.status !== 'Terminé' && (x.item.waitingFor || '').trim() && (!mine || x.owner === me));
  const groups = {};
  for(const x of list){ const k = x.item.waitingFor.trim(); (groups[k] = groups[k] || []).push(x); }
  const order = db.settings.interlocutors;
  const keys = Object.keys(groups).sort((a, b) => {
    if(a.toUpperCase() === ME_LABEL) return -1; if(b.toUpperCase() === ME_LABEL) return 1;
    const ia = order.indexOf(a), ib = order.indexOf(b);
    return (ia < 0 ? 999 : ia) - (ib < 0 ? 999 : ib) || a.localeCompare(b, 'fr');
  });
  return pageHead('hourglass', 'En attente', 'Éléments qui attendent une réponse ou une décision extérieure, classés par interlocuteur.') + scopeBar() +
    (keys.length ? keys.map(k => card({icon: k.toUpperCase() === ME_LABEL ? 'star' : 'hourglass', title: k.toUpperCase() === ME_LABEL ? 'Ta décision ou ton avis (DO)' : esc(k), count: groups[k].length, cls: k.toUpperCase() === ME_LABEL ? 'hl' : '', body: itemsTable(groups[k].sort(byDue))})).join('')
      : card({body: emptyState('hourglass', 'Aucun élément en attente. Renseigne le champ « En attente de » dans une mission ou une tâche.')}));
}
