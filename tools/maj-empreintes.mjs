// Fabrique public/empreintes.bin (scanner de cartes) à partir de public/cards.json et des planches public/s/.
// À relancer quand des cartes ou des visuels sont ajoutés : npm run empreintes
// Les images sont lues par Edge sans fenêtre (aucune dépendance à installer).
import { createServer } from 'node:http';
import { spawn } from 'node:child_process';
import { existsSync, mkdtempSync, rmSync } from 'node:fs';
import { readFile, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, normalize, extname } from 'node:path';
import { fileURLToPath } from 'node:url';

const racine = fileURLToPath(new URL('..', import.meta.url));
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.webp': 'image/webp' };
const edge = [process.env['ProgramFiles(x86)'], process.env.ProgramFiles].filter(Boolean)
  .map(d => join(d, 'Microsoft/Edge/Application/msedge.exe')).find(existsSync);
if (!edge) { console.error('Edge est introuvable.'); process.exit(1); }

const profil = mkdtempSync(join(tmpdir(), 'empreintes-'));
let navigateur;
function finir(code) {
  navigateur?.once('exit', () => { try { rmSync(profil, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }); } catch { /* dossier temporaire */ } process.exit(code); });
  navigateur?.kill();
}
const serveur = createServer(async (req, rep) => {
  if (req.method === 'POST') {
    const morceaux = [];
    for await (const m of req) morceaux.push(m);
    const corps = Buffer.concat(morceaux);
    rep.end();
    if (req.url === '/erreur') { console.error(corps.toString()); return finir(1); }
    await writeFile(join(racine, 'public/empreintes.bin'), corps);
    console.log(`public/empreintes.bin : ${Math.round(corps.length / 1024)} Ko (champs de bataille : ${req.url.split('?')[1]})`);
    return finir(0);
  }
  const chemin = join(racine, normalize(decodeURIComponent(req.url.split('?')[0])));
  try { rep.setHeader('Content-Type', TYPES[extname(chemin)] || 'application/octet-stream'); rep.end(await readFile(chemin)); }
  catch { rep.statusCode = 404; rep.end(); }
});
serveur.listen(0, '127.0.0.1', () => {
  navigateur = spawn(edge, ['--headless', '--disable-gpu', '--no-first-run', `--user-data-dir=${profil}`, `http://127.0.0.1:${serveur.address().port}/tools/empreintes.html`], { stdio: 'ignore' });
});
setTimeout(() => { console.error('Trop long, abandon.'); finir(1); }, 180000);
