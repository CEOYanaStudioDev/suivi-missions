/* ============ Utilisateur courant ============ */
const USER_KEY = 'suiviDO_utilisateur';
function currentUser(){ try { return localStorage.getItem(USER_KEY) || ''; } catch(e){ return ''; } }
function setCurrentUser(id){ try { localStorage.setItem(USER_KEY, id); } catch(e){} }
const isDO = () => (currentUser() || ME) === ME;
const canDelete = item => isDO() || (item && item.createdBy && item.createdBy === currentUser());
