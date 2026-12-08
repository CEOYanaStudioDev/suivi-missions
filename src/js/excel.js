/* ============ Exports Excel (ExcelJS intégré) ============ */
const XL = {late:'FFFBE6E3', soon:'FFFDF1DC', block:'FFF2E6F7', get head(){ return 'FF' + rgbToHex(themeRgb()).slice(1).toUpperCase(); }, get title(){ return this.head; }};
const xlDate = s => { const d = parseD(s); return d ? new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())) : null; };
function xlSheet(wb, name, columns, rows, styler){
  const ws = wb.addWorksheet(name, {views:[{state:'frozen', ySplit:1}]});
  ws.columns = columns.map(c => ({header: c.h, key: c.k, width: c.w || 16, style: c.fmt ? {numFmt: c.fmt} : {}}));
  const hr = ws.getRow(1);
  hr.eachCell(c => { c.font = {bold:true, color:{argb:'FFFFFFFF'}}; c.fill = {type:'pattern', pattern:'solid', fgColor:{argb:XL.head}}; c.alignment = {vertical:'middle', wrapText:true}; });
  hr.height = 22;
  rows.forEach(r => { const row = ws.addRow(r.data); row.alignment = {vertical:'top', wrapText:true}; if(styler) styler(row, r); });
  if(rows.length) ws.autoFilter = {from:{row:1, column:1}, to:{row:1, column:columns.length}};
  ws.pageSetup = {orientation:'landscape', fitToPage:true, fitToWidth:1, fitToHeight:0, paperSize:9};
  return ws;
}
function fillRow(row, argb){ row.eachCell({includeEmpty:true}, c => { c.fill = {type:'pattern', pattern:'solid', fgColor:{argb}}; }); }
function alertLabel(item){ const a = alertOf(item), n = daysTo(item); return a === 'late' ? 'Retard ' + (-n) + ' j' : a === 'soon' ? (n === 0 ? 'Aujourd’hui' : 'J-' + n) : ''; }
function itemRow(x){
  return {x, data:{
    op: x.op ? x.op.name : '(ponctuelle)',
    cat: x.cat || '',
    mission: x.kind === 'Mission' ? x.item.title : (x.mission ? x.mission.title : ''),
    task: x.kind === 'Mission' ? '' : x.item.title,
    owner: pName(x.owner), due: xlDate(x.item.due), status: isSusp(x) && x.item.status !== 'Suspendu' ? 'Suspendu (mission)' : x.item.status,
    created: x.item.createdAt ? xlDate(x.item.createdAt.slice(0, 10)) : null, age: x.item.createdAt ? ageDays(x.item.createdAt) : '',
    alert: alertLabel(x.item), wait: x.item.waitingFor || '', block: x.item.blocked ? (x.item.blockReason || 'Oui') : '', notes: x.item.notes || ''
  }};
}
const ITEM_COLS = [{h:'Opération', k:'op', w:28}, {h:'Catégorie', k:'cat', w:16}, {h:'Mission', k:'mission', w:30}, {h:'Tâche', k:'task', w:34}, {h:'Responsable', k:'owner', w:20}, {h:'Échéance', k:'due', w:12, fmt:'dd/mm/yyyy'}, {h:'Créé le', k:'created', w:12, fmt:'dd/mm/yyyy'}, {h:'Ancienneté (j)', k:'age', w:11}, {h:'Statut', k:'status', w:12}, {h:'Alerte', k:'alert', w:13}, {h:'En attente de', k:'wait', w:14}, {h:'Blocage', k:'block', w:28}, {h:'Notes', k:'notes', w:40}];
const ADHOC_COLS = ITEM_COLS.filter(c => !['op','cat','mission'].includes(c.k));
function itemStyler(row, r){ if(isSusp(r.x)) return; const a = alertOf(r.x.item); if(r.x.item.blocked) fillRow(row, XL.block); if(a === 'late') fillRow(row, XL.late); else if(a === 'soon' && !r.x.item.blocked) fillRow(row, XL.soon); }
function titleBlock(ws, title, lines){
  ws.getColumn(1).width = 34; ws.getColumn(2).width = 70;
  const t = ws.addRow([title]); t.font = {bold:true, size:15, color:{argb:XL.title}};
  ws.addRow(['Édité le ' + new Date().toLocaleDateString('fr-FR') + ' · ' + (db.settings.appSubtitle || '')]).font = {italic:true, color:{argb:'FF66756F'}};
  ws.addRow([]);
  for(const l of lines){ if(l === null){ ws.addRow([]); continue; } if(typeof l === 'string'){ const r = ws.addRow([l]); r.font = {bold:true, color:{argb:XL.title}}; continue; } const r = ws.addRow(l); r.getCell(1).font = {color:{argb:'FF66756F'}}; r.getCell(1).alignment = {vertical:'top'}; r.getCell(2).alignment = {wrapText:true, vertical:'top'}; }
}
function opColumns(withOwner, withAlerts){
  const S = db.settings, c = [{h:'Opération', k:'name', w:34}, {h:'Type', k:'type', w:18}, {h:'Secteur', k:'sector', w:22}, {h:'Phase', k:'phase', w:22}];
  if(withOwner) c.push({h:'Référent', k:'owner', w:22});
  if(S.showProgress) c.push({h:'Avancement', k:'progress', w:12, fmt:'0%'});
  if(withAlerts.budget && S.showBudget) c.push({h:'Budget prév.', k:'prev', w:15, fmt:'#,##0 "€"'}, {h:'Engagé', k:'eng', w:15, fmt:'#,##0 "€"'}, {h:'Payé', k:'paye', w:15, fmt:'#,##0 "€"'}, {h:'% engagé', k:'pct', w:10, fmt:'0%'});
  c.push({h:'Retards', k:'late', w:9}, {h:'Bloqués', k:'blocked', w:9});
  return c;
}
function opRow(o){ const a = opAlerts(o); const p = num(o.budgetPrev), e = num(o.budgetEng); return {a, data:{name:o.name, type:o.type, sector:o.sector || '', phase:o.phase, owner:pName(o.ownerId), progress:(Number(o.progress) || 0) / 100, prev:p, eng:e, paye:num(o.budgetPaye), pct: p && e !== '' ? e / p : '', late:a.late, blocked:a.blocked}}; }
const opStyler = (row, r) => { if(r.a.late) row.getCell('late').fill = {type:'pattern', pattern:'solid', fgColor:{argb:XL.late}}; if(r.a.blocked) row.getCell('blocked').fill = {type:'pattern', pattern:'solid', fgColor:{argb:XL.block}}; };
function colLetter(n){ let s = ''; while(n > 0){ const m = (n - 1) % 26; s = String.fromCharCode(65 + m) + s; n = Math.floor((n - 1) / 26); } return s; }
async function saveWb(wb, name){
  const buf = await wb.xlsx.writeBuffer();
  download(new Blob([buf], {type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'}), datePrefix() + safeName(name) + '.xlsx');
  toast('Export généré : ' + datePrefix() + safeName(name) + '.xlsx');
}
async function exportPerson(pid){
  try {
    const p = person(pid); if(!p) return;
    const S = db.settings;
    const team = [pid, ...stagiairesOf(pid).map(s => s.id)];
    const scope = x => x.kind !== 'Ponctuelle' && (team.includes(x.owner) || x.op.ownerId === pid);
    const all = allItems();
    const items = all.filter(x => isOpen(x) && scope(x)).sort(byDue);
    const susp = all.filter(x => isSuspOpen(x) && (scope(x) || (x.kind === 'Ponctuelle' && team.includes(x.owner))));
    const adhoc = all.filter(x => isOpen(x) && x.kind === 'Ponctuelle' && team.includes(x.owner)).sort(byDue);
    const s = statsFor(pid); const lm = canSeeMeetings(pid) ? lastMeeting(pid) : null;
    const wb = new ExcelJS.Workbook(); wb.creator = S.appSubtitle || 'Direction opérationnelle'; wb.created = new Date();
    const ws = wb.addWorksheet('Synthèse');
    const L = [['Opérations dont référent', s.ops], ['Éléments ouverts', s.open], ['En retard', s.late], ['Échéance sous ' + S.alertDays + ' jours', s.soon], ['Points de blocage', s.blocked], ['Sans échéance', s.nodate]];
    if(stagiairesOf(pid).length) L.push(['Stagiaires rattachés', stagiairesOf(pid).map(x => x.name).join(', ')]);
    L.push(null, lm ? 'Dernier point : ' + fmtD(lm.date) : 'Aucun point enregistré');
    if(lm){
      if(lm.decisions) L.push(['Décisions', lm.decisions]);
      const linked = (lm.linkedItems || []).map(findById).filter(Boolean);
      if(linked.length) L.push(['Tâches suivies', linked.map(x => '- ' + x.item.title + ' : ' + x.item.status + (alertLabel(x.item) ? ' (' + alertLabel(x.item) + ')' : '')).join('\n')]);
      if(lm.actions) L.push(['Nouvelles actions', lm.actions]);
      if(lm.nextAgenda) L.push(['Ordre du jour du prochain point', lm.nextAgenda]);
    }
    titleBlock(ws, 'Suivi individuel · ' + p.name, L);
    const ops = db.operations.filter(o => o.ownerId === pid);
    xlSheet(wb, 'Opérations', opColumns(false, {budget: S.budgetInIndividual}), ops.map(opRow), opStyler);
    xlSheet(wb, 'Missions et tâches', ITEM_COLS, items.map(itemRow), itemStyler);
    xlSheet(wb, 'Tâches ponctuelles', ADHOC_COLS, adhoc.map(x => { const r = itemRow(x); r.data.task = x.item.title; return r; }), itemStyler);
    if(susp.length) xlSheet(wb, 'Suspendus', ITEM_COLS, susp.map(itemRow));
    const jr = [];
    for(const o of db.operations) for(const m of o.missions) if(o.ownerId === pid || team.includes(m.ownerId)) for(const e of m.journal) jr.push({data:{date: xlDate(e.date), op: o.name, mission: m.title, text: e.text}, d: e.date || ''});
    jr.sort((a, b) => b.d.localeCompare(a.d));
    if(jr.length) xlSheet(wb, 'Journal', [{h:'Date', k:'date', w:12, fmt:'dd/mm/yyyy'}, {h:'Opération', k:'op', w:28}, {h:'Mission', k:'mission', w:34}, {h:'Fait', k:'text', w:80}], jr);
    await saveWb(wb, 'Suivi_' + p.name);
  } catch(e){ console.error(e); toast('Export impossible : ' + e.message, true); }
}
async function exportGlobal(){
  try {
    const S = db.settings;
    const wb = new ExcelJS.Workbook(); wb.creator = S.appSubtitle || 'Direction opérationnelle'; wb.created = new Date();
    const all = allItems(), open = all.filter(isOpen), susp = all.filter(isSuspOpen);
    const tot = k => db.operations.reduce((s, o) => s + (Number(num(o[k])) || 0), 0);
    const ws = wb.addWorksheet('Synthèse');
    const L = [
      ['Opérations suivies', db.operations.length],
      ['Opérations actives (hors clôture)', db.operations.filter(o => o.phase !== 'Clôture').length],
      ['Éléments ouverts', open.length],
      ['En retard', open.filter(x => alertOf(x.item) === 'late').length],
      ['Échéance sous ' + S.alertDays + ' jours', open.filter(x => alertOf(x.item) === 'soon').length],
      ['Points de blocage', open.filter(x => x.item.blocked).length],
      ['Suspendus (hors compteurs)', susp.length]
    ];
    if(S.showBudget) L.push(null, 'Budgets cumulés', ['Prévisionnel', euro(tot('budgetPrev'))], ['Engagé', euro(tot('budgetEng'))], ['Payé', euro(tot('budgetPaye'))]);
    titleBlock(ws, 'Suivi global · ' + (S.appSubtitle || 'Direction opérationnelle'), L);
    const people = activePeople();
    xlSheet(wb, 'Par personne', [{h:'Nom', k:'name', w:26}, {h:'Rôle', k:'role', w:20}, {h:'Rattachement', k:'att', w:24}, {h:'Opérations référent', k:'ops', w:12}, {h:'Ouverts', k:'open', w:10}, {h:'En retard', k:'late', w:10}, {h:'Sous ' + S.alertDays + ' j', k:'soon', w:10}, {h:'Bloqués', k:'blocked', w:10}, {h:'Dernier point', k:'lm', w:14, fmt:'dd/mm/yyyy'}],
      people.map(p => { const s = statsFor(p.id); const lm = lastMeeting(p.id); return {s, data:{name:p.name, role:p.role === 'charge' ? 'Chargé(e) d’opérations' : 'Stagiaire', att:p.role === 'stagiaire' ? pName(p.attachedTo) : '', ops:s.ops, open:s.open, late:s.late, soon:s.soon, blocked:s.blocked, lm: lm ? xlDate(lm.date) : null}}; }),
      (row, r) => { if(r.s.late) row.getCell('late').fill = {type:'pattern', pattern:'solid', fgColor:{argb:XL.late}}; if(r.s.blocked) row.getCell('blocked').fill = {type:'pattern', pattern:'solid', fgColor:{argb:XL.block}}; });
    const ops = [...db.operations].sort((a, b) => a.name.localeCompare(b.name, 'fr'));
    const oc = opColumns(true, {budget: true});
    const wsO = xlSheet(wb, 'Opérations', oc, ops.map(opRow), opStyler);
    if(ops.length && S.showBudget){
      const n = ops.length + 1, row = {name: 'TOTAL'};
      for(const k of ['prev','eng','paye']){ const L2 = colLetter(oc.findIndex(c => c.k === k) + 1); row[k] = {formula: `SUM(${L2}2:${L2}${n})`}; }
      wsO.addRow(row).font = {bold:true};
    }
    const meWait = all.filter(x => x.item.status !== 'Terminé' && waitsMe(x));
    if(meWait.length) xlSheet(wb, 'En attente du DO', ITEM_COLS, meWait.sort(byDue).map(itemRow), itemStyler);
    xlSheet(wb, 'Retards et blocages', ITEM_COLS, open.filter(x => alertOf(x.item) === 'late' || x.item.blocked).sort(byDue).map(itemRow), itemStyler);
    xlSheet(wb, 'Échéances à venir', ITEM_COLS, open.filter(x => alertOf(x.item) === 'soon').sort(byDue).map(itemRow), itemStyler);
    if(susp.length) xlSheet(wb, 'Suspendus', ITEM_COLS, susp.map(itemRow));
    xlSheet(wb, 'Tous les éléments ouverts', ITEM_COLS, open.sort(byDue).map(itemRow), itemStyler);
    await saveWb(wb, 'Suivi_global_Direction_operationnelle');
  } catch(e){ console.error(e); toast('Export impossible : ' + e.message, true); }
}
