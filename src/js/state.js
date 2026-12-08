/* ============ État ============ */
let db;
let fileHandle = null;
let pendingHandle = null;
let dirty = false;
let lastSaved = null;
let saveError = null;
let saveTimer = null;
let route = {view: 'dash'};
const ui = {opFilter: {owner:'', type:'', phase:'', q:'', sector:''}, adhocOwner: '', meetPerson: null, catFilter: '', openJournals: new Set(), scope: ''};

try { const raw = localStorage.getItem(LS_KEY); db = normalize(raw ? JSON.parse(raw) : null); }
catch(e){ db = defaultDb(); }
