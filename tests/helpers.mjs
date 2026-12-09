// Outils communs aux tests : lance un navigateur et ouvre l'outil construit (dist/).
// Le navigateur utilisé est Chrome ou Edge déjà installé sur la machine :
//   CHROME_PATH=/chemin/vers/chrome   ou   BROWSER_CHANNEL=msedge
import { chromium } from 'playwright-core';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { makeDemo } from '../scripts/demo-data.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
export const APP_URL = pathToFileURL(join(root, 'dist/Suivi_missions_DO.html')).href;
export const DO = 'DO';
export { makeDemo };

export async function launch() {
  const asRoot = typeof process.getuid === 'function' && process.getuid() === 0;
  const opts = { args: asRoot ? ['--no-sandbox'] : [] };
  if (process.env.CHROME_PATH) opts.executablePath = process.env.CHROME_PATH;
  else opts.channel = process.env.BROWSER_CHANNEL || 'chrome';
  return chromium.launch(opts);
}

// Ouvre l'outil dans un contexte neuf. data = null simule un poste qui n'a jamais ouvert l'outil.
export async function openApp(browser, { user = DO, data = makeDemo(), viewport = { width: 1440, height: 900 } } = {}) {
  const context = await browser.newContext({ viewport, acceptDownloads: true });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push(String(e)));
  page.on('dialog', d => d.accept());
  await page.goto(APP_URL);
  // Le poste est préparé par un premier chargement, puis la page est rechargée.
  // Pas d'addInitScript : un script d'initialisation qui touche au localStorage fait perdre
  // à Chrome, une fois sur cinq environ, ce que la page y écrit avant un rechargement.
  if (data || user) {
    await page.evaluate(({ data, user }) => {
      if (data) localStorage.setItem('suiviDO_donnees', data);
      if (user) localStorage.setItem('suiviDO_utilisateur', user);
    }, { data: data ? JSON.stringify(data) : null, user });
    await page.reload();
  }
  await page.waitForSelector('#nav .nav-i');
  return { page, context, errors, data };
}

// Fichier de données simulé, pour tester la synchronisation sans fenêtre de choix de fichier.
// À appeler dans la page : const f = makeFakeFile(contenuInitial)
export const FAKE_FILE = `
  window.makeFakeFile = (initial) => {
    const f = { name: 'partage.json', content: initial || '', mod: 1,
      getFile: async () => ({ lastModified: f.mod, text: async () => f.content }),
      createWritable: async () => ({ write: async t => { f.content = t; f.mod++; }, close: async () => {} }) };
    return f;
  };
`;
