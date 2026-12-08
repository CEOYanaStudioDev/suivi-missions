/* ============ Vue : équipe ============ */
function viewTeam(){
  const all = db.people;
  const pc = p => !isDO() ? personCard(p) : personCard(p, `<span class="grow">${p.active === false ? '<span class="badge b-done">Archivé</span>' : '<span class="badge b-ok">Actif</span>'} ${p.code && p.code.hash ? `<span class="badge b-done">${ic('lock')}Code choisi</span>` : `<span class="badge b-done">${ic('unlock')}Sans code</span>`}</span>${p.code && p.code.hash ? ibtn('unlock', 'Effacer le code d\u2019accès', `data-a="resetCode" data-id="${p.id}"`) : ''}${ibtn('pencil', 'Modifier', `data-a="editPerson" data-id="${p.id}"`)}${ibtn('archive', p.active === false ? 'Réactiver' : 'Archiver', `data-a="togglePerson" data-id="${p.id}"`)}${ibtn('trash', 'Supprimer', `data-a="delPerson" data-id="${p.id}"`, 'danger')}`);
  return pageHead('users', 'Équipe', 'Chargé(e)s d’opérations et stagiaires', (isDO() ? btn('userplus', 'Ajouter une personne', 'data-a="newPerson"', 'primary') : '')) +
    `<div class="pcards">${all.map(pc).join('')}</div>
    <p class="small muted" style="margin-top:14px;display:flex;gap:6px;align-items:center">${ic('info')}Archiver retire la personne des listes sans effacer son historique. À utiliser pour un stagiaire en fin de stage.</p>
    ${isDO() ? `<p class="small muted" style="display:flex;gap:6px;align-items:center">${ic('lock')}Si quelqu\u2019un a oublié son code, efface-le : la personne en choisira un nouveau à sa prochaine connexion.</p>` : ''}`;
}
