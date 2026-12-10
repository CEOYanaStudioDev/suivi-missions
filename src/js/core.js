/* ============ Constantes et utilitaires ============ */
const ME = 'DO';
const STATUTS = ['À faire','En cours','En attente','Suspendu','Terminé'];
const LS_KEY = 'suiviDO_donnees';
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2,7);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const $ = s => document.querySelector(s);
const pad = n => String(n).padStart(2,'0');
const isoToday = () => { const d = new Date(); return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate()); };
const parseD = s => { if(!s) return null; const [y,m,d] = s.split('-').map(Number); return new Date(y, m-1, d); };
const fmtD = s => { const d = parseD(s); return d ? pad(d.getDate())+'/'+pad(d.getMonth()+1)+'/'+d.getFullYear() : ''; };
const todayD = () => { const d = new Date(); d.setHours(0,0,0,0); return d; };
const euro = n => (n === '' || n == null || isNaN(n)) ? '' : Number(n).toLocaleString('fr-FR', {maximumFractionDigits:0}) + ' €';
const num = v => { if(v === '' || v == null) return ''; const n = Number(String(v).replace(/\s/g,'').replace(',','.')); return isNaN(n) ? '' : n; };

function defaultDb(){
  return {
    version: 1,
    savedAt: null,
    settings: {
      alertDays: 14,
      datePrefix: 'aaaa.mm.jj_',
      budgetInIndividual: false,
      appTitle: 'Suivi des missions',
      appSubtitle: 'Direction opérationnelle · EPFAG',
      logo: '',
      themeColor: '#2B2A29',
      officialLogo: true,
      showBanner: true,
      showProgress: true,
      showBudget: true,
      categories: ['Études','Travaux','Foncier et commercialisation','Financement','Gouvernance et concertation','Autre'],
      interlocutors: ['DO','DG','DA','DF','DGTM','MOE','Commune','Prestataire','Prospect'],
      types: ['ZAC','OIN','Étude pré-opérationnelle','Autre'],
      phases: ['Études préalables','Montage','Réalisation','Clôture'],
      permissions: defaultPermissions(),
      doCode: null
    },
    people: [],
    operations: [],
    adhoc: [],
    meetings: []
  };
}
/* Autorisations réglables par le directeur opérationnel, par rôle.
   Niveaux : 'none' (non), 'own' (les siennes), 'all' (toutes). Le DO a toujours tous les droits. */
const PERM_KINDS = [['op','Opérations'],['mission','Missions'],['task','Tâches des missions'],['adhoc','Tâches ponctuelles'],['journal','Faits du journal']];
const PERM_ACTIONS = [['create','Créer'],['edit','Modifier'],['delete','Supprimer']];
const PERM_LEVELS = ['none','own','all'];
const MEET_LEVELS = ['none','read','write'];
function defaultPermissions(){
  const grid = (op, rest, del) => Object.fromEntries(PERM_KINDS.map(([k]) => [k, k === 'op' ? {create: op, edit: op, delete: op} : {create: rest, edit: rest, delete: del}]));
  return {
    charge: {grid: grid('none', 'all', 'all'), deleteOnlyCreated: true, meetings: 'read', exportPerson: true, exportGlobal: false},
    stagiaire: {grid: grid('none', 'all', 'none'), deleteOnlyCreated: true, meetings: 'read', exportPerson: false, exportGlobal: false}
  };
}
// Complète des autorisations absentes ou partielles (fichiers antérieurs à la 4.2) avec les valeurs par défaut,
// qui reproduisent les droits de la version 4.1.
function normalizePermissions(p){
  const def = defaultPermissions(), out = {};
  p = p && typeof p === 'object' ? p : {};
  for(const role of Object.keys(def)){
    const src = p[role] && typeof p[role] === 'object' ? p[role] : {}, d = def[role];
    const grid = {};
    for(const [k] of PERM_KINDS){ grid[k] = {}; for(const [a] of PERM_ACTIONS){ const v = src.grid && src.grid[k] && src.grid[k][a]; grid[k][a] = PERM_LEVELS.includes(v) ? v : d.grid[k][a]; } }
    out[role] = {
      grid,
      deleteOnlyCreated: typeof src.deleteOnlyCreated === 'boolean' ? src.deleteOnlyCreated : d.deleteOnlyCreated,
      meetings: MEET_LEVELS.includes(src.meetings) ? src.meetings : d.meetings,
      exportPerson: typeof src.exportPerson === 'boolean' ? src.exportPerson : d.exportPerson,
      exportGlobal: typeof src.exportGlobal === 'boolean' ? src.exportGlobal : d.exportGlobal
    };
  }
  return out;
}
function createdFromId(id){
  const t = parseInt(String(id || '').slice(0, -5), 36);
  return t > Date.UTC(2025, 0, 1) && t < Date.now() + 864e5 ? new Date(t).toISOString() : '';
}
function fmtStamp(iso){ const d = new Date(iso); return isNaN(d) ? '' : d.toLocaleDateString('fr-FR') + ' à ' + d.toLocaleTimeString('fr-FR', {hour:'2-digit', minute:'2-digit'}); }
function ageDays(iso){ const d = new Date(iso); if(isNaN(d)) return null; d.setHours(0,0,0,0); return Math.round((todayD() - d) / 864e5); }
function relTime(iso){ const d = new Date(iso); if(isNaN(d)) return ''; const m = Math.round((Date.now() - d) / 6e4); if(m < 1) return 'à l\u2019instant'; if(m < 60) return 'il y a ' + m + ' min'; const h = Math.round(m / 60); if(h < 24) return 'il y a ' + h + ' h'; const j = ageDays(iso); return j === 1 ? 'hier' : 'il y a ' + j + ' j'; }
function ageLabel(n){ return n === 0 ? 'aujourd\u2019hui' : n === 1 ? 'hier' : n + ' j'; }
function normalize(d){
  const base = defaultDb();
  d = d && typeof d === 'object' ? d : {};
  d.settings = Object.assign({}, base.settings, d.settings || {});
  d.settings.permissions = normalizePermissions(d.settings.permissions);
  if(!d.settings.doCode || typeof d.settings.doCode !== 'object' || !d.settings.doCode.hash) d.settings.doCode = null;
  for(const k of ['people','operations','adhoc','meetings']) if(!Array.isArray(d[k])) d[k] = k === 'people' ? base.people : [];
  for(const op of d.operations){ op.missions = op.missions || []; for(const m of op.missions){ m.tasks = m.tasks || []; m.journal = m.journal || []; } }
  for(const m of d.meetings) m.linkedItems = m.linkedItems || [];
  if(!Array.isArray(d.deleted)) d.deleted = [];
  const stamp = x => { if(x && !x.createdAt){ const c = createdFromId(x.id); if(c) x.createdAt = c; } };
  for(const op of d.operations) for(const m of op.missions){ stamp(m); m.tasks.forEach(stamp); }
  d.adhoc.forEach(stamp);
  return d;
}
