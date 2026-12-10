/* ============ Vue : paramètres ============ */
function viewSettings(){
  const s = db.settings, cur = rgbToHex(themeRgb());
  const logo = s.logo || (s.officialLogo !== false ? ASSETS.logo : '');
  return pageHead('sliders', 'Paramètres', 'Identité visuelle, alertes, exports et listes') +
  `<section class="card"><div class="charte-box"><img src="${ASSETS.icono2}" alt=""><div class="grow"><b style="font-family:var(--f-head)">Charte graphique EPFA Guyane</b><div class="small muted">Gris foncé #2B2A29, logo officiel, bannière du fleuve sur le tableau de bord.</div></div>${btn('check', 'Appliquer la charte', 'data-a="applyCharte"', 'primary')}</div></section>
  <div class="grid cols2">
  ${card({icon:'image', title:'En-tête de l’outil', body:`<div class="fields">
    <div class="field"><label>Titre</label><input data-setting="appTitle" value="${esc(s.appTitle)}"></div>
    <div class="field"><label>Sous-titre</label><input data-setting="appSubtitle" value="${esc(s.appSubtitle)}"></div>
    <div class="field full"><label>Logo</label><div class="logo-prev">${logo ? `<img src="${logo}" alt="Logo">` : '<span class="small muted">Aucun logo</span>'}<div style="display:flex;gap:6px;flex-wrap:wrap">${btn('upload', s.logo ? 'Remplacer' : 'Logo personnalisé', 'data-a="loadLogo"', 'sm')}${s.logo ? btn('star', 'Logo officiel', 'data-a="officialLogo"', 'sm') : ''}${logo ? btn('x', 'Retirer', 'data-a="delLogo"', 'sm danger') : ''}</div></div><div class="hint">Le logo officiel est intégré à l’outil. Un logo personnalisé est enregistré dans ton fichier de données.</div></div>
    <div class="field full"><label class="check"><input type="checkbox" data-setting="showBanner" ${s.showBanner !== false ? 'checked' : ''}> Afficher la bannière du fleuve sur le tableau de bord</label></div>
  </div>`})}
  ${card({icon:'palette', title:'Couleur principale', body:`<div class="swatches">${THEMES.map(([n, c]) => `<button class="swatch ${c.toLowerCase() === cur.toLowerCase() ? 'on' : ''}" style="background:${c}" title="${n}" aria-label="${n}" data-a="theme" data-c="${c}"></button>`).join('')}</div>
    <div class="fields" style="margin-top:14px"><div class="field"><label>Couleur personnalisée</label><input type="color" data-setting="themeColor" value="${cur}" style="width:80px;height:40px;padding:3px"></div></div>
    <div class="hint small muted" style="margin-top:6px">Elle sert aux boutons, à la navigation active et aux en-têtes des exports Excel. Les couleurs des secteurs restent réservées aux opérations.</div>`})}
  ${card({icon:'alert', title:'Alertes et affichage', body:`<div class="fields">
    <div class="field"><label>Seuil « échéance proche » (jours)</label><input type="number" min="0" max="365" data-setting="alertDays" value="${esc(s.alertDays)}"></div>
    <div class="field full"><label class="check"><input type="checkbox" data-setting="showProgress" ${s.showProgress ? 'checked' : ''}> Afficher l’avancement des opérations</label></div>
    <div class="field full"><label class="check"><input type="checkbox" data-setting="showBudget" ${s.showBudget ? 'checked' : ''}> Afficher les budgets</label></div>
  </div>`})}
  ${card({icon:'sheet', title:'Exports', body:`<div class="fields">
    <div class="field full"><label>Préfixe de date des fichiers</label><input data-setting="datePrefix" value="${esc(s.datePrefix)}"><div class="hint">Codes : aaaa, aa, mm, jj. Aperçu : <span class="fname"><b id="prefixPreview">${esc(datePrefix())}</b>Suivi_global….xlsx</span></div></div>
    <div class="field full"><label class="check"><input type="checkbox" data-setting="budgetInIndividual" ${s.budgetInIndividual ? 'checked' : ''}> Inclure les budgets dans les exports individuels</label></div>
  </div>`})}
  </div><div style="height:18px"></div>
  ${card({icon:'listc', title:'Listes', body:`<div class="fields">
    <div class="field"><label>Types d’opération</label><textarea data-setting="types" rows="6">${esc(s.types.join('\n'))}</textarea></div>
    <div class="field"><label>Phases (dans l’ordre)</label><textarea data-setting="phases" rows="6">${esc(s.phases.join('\n'))}</textarea></div>
    <div class="field"><label>Catégories de mission</label><textarea data-setting="categories" rows="6">${esc(s.categories.join('\n'))}</textarea></div>
    <div class="field"><label>Interlocuteurs « En attente de »</label><textarea data-setting="interlocutors" rows="6">${esc(s.interlocutors.join('\n'))}</textarea><div class="hint">« DO » désigne toi-même.</div></div>
  </div><div class="hint small muted" style="margin-top:8px">Une valeur par ligne.</div>`})}
  ${permissionsCard()}
  ${accessCard()}
  ${card({icon:'database', title:'Fichier de données', body:`<p class="small" style="margin-top:0">${fileHandle ? `Fichier connecté : <b>${esc(fileHandle.name)}</b>. Chaque modification y est enregistrée automatiquement.` : 'Aucun fichier connecté. Les données ne sont gardées que dans ce navigateur.'}</p>
    <p class="small">Version de l\u2019outil sur ce poste : ${esc(APP_VERSION)}.${fileHandle && fileVersion.last !== null ? ' Dernier enregistrement lu dans le fichier : ' + esc(versionLabel(fileVersion.last)) + '.' : ''}</p>
    <div style="display:flex;gap:8px;flex-wrap:wrap">${fsSupported ? btn('folder', 'Ouvrir un fichier', 'data-a="openFile"') + btn('save', 'Enregistrer dans un nouveau fichier', 'data-a="newFile"') : '<span class="small muted">Ce navigateur ne permet pas l’enregistrement direct. Utilise Edge ou Chrome.</span>'}${btn('download', 'Sauvegarde JSON', 'data-a="exportJson"')}${btn('upload', 'Importer', 'data-a="importJson"')}</div>
    <p class="small muted">Place le fichier sur le réseau partagé pour qu’il soit sauvegardé par la DSI.</p>`})}`;
}
const LEVEL_LABELS = {none: 'Non', own: 'Les siennes', all: 'Toutes'};
const MEET_LABELS = {none: 'Aucun accès', read: 'Lecture des siens', write: 'Lecture et rédaction des siens'};
function permissionsCard(){
  const P = db.settings.permissions;
  const sel = (key, val, labels) => `<select data-perm="${key}" aria-label="${esc(key)}">${Object.entries(labels).map(([v, l]) => `<option value="${v}" ${v === val ? 'selected' : ''}>${l}</option>`).join('')}</select>`;
  const role = (r, title) => { const p = P[r]; return `<div class="perm-role"><h4>${title}</h4>
    <div class="perm-wrap"><table class="perm"><thead><tr><th scope="col">Élément</th>${PERM_ACTIONS.map(([, l]) => `<th scope="col">${l}</th>`).join('')}</tr></thead>
    <tbody>${PERM_KINDS.map(([k, l]) => `<tr><th scope="row">${l}</th>${PERM_ACTIONS.map(([a, al]) => `<td>${sel(`${r}.${k}.${a}`, p.grid[k][a], LEVEL_LABELS).replace('aria-label="' + esc(`${r}.${k}.${a}`) + '"', `aria-label="${esc(title + ' · ' + l + ' · ' + al)}"`)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>
    <div class="fields" style="margin-top:10px">
      <div class="field full"><label class="check"><input type="checkbox" data-perm="${r}.deleteOnlyCreated" ${p.deleteOnlyCreated ? 'checked' : ''}> Suppression limitée à ce que la personne a créé</label></div>
      <div class="field"><label>Comptes rendus des points</label>${sel(`${r}.meetings`, p.meetings, MEET_LABELS)}</div>
      <div class="field"><label>&nbsp;</label><label class="check"><input type="checkbox" data-perm="${r}.exportPerson" ${p.exportPerson ? 'checked' : ''}> Export Excel individuel</label><label class="check"><input type="checkbox" data-perm="${r}.exportGlobal" ${p.exportGlobal ? 'checked' : ''}> Export global de l’équipe</label></div>
    </div></div>`; };
  return card({icon:'shield', title:'Autorisations', actions: btn('refresh', 'Réglages par défaut', 'data-a="resetPerms"', 'sm'), body:`
    <div class="callout note">${ic('info')}<span>Ces réglages évitent les erreurs de manipulation. Ils ne protègent pas les données : toute personne qui peut ouvrir le fichier sur le réseau peut le modifier hors de l’outil. Le directeur opérationnel a toujours tous les droits.</span></div>
    <p class="small muted">« Les siennes » : les opérations dont la personne est référente et tout ce qu’elles contiennent, plus les missions et tâches dont elle est responsable. Pour un stagiaire, s’y ajoutent les opérations de son référent. Pour les tâches ponctuelles et le journal, ce qu’elle a créé compte aussi. Hors de ses opérations, une personne au niveau « Les siennes » crée seulement à son nom.</p>
    ${role('charge', 'Chargé(e)s d’opérations')}${role('stagiaire', 'Stagiaires')}
    <p class="small muted" style="margin-bottom:0">Tous les postes doivent utiliser la même version de l’outil : une version plus ancienne ignore ces réglages.</p>`});
}
function accessCard(){
  const has = !!codeOf(ME);
  return card({icon:'lock', title:'Code d’accès du directeur opérationnel', body:`
    <p class="small" style="margin-top:0">${has ? 'Le profil de directeur opérationnel est protégé par un code. Il est demandé une fois sur chaque poste.' : 'Aucun code : n’importe qui peut choisir le profil de directeur opérationnel sur un poste.'}</p>
    <div style="display:flex;gap:8px;flex-wrap:wrap">${btn('lock', has ? 'Changer le code' : 'Choisir un code', 'data-a="myCode"', has ? '' : 'primary')}${has ? btn('unlock', 'Supprimer le code', 'data-a="delDoCode"', 'danger') : ''}</div>
    <p class="small muted">Changer le code crée aussi un nouveau code de secours. Les codes des chargés et des stagiaires s’effacent depuis l’écran Équipe.</p>`});
}
