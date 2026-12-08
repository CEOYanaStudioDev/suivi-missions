/* ============ Calculs métier ============ */
function person(id){ return db.people.find(p => p.id === id); }
function pName(id){ if(id === ME) return 'Directeur opérationnel'; const p = person(id); return p ? p.name : '—'; }
function activePeople(){ return db.people.filter(p => p.active !== false); }
function charges(){ return activePeople().filter(p => p.role === 'charge'); }
function stagiairesOf(id){ return activePeople().filter(p => p.role === 'stagiaire' && p.attachedTo === id); }
function alertOf(item, parent){
  if(item.status === 'Terminé') return 'done';
  if(item.status === 'Suspendu' || (parent && parent.status === 'Suspendu')) return 'susp';
  const d = parseD(item.due); if(!d) return 'none';
  const diff = Math.round((d - todayD()) / 864e5);
  if(diff < 0) return 'late';
  if(diff <= Number(db.settings.alertDays || 0)) return 'soon';
  return 'ok';
}
function daysTo(item){ const d = parseD(item.due); return d ? Math.round((d - todayD()) / 864e5) : null; }
function allItems(){
  const out = [];
  for(const op of db.operations){
    for(const m of op.missions){
      out.push({kind:'Mission', item:m, op, mission:m, owner: m.ownerId || op.ownerId, cat: m.category || ''});
      for(const t of m.tasks) out.push({kind:'Tâche', item:t, op, mission:m, owner: t.ownerId || m.ownerId || op.ownerId, cat: m.category || ''});
    }
  }
  for(const t of db.adhoc) out.push({kind:'Ponctuelle', item:t, owner: t.ownerId});
  return out;
}
const isSusp = x => x.item.status === 'Suspendu' || (x.kind === 'Tâche' && x.mission.status === 'Suspendu');
const isOpen = x => x.item.status !== 'Terminé' && !isSusp(x);
const isSuspOpen = x => x.item.status !== 'Terminé' && isSusp(x);
const ME_LABEL = 'DO';
const waitsMe = x => (x.item.waitingFor || '').trim().toUpperCase() === ME_LABEL;
function findById(id){ return allItems().find(x => x.item.id === id); }
const byDue = (a, b) => (a.item.due || '9999') .localeCompare(b.item.due || '9999');
function statsFor(pid){
  const items = allItems().filter(x => x.owner === pid && isOpen(x));
  return {
    ops: db.operations.filter(o => o.ownerId === pid).length,
    open: items.length,
    late: items.filter(x => alertOf(x.item) === 'late').length,
    soon: items.filter(x => alertOf(x.item) === 'soon').length,
    blocked: items.filter(x => x.item.blocked).length,
    nodate: items.filter(x => !x.item.due && !(x.kind === 'Mission' && x.item.tasks.length)).length
  };
}
function lastMeeting(pid){ return db.meetings.filter(m => m.personId === pid).sort((a,b) => b.date.localeCompare(a.date))[0]; }
function opAlerts(op){
  const its = allItems().filter(x => x.op === op && isOpen(x));
  return {late: its.filter(x => alertOf(x.item) === 'late').length, soon: its.filter(x => alertOf(x.item) === 'soon').length, blocked: its.filter(x => x.item.blocked).length, total: its.length};
}
function taskProgress(op){
  let n = 0, d = 0;
  for(const m of op.missions){ if(m.tasks.length){ for(const t of m.tasks){ n++; if(t.status === 'Terminé') d++; } } else { n++; if(m.status === 'Terminé') d++; } }
  return n ? Math.round(100 * d / n) : null;
}
function datePrefix(d = new Date()){
  const map = {aaaa: d.getFullYear(), aa: String(d.getFullYear()).slice(2), mm: pad(d.getMonth()+1), jj: pad(d.getDate())};
  return String(db.settings.datePrefix || '').replace(/aaaa|aa|mm|jj/g, t => map[t]);
}
const safeName = s => s.replace(/[\\/:*?"<>|]/g, '').replace(/\s+/g, '_');
