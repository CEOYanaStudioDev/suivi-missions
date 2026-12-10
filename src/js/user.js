/* ============ Utilisateur courant, codes d'accès et autorisations ============
   Rappel : ces contrôles évitent les erreurs de manipulation. Ils ne protègent pas les données,
   le fichier partagé reste lisible et modifiable hors de l'outil. */
const USER_KEY = 'suiviDO_utilisateur';
const ACCESS_KEY = 'suiviDO_acces';
const SCOPE_KEY = 'suiviDO_vue';
function storedUser(){ try { return localStorage.getItem(USER_KEY) || ''; } catch(e){ return ''; } }
function setCurrentUser(id){ try { localStorage.setItem(USER_KEY, id); } catch(e){} }
function readJsonKey(k){ try { const v = JSON.parse(localStorage.getItem(k) || '{}'); return v && typeof v === 'object' ? v : {}; } catch(e){ return {}; } }
function writeJsonKey(k, v){ try { localStorage.setItem(k, JSON.stringify(v)); } catch(e){} }

// Code d'accès d'un profil : settings.doCode pour le DO, champ code de la fiche pour les autres.
function codeOf(id){ const c = id === ME ? db.settings.doCode : (person(id) || {}).code; return c && c.hash ? c : null; }
// Un code saisi une fois est mémorisé sur le poste. Si le code change, il est redemandé.
function codeOk(id){ const c = codeOf(id); return !c || readJsonKey(ACCESS_KEY)[id] === c.hash; }
function rememberCode(id){ const c = codeOf(id), k = readJsonKey(ACCESS_KEY); if(c) k[id] = c.hash; else delete k[id]; writeJsonKey(ACCESS_KEY, k); }
// Utilisateur reconnu : nom choisi sur ce poste et, si le profil a un code, code déjà saisi ici.
function currentUser(){ const u = storedUser(); return u && codeOk(u) ? u : ''; }
// Première installation : aucune personne, aucun utilisateur choisi, aucun code. Le poste sert à préparer l'outil.
const setupMode = () => !storedUser() && !db.people.length && !codeOf(ME);
const isDO = () => currentUser() === ME || setupMode();

/* ---- Autorisations ---- */
const KIND_OF = {Mission: 'mission', 'Tâche': 'task', Ponctuelle: 'adhoc'};
function userRole(){ if(isDO()) return 'DO'; const p = person(currentUser()); return p ? (p.role === 'stagiaire' ? 'stagiaire' : 'charge') : ''; }
function perms(){ const r = userRole(); return r && r !== 'DO' ? db.settings.permissions[r] : null; }
function permLevel(action, kind){ const r = userRole(); if(r === 'DO') return 'all'; const p = perms(); return p ? p.grid[kind][action] : 'none'; }
// Opérations « à soi » : celles dont on est référent. Pour un stagiaire, aussi celles de son référent.
function myOpOwners(){ const u = currentUser(), p = person(u), s = new Set([u]); if(p && p.role === 'stagiaire' && p.attachedTo) s.add(p.attachedTo); return s; }
function isMine(kind, item, ctx = {}){
  const u = currentUser(); if(!u || !item) return false;
  const owners = myOpOwners(), op = ctx.op, m = ctx.mission;
  if(kind === 'op') return owners.has(item.ownerId);
  if(kind === 'adhoc') return item.ownerId === u || item.createdBy === u;
  if(op && owners.has(op.ownerId)) return true;
  if(kind === 'mission') return item.ownerId === u;
  if(kind === 'task') return item.ownerId === u || !!(m && m.ownerId === u);
  if(kind === 'journal') return !!(m && m.ownerId === u) || item.createdBy === u;
  return false;
}
// Création. Sans candidat : la création est-elle possible ici ? Avec candidat : cet élément précis est-il autorisé ?
// Au niveau « les siennes », on crée librement dans ses opérations, ailleurs seulement à son nom.
function canCreate(kind, ctx = {}, cand){
  const lvl = permLevel('create', kind);
  if(lvl === 'all') return true;
  if(lvl === 'none') return false;
  const u = currentUser();
  if(kind === 'op') return !cand || myOpOwners().has(cand.ownerId);
  if(kind === 'adhoc') return !cand || cand.ownerId === u;
  if(kind === 'journal') return isMine('mission', ctx.mission, ctx);
  const parentMine = kind === 'mission' ? myOpOwners().has(ctx.op && ctx.op.ownerId) : isMine('mission', ctx.mission, ctx);
  return parentMine || !cand || cand.ownerId === u;
}
// Au niveau « les siennes », hors de ses opérations, le responsable d'un nouvel élément est forcément soi-même.
function ownerLocked(kind, ctx = {}){
  if(permLevel('create', kind) !== 'own') return false;
  if(kind === 'op' || kind === 'adhoc') return true;
  return kind === 'mission' ? !myOpOwners().has(ctx.op && ctx.op.ownerId) : !isMine('mission', ctx.mission, ctx);
}
function canEdit(kind, item, ctx){ const lvl = permLevel('edit', kind); return lvl === 'all' || (lvl === 'own' && isMine(kind, item, ctx)); }
function canRemove(kind, item, ctx){
  if(isDO()) return true;
  const lvl = permLevel('delete', kind), p = perms();
  if(lvl === 'none' || !p || !item) return false;
  if(lvl === 'own' && !isMine(kind, item, ctx)) return false;
  return !p.deleteOnlyCreated || (!!item.createdBy && item.createdBy === currentUser());
}
// Mêmes contrôles à partir du résultat de resolve() (mission, tâche, tâche ponctuelle).
const ctxOf = r => ({op: r.op, mission: r.kind === 'Tâche' ? r.mission : r.item});
const canEditR = r => !!(r && r.item) && canEdit(KIND_OF[r.kind], r.item, ctxOf(r));
const canRemoveR = r => !!(r && r.item) && canRemove(KIND_OF[r.kind], r.item, ctxOf(r));

/* ---- Comptes rendus et exports ---- */
function meetLevel(){ return isDO() ? 'all' : (perms() || {}).meetings || 'none'; }
const canSeeMeetings = pid => isDO() || (pid === currentUser() && meetLevel() !== 'none');
const canWriteMeeting = pid => isDO() || (pid === currentUser() && meetLevel() === 'write');
const canChangeMeeting = m => isDO() || (!!m && m.personId === currentUser() && m.createdBy === currentUser() && meetLevel() === 'write');
const canExportPerson = pid => isDO() || (pid === currentUser() && !!(perms() || {}).exportPerson);
const canExportGlobal = () => isDO() || !!(perms() || {}).exportGlobal;

/* ---- Choix « Mes éléments » ou « Toute l'équipe », mémorisé par utilisateur sur le poste ---- */
function scopeMine(){ return readJsonKey(SCOPE_KEY)[currentUser() || '_'] === 'mine'; }
function setScope(v){ const k = readJsonKey(SCOPE_KEY); k[currentUser() || '_'] = v; writeJsonKey(SCOPE_KEY, k); }

/* ---- Empreinte des codes (WebCrypto, disponible hors ligne et en file://) ---- */
const toHex = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
const randHex = n => toHex(crypto.getRandomValues(new Uint8Array(n)));
async function hashCode(code, salt){
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey('raw', enc.encode(code), 'PBKDF2', false, ['deriveBits']);
  return toHex(await crypto.subtle.deriveBits({name: 'PBKDF2', salt: enc.encode(salt), iterations: 100000, hash: 'SHA-256'}, key, 256));
}
async function makeCode(code){ const salt = randHex(16); return {salt, hash: await hashCode(code, salt)}; }
async function checkCode(code, salt, hash){ return !!(code && salt && hash) && await hashCode(code, salt) === hash; }
// Code de secours du DO : 12 caractères sans 0, O, 1 ni I, affiché une seule fois.
const RESCUE_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
function newRescueCode(){ const r = crypto.getRandomValues(new Uint8Array(12)); return [...r].map(x => RESCUE_CHARS[x % RESCUE_CHARS.length]).join('').replace(/(.{4})(?=.)/g, '$1-'); }
const cleanRescue = s => String(s || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
