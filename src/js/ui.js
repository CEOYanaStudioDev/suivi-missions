/* ============ Secteurs de la charte (repère de domaine uniquement) ============ */
const SECTORS = [['Aménagement urbain','#516C58'],['Développement durable','#DDDE4B'],['Agricole','#FBBB33'],['Développement économique','#EF7F46'],['Action foncière','#E94F44'],['Habitat','#8870AC'],['Institutionnel','#809ACF']];
const sectorColor = n => (SECTORS.find(s => s[0] === n) || [])[1] || '';
const sectorTag = n => n ? `<span class="sector" style="--c:${sectorColor(n)}"><i></i>${esc(n)}</span>` : '';

/* ============ Avatars, frise des phases ============ */
const AV_COLORS = ['#516C58','#8870AC','#245A81','#9a5a2c','#5b6b8f','#8a3f52','#3f6f6a','#6b5e2f'];
function avatar(id, size = ''){
  if(id === ME) return `<span class="av ${size}" style="background:var(--brand)" title="Directeur opérationnel">DO</span>`;
  const p = person(id); if(!p) return `<span class="av ${size}" style="background:#a7aaa2">?</span>`;
  const ini = p.name.split(/[\s-]+/).filter(Boolean).slice(0, 2).map(w => w[0]).join('').toUpperCase();
  let h = 0; for(const ch of p.id) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return `<span class="av ${size}" style="background:${AV_COLORS[h % AV_COLORS.length]}" title="${esc(p.name)}">${esc(ini)}</span>`;
}
function phaseStepper(phase, full){
  const ph = db.settings.phases, idx = ph.indexOf(phase);
  return `<div class="stepper ${full ? 'full' : ''}" role="img" aria-label="Phase : ${esc(phase || 'non renseignée')}">${ph.map((p, i) => `<div class="step ${i < idx ? 'done' : ''} ${i === idx ? 'cur' : ''}" title="${esc(p)}"><span class="dot"></span>${full ? `<span class="lbl">${esc(p)}</span>` : ''}</div>`).join('')}</div>`;
}

/* ============ Badges et listes ============ */
function alertBadge(item, parent){
  const a = alertOf(item, parent); const n = daysTo(item);
  if(a === 'susp') return `<span class="badge b-susp">${ic('pause')}Suspendu</span>`;
  if(a === 'late') return `<span class="badge b-late">${ic('alert')}Retard ${-n} j</span>`;
  if(a === 'soon') return `<span class="badge b-soon">${ic('clock')}${n === 0 ? 'Aujourd’hui' : 'J-' + n}</span>`;
  if(a === 'done') return `<span class="badge b-done">${ic('check')}Terminé</span>`;
  return '';
}
const waitBadge = item => { const w = (item.waitingFor || '').trim(); if(!w) return ''; return w.toUpperCase() === ME_LABEL ? `<span class="badge b-waitme">${ic('hourglass')}Attend le DO</span>` : `<span class="badge b-wait">${ic('hourglass')}${esc(w)}</span>`; };
const catBadge = c => c ? `<span class="badge b-cat">${ic('layers')}${esc(c)}</span>` : '';
const blockBadge = item => item.blocked ? `<span class="badge b-block" title="${esc(item.blockReason)}">${ic('block')}Bloqué</span>` : '';
const ageChip = item => { if(!item.createdAt) return ''; const n = ageDays(item.createdAt); if(n === null) return ''; return `<span class="date age" title="Créé le ${fmtStamp(item.createdAt)}${item.createdBy ? ' par ' + esc(pName(item.createdBy)) : ''}${item.updatedBy ? ' · dernière modification par ' + esc(pName(item.updatedBy)) + ' ' + relTime(item.updatedAt) : ''}">${ic('history')}${n === 0 ? 'créé aujourd\u2019hui' : n === 1 ? 'créé hier' : 'créé il y a ' + n + ' j'}</span>`; };
const dueChip = item => item.due ? `<span class="date">${ic('calendar')}${fmtD(item.due)}</span>` : '';
function ownerOptions(sel, withEmpty, emptyLabel = '(hérité)'){
  let h = withEmpty ? `<option value="">${emptyLabel}</option>` : '';
  h += `<option value="${ME}" ${sel === ME ? 'selected' : ''}>Directeur opérationnel</option>`;
  for(const p of activePeople()) h += `<option value="${p.id}" ${sel === p.id ? 'selected' : ''}>${esc(p.name)}${p.role === 'stagiaire' ? ' (stagiaire)' : ''}</option>`;
  return h;
}
const opts = (list, sel, empty) => (empty !== undefined ? `<option value="">${empty}</option>` : '') + list.map(v => `<option ${v === sel ? 'selected' : ''}>${esc(v)}</option>`).join('');
const ST_CLS = {'À faire':'todo','En cours':'doing','En attente':'wait','Suspendu':'susp','Terminé':'done'};
const statusSelect = (item, path, off) => `<select class="st st-${ST_CLS[item.status] || 'todo'}" ${off ? 'disabled title="Tu ne peux pas modifier cet élément"' : ''} data-change="status" data-path="${path}" aria-label="Statut">${STATUTS.map(s => `<option ${s === item.status ? 'selected' : ''}>${s}</option>`).join('')}</select>`;
function context(x){ return x.op ? `${esc(x.op.name)}${x.kind === 'Tâche' ? ' › ' + esc(x.mission.title) : ''}` : 'Tâche ponctuelle'; }
function itemPath(x){
  if(x.kind === 'Ponctuelle') return `adhoc:${x.item.id}`;
  if(x.kind === 'Mission') return `mission:${x.op.id}:${x.item.id}`;
  return `task:${x.op.id}:${x.mission.id}:${x.item.id}`;
}
function rowState(x){
  const a = alertOf(x.item, x.kind === 'Tâche' ? x.mission : null);
  if(a === 'susp') return ['susp','pause'];
  if(x.item.blocked) return ['blocked','block'];
  if(a === 'late') return ['late','alert'];
  if(waitsMe(x)) return ['waitme','hourglass'];
  if(a === 'soon') return ['soon','clock'];
  if((x.item.waitingFor || '').trim()) return ['wait','hourglass'];
  return ['', x.kind === 'Mission' ? 'target' : x.kind === 'Ponctuelle' ? 'listc' : 'circle'];
}
function itemsTable(list, {showOwner = true, empty = 'Rien à signaler.'} = {}){
  if(!list.length) return emptyState('checkc', empty, true);
  return `<div class="rows">${list.map(x => { const [cls, icn] = rowState(x); return `<div class="row click" data-a="goItem" data-path="${itemPath(x)}">
    <span class="row-ic ${cls}">${ic(icn)}</span>
    <div class="row-main"><div class="row-t">${esc(x.item.title)}</div><div class="row-s">${x.kind === 'Mission' ? 'Mission · ' : ''}${context(x)}${x.item.blocked && x.item.blockReason ? ` · <span class="txt-block">${esc(x.item.blockReason)}</span>` : ''}</div></div>
    <div class="row-meta">${waitBadge(x.item)}${blockBadge(x.item)}${alertBadge(x.item, x.kind === 'Tâche' ? x.mission : null)}${ageChip(x.item)}${dueChip(x.item)}${showOwner ? avatar(x.owner, 'sm') : ''}</div>
  </div>`; }).join('')}</div>`;
}
function card({icon, title, count, actions = '', body = '', cls = '', id = ''}){
  return `<section class="card ${cls}" ${id ? `id="${id}"` : ''}><div class="card-h">${icon ? ic(icon) : ''}<h3>${title}</h3>${count !== undefined ? `<span class="count">${count}</span>` : ''}<span class="grow"></span>${actions}</div>${body}</section>`;
}
const pageHead = (icon, title, sub, actions = '') => `<div class="ph"><div class="ph-ic">${ic(icon)}</div><div><h1>${title}</h1>${sub ? `<div class="ph-sub">${sub}</div>` : ''}</div><span class="grow"></span><div class="ph-act">${actions}</div></div>`;
const scopeBar = () => { const mine = scopeMine(); return `<div class="pills" style="margin-bottom:14px"><button class="pill ${mine ? 'on' : ''}" data-a="scope" data-s="mine">${ic('user')}Mes éléments</button><button class="pill ${!mine ? 'on' : ''}" data-a="scope" data-s="all">${ic('users')}Toute l\u2019équipe</button></div>`; };
