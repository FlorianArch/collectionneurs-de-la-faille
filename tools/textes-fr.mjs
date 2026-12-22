// Effets des cartes en français.
//   node tools/textes-fr.mjs              génère public/textes-fr.json (npm run textes)
//   node tools/textes-fr.mjs --verifier   contrôle sans écrire (npm run check)
// Source à modifier à la main : tools/textes-fr.source.json, une traduction par phrase anglaise. Les effets
// partagent beaucoup de phrases : chacune n'est traduite qu'une fois. {M} = puissance, {E} = épuiser,
// {A} = rune au choix, {2} = énergie, {fury}… = rune d'un domaine.
import { readFileSync, writeFileSync } from 'node:fs';
import { cleTexte } from '../src/donnees/cartes.js';

const lire = f => JSON.parse(readFileSync(f, 'utf8'));
const cartes = lire('public/cards.json'), { mots, phrases, rappels } = lire('tools/textes-fr.source.json');
const SORTIE = 'public/textes-fr.json';

const SYMBOLES = { M: 'might', E: 'exhaust', A: 'rune_rainbow' };
const coder = t => t.replace(/:rb_might:/g, '{M}').replace(/:rb_exhaust:/g, '{E}').replace(/:rb_rune_rainbow:/g, '{A}')
  .replace(/:rb_energy_(\d+):/g, '{$1}').replace(/:rb_rune_(\w+):/g, '{$1}').replace(/’/g, "'").replace(/\s+/g, ' ').trim();
const decoder = t => t.replace(/\{(\w+)\}/g, (m, s) => `:rb_${SYMBOLES[s] || (/^\d+$/.test(s) ? 'energy_' : 'rune_') + s}:`);

/** Découpe une ligne : mots-clés du début, phrases, rappels entre parenthèses. */
function decouper(ligne) {
  const out = [];
  for (const brut of coder(ligne).split(/(\((?:[^()]|\([^()]*\))*\))/)) {
    let p = brut.trim();
    if (!p) continue;
    if (p[0] === '(') { out.push([rappels, p]); continue; }
    const m = p.match(/^((?:\[[^\]]+\]\s*(?:(?:\{\w+\})+(?![:,]))?\s*(?:—|,)?\s*)+)(?=$|[A-Z{"])/);
    if (m) { out.push([mots, m[1].trim()]); p = p.slice(m[1].length).trim(); }
    if (p) out.push([phrases, p]);
  }
  return out;
}

const manquants = new Set(), ecarts = [], textes = {}, vus = new Set();
const symboles = t => (t.match(/\{\w+\}/g) || []).sort().join();
for (const c of cartes) {
  if (!c.x || textes[cleTexte(c.x)]) continue;
  const lignes = c.x.split(/\r?\n/).map(l => decouper(l).map(([source, en]) => {
    const fr = source[en];
    if (!fr) { manquants.add(en); return en; }
    if (!vus.has(en) && symboles(en) !== symboles(fr)) ecarts.push(en + '\n  → ' + fr);
    vus.add(en);
    return fr;
  }).reduce((a, b) => a + (a && !/^[.,]/.test(b) ? ' ' : '') + b, ''));
  textes[cleTexte(c.x)] = decoder(lignes.join('\n'));
}
const erreur = (titre, liste) => { console.log(titre + ' :\n' + liste.join('\n')); process.exit(1); };
if (manquants.size) erreur('Phrases sans traduction (tools/textes-fr.source.json)', [...manquants]);
if (ecarts.length) erreur('Symboles différents entre l’anglais et le français', ecarts);

const json = JSON.stringify(textes);
if (!process.argv.includes('--verifier')) writeFileSync(SORTIE, json);
else if (readFileSync(SORTIE, 'utf8') !== json) erreur('public/textes-fr.json n’est pas à jour', ['Lance : npm run textes']);
console.log(`Effets français : ${Object.keys(textes).length} textes, tous traduits.`);
