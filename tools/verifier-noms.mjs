// Vérifie que chaque carte a une traduction dans public/noms-fr.json (lancé par npm run check).
// Un nom propre (champion) s'écrit pareil dans les deux langues : il n'a pas besoin d'y être.
import { readFileSync } from 'node:fs';
import { cle } from '../src/donnees/cartes.js';

const lire = f => JSON.parse(readFileSync(f, 'utf8'));
const cartes = lire('public/cards.json'), { noms, sous } = lire('public/noms-fr.json');
const champions = new Set(cartes.filter(c => c.s).flatMap(c => [c.n, ...(c.g || [])]));
champions.add('Yi'); // sous-titre court de Master Yi
const manquants = new Set();
for (const c of cartes) {
  if (!noms[c.n] && !champions.has(c.n)) manquants.add(c.n);
  if (c.s && !sous[cle(c)] && !sous[c.s] && !champions.has(c.s)) manquants.add(c.s);
}
if (manquants.size) { console.log('Noms sans traduction (public/noms-fr.json) :\n' + [...manquants].join('\n')); process.exit(1); }
console.log('Noms français : toutes les cartes sont traduites.');
