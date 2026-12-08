// Assemble l'outil en un seul fichier HTML autonome : dist/Suivi_missions_DO.html
// Usage : node scripts/build.mjs
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = p => readFileSync(join(root, p), 'utf8');
const b64 = (p, mime) => `data:${mime};base64,` + readFileSync(join(root, p)).toString('base64');

// L'ordre compte : tous les fichiers partagent la même portée globale.
export const JS_FILES = [
  'core.js', 'state.js', 'storage.js', 'user.js', 'sync.js', 'file.js',
  'domain.js', 'theme.js', 'icons.js', 'ui.js', 'nav.js',
  'views/dashboard.js', 'views/waiting.js', 'views/operations.js', 'views/adhoc.js',
  'views/meetings.js', 'views/team.js', 'views/exports.js', 'views/settings.js',
  'forms.js', 'events.js', 'excel.js', 'main.js'
];
export const OUT_FILE = 'dist/Suivi_missions_DO.html';

export function build() {
  const pkg = JSON.parse(read('package.json'));
  const exceljsPath = 'node_modules/exceljs/dist/exceljs.min.js';
  if (!existsSync(join(root, exceljsPath))) throw new Error('ExcelJS introuvable : lance « npm install » avant le build.');
  const exceljs = read(exceljsPath);
  if (/<\/script/i.test(exceljs)) throw new Error('La bibliothèque ExcelJS contient « </script » et casserait la page.');

  const assets = {
    logo: b64('assets/logo.png', 'image/png'),
    banner: b64('assets/banner.jpg', 'image/jpeg'),
    icono1: b64('assets/icono1.png', 'image/png'),
    icono2: b64('assets/icono2.png', 'image/png')
  };
  const font = `@font-face{font-family:'Bebas Neue';font-style:normal;font-weight:400;font-display:swap;src:url(${b64('assets/bebas-neue.woff2', 'font/woff2')}) format('woff2')}`;
  const css = font + '\n' + read('src/styles/app.css');

  const app = [
    '"use strict";',
    `const ASSETS = ${JSON.stringify(assets)};`,
    `const APP_VERSION = ${JSON.stringify(pkg.version)};`,
    ...JS_FILES.map(f => read('src/js/' + f))
  ].join('\n');
  if (/<\/script/i.test(app)) throw new Error('Le code de l\'application contient « </script ».');

  // Fonctions de remplacement : évite l'interprétation des « $ » du contenu inséré.
  const html = read('src/index.html')
    .replace('/*__STYLES__*/', () => css)
    .replace('/*__EXCELJS__*/', () => exceljs)
    .replace('/*__APP__*/', () => app);

  mkdirSync(join(root, 'dist'), { recursive: true });
  writeFileSync(join(root, OUT_FILE), html, 'utf8');
  return { file: OUT_FILE, bytes: Buffer.byteLength(html), version: pkg.version };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const r = build();
  console.log(`${r.file} · version ${r.version} · ${(r.bytes / 1024 / 1024).toFixed(2)} Mo`);
}
