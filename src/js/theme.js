/* ============ Identité visuelle ============ */
const THEMES = [['Gris EPFA (charte)','#2B2A29'],['Vert aménagement urbain','#516C58'],['Bleu information','#245A81'],['Bleu marine','#1f3f6e'],['Bordeaux','#7b1e3a'],['Vert foncé','#0f5c4d'],['Anthracite','#37474f']];
function hexToRgb(h){ h = String(h || '').replace('#',''); if(h.length === 3) h = h.split('').map(c => c + c).join(''); const n = parseInt(h, 16); return isNaN(n) || h.length !== 6 ? null : [n >> 16 & 255, n >> 8 & 255, n & 255]; }
const rgbToHex = c => '#' + c.map(v => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2,'0')).join('');
const mix = (c, t, w) => c.map((v, i) => v + (t[i] - v) * w);
function luminance(c){ const f = v => { v /= 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }; return .2126 * f(c[0]) + .7152 * f(c[1]) + .0722 * f(c[2]); }
function themeRgb(){ return hexToRgb(db.settings.themeColor) || hexToRgb('#2B2A29'); }
function renderBrand(){
  const s = db.settings;
  const logo = s.logo || (s.officialLogo !== false ? ASSETS.logo : '');
  $('#brand').innerHTML = (logo ? `<img src="${logo}" alt="Logo">` : `<span class="mark">${ic('map')}</span>`) + `<div class="btx"><div class="bt">${esc(s.appTitle)}</div><div class="bs">${esc(s.appSubtitle)}</div></div>`;
  document.title = [s.appTitle, s.appSubtitle].filter(Boolean).join(' · ');
  applyTheme();
}
function applyTheme(){
  const c = themeRgb(), r = document.documentElement.style;
  r.setProperty('--brand', rgbToHex(c));
  r.setProperty('--brand2', rgbToHex(mix(c, [255,255,255], .14)));
  r.setProperty('--brandd', rgbToHex(mix(c, [0,0,0], .25)));
  r.setProperty('--brandsoft', rgbToHex(mix(c, [240,241,235], .88)));
}
function loadLogo(){
  const inp = document.createElement('input'); inp.type = 'file'; inp.accept = 'image/png,image/jpeg,image/svg+xml,image/gif,image/webp';
  inp.onchange = () => {
    const f = inp.files[0]; if(!f) return;
    const rd = new FileReader();
    rd.onload = () => {
      const img = new Image();
      img.onload = () => {
        const H = 120, maxW = 480;
        let w = img.naturalWidth || 300, h = img.naturalHeight || 150;
        const k = Math.min(H / h, maxW / w, 1);
        const cv = document.createElement('canvas'); cv.width = Math.max(1, Math.round(w * k)); cv.height = Math.max(1, Math.round(h * k));
        cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height);
        db.settings.logo = cv.toDataURL('image/png');
        persist(); render(); toast('Logo enregistré');
      };
      img.onerror = () => toast('Image illisible', true);
      img.src = rd.result;
    };
    rd.readAsDataURL(f);
  };
  inp.click();
}
