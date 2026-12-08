/* ============ Stockage fichier (File System Access API) ============ */
const fsSupported = 'showOpenFilePicker' in window;
function idb(){ return new Promise((res, rej) => { const r = indexedDB.open('suiviDO', 1); r.onupgradeneeded = () => r.result.createObjectStore('kv'); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); }); }
async function idbGet(k){ try { const d = await idb(); return await new Promise(res => { const q = d.transaction('kv').objectStore('kv').get(k); q.onsuccess = () => res(q.result); q.onerror = () => res(null); }); } catch(e){ return null; } }
async function idbSet(k, v){ try { const d = await idb(); await new Promise(res => { const t = d.transaction('kv','readwrite'); t.objectStore('kv').put(v, k); t.oncomplete = res; t.onerror = res; }); } catch(e){} }
