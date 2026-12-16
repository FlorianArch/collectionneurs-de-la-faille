// Construit public/decks.json (onglets Decks › Officiels et Méta) à partir des listes texte de donnees-decks/.
//   donnees-decks/officiels.txt : decks préconstruits de Riot
//   donnees-decks/meta.txt      : méta du moment (en-tête « @ maj AAAA-MM-JJ | nom de la source | adresse »)
// Chaque deck : « === Nom | info | date ou ? | source », puis la liste au format de l'import de l'appli.
// Lancer : npm run decks. S'arrête sans rien écrire si une carte n'est pas reconnue.
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { lireListe } from '../src/donnees/importDeck.js';
import { tagLegende, nbPrincipal, somme } from '../src/donnees/decks.js';

const cartes = JSON.parse(readFileSync('public/cards.json', 'utf8'));
const parId = Object.fromEntries(cartes.map(c => [c.i, c]));
let erreurs = 0;

/** Découpe un fichier en decks { tete: [champs], texte }. */
function blocs(fichier) {
  if (!existsSync(fichier)) return { entete: null, decks: [] };
  const lignes = readFileSync(fichier, 'utf8').split(/\r?\n/).filter(l => !l.startsWith('#'));
  const entete = lignes.find(l => l.startsWith('@ '))?.slice(2).split('|').map(s => s.trim()) || null;
  const decks = [];
  for (const l of lignes) {
    if (l.startsWith('=== ')) decks.push({ tete: l.slice(4).split('|').map(s => s.trim()), texte: '' });
    else if (decks.length && !l.startsWith('@ ')) decks[decks.length - 1].texte += l + '\n';
  }
  return { entete, decks };
}

function lire(b, fichier) {
  const { deck, inconnues } = lireListe(b.texte, cartes, d => tagLegende(d, parId));
  const nom = b.tete[0];
  const bilan = `${nbPrincipal(deck)} principal (champion compris), ${somme(deck.runes)} runes, ${somme(deck.bf)} champs`;
  if (inconnues.length || !deck.leg) {
    erreurs++;
    console.error(`${fichier} › ${nom} : ${!deck.leg ? 'légende introuvable ; ' : ''}non reconnues : ${inconnues.join(' | ') || 'aucune'}`);
  } else console.log(`${nom} : ${bilan}`);
  delete deck.name;
  return deck;
}

const off = blocs('donnees-decks/officiels.txt');
const officiels = off.decks.map((b, n) => ({
  id: 'off' + n, nom: b.tete[0], produit: b.tete[1] || '', sortie: /^\d{4}-\d\d-\d\d$/.test(b.tete[2]) ? b.tete[2] : '', source: b.tete[3] || '',
  deck: lire(b, 'officiels'),
}));

const met = blocs('donnees-decks/meta.txt');
const meta = met.entete ? {
  maj: met.entete[0].replace(/^maj\s*/, ''), source: { nom: met.entete[1], url: met.entete[2] },
  decks: met.decks.map((b, n) => ({ rang: n + 1, nom: b.tete[0], info: b.tete[1] || '', source: b.tete[3] || '', deck: lire(b, 'meta') })),
} : null;

if (erreurs) { console.error(`\n${erreurs} deck(s) à corriger : public/decks.json n'a pas été modifié.`); process.exit(1); }
writeFileSync('public/decks.json', JSON.stringify({ officiels, meta }));
console.log(`\npublic/decks.json : ${officiels.length} decks officiels, ${meta?.decks.length || 0} decks de méta.`);
