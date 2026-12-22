// Lecture d'une liste de deck collée (Discord, autre site, bouton « Copier la liste du deck »).
// Fonction pure : sert dans l'appli (import) et dans tools/ pour préparer les decks officiels et la méta.
// Formats reconnus, une carte par ligne : « 3 Nom (OGN-001/298) », « 3 OGN-001 », « 3x Nom », « Nom x3 », « Nom ».
// Les titres (Legend:, Champion:, Main deck:, Runes:, Battlefields:, Sideboard: et leurs équivalents français)
// rangent les cartes ; sans titre, le type de la carte décide.
import { cle, sansAccents } from './cartes.js';

const TITRES = [
  [/^(legend|légende|legende)\b/i, 'leg'],
  [/^(champion|chosen champion|champion choisi)\b/i, 'champ'],
  [/^(main|main deck|deck|deck principal|principal)\b/i, 'main'],
  [/^(runes?|rune deck)\b/i, 'runes'],
  [/^(battlefields?|champs?( de bataille)?)\b/i, 'bf'],
  [/^(sideboard|side|réserve|reserve)\b/i, 'side'],
];
const CODE = /\b([a-z]{2,4})-?(\d{1,3}[a-z*]*|sp\d+)(?:\/\d+)?\b/i;

/** Index de recherche : par code (« ogn-001 », « ogn-001/298 ») et par nom (complet ou seul). */
export function indexCartes(cartes) {
  const parCode = new Map(), parNom = new Map(), nomsFr = [];
  const ajouterNom = (k, c) => {
    const autre = parNom.get(k);
    // on préfère la version de base (ni variante, ni jeton) pour un nom donné
    if (!autre || (autre.v && !c.v) || (autre.t === 'token' && c.t !== 'token')) parNom.set(k, c);
  };
  for (const c of cartes) {
    parCode.set(c.c.toLowerCase(), c);
    parCode.set(c.c.toLowerCase().split('/')[0], c);
    ajouterNom(sansAccents(cle(c)), c);
    ajouterNom(sansAccents(c.n), c);
    if (c.nf) nomsFr.push([c.sf ? c.nf + ' – ' + c.sf : c.nf, c], [c.nf, c]);
  }
  // noms français ensuite : ils ne remplacent jamais un nom anglais
  const anglais = new Set(parNom.keys());
  for (const [nom, c] of nomsFr) if (!anglais.has(sansAccents(nom))) ajouterNom(sansAccents(nom), c);
  return { parCode, parNom };
}

function trouver(texte, index) {
  const m = texte.match(CODE);
  if (m) {
    const code = `${m[1]}-${m[2].padStart(3, '0')}`.toLowerCase();
    const c = index.parCode.get(code) || index.parCode.get(`${m[1]}-${m[2]}`.toLowerCase());
    if (c) return c;
  }
  const nom = sansAccents(texte.replace(/\([^)]*\)/g, '').replace(CODE, ''));
  const c = index.parNom.get(nom) || index.parNom.get(nom.replace(/,/, ' –')) || index.parNom.get(nom.replace(/ - /, ' – '));
  if (c) return c;
  // « Vi, Piltover Enforcer » : la carte de légende ne porte que son titre (« Piltover Enforcer »)
  const titre = index.parNom.get(nom.split(', ')[1] || '');
  return titre && titre.t === 'legend' ? titre : null;
}

/** Une ligne de carte : { q, texte } ou null. */
function ligneCarte(l) {
  let m = l.match(/^(\d+)\s*[x×]?\s+(.+)$/i);
  if (m) return { q: +m[1], texte: m[2] };
  m = l.match(/^(.+?)\s+[x×]\s*(\d+)$/i);
  if (m) return { q: +m[2], texte: m[1] };
  return { q: 1, texte: l };
}

/**
 * Transforme un texte en deck { name, leg, champ, main, runes, bf, side }.
 * Renvoie { deck, inconnues: [lignes non reconnues], n: cartes reconnues }.
 * tagChampion(deck) : tag de champion de la légende (decks.js), pour choisir le champion s'il n'est pas indiqué.
 */
export function lireListe(texte, cartes, tagChampion) {
  const index = indexCartes(cartes);
  const deck = { name: '', leg: '', champ: '', main: {}, runes: {}, bf: {}, side: {} };
  const inconnues = [];
  let rubrique = null, n = 0;
  const lignes = texte.split(/\r?\n/).map(l => l.replace(/^[-•*]\s*/, '').trim()).filter(Boolean);

  for (let l of lignes) {
    // « Main de Noxus » ou « Champ de mines » sont des cartes, pas des titres
    const titre = !index.parNom.has(sansAccents(l)) && TITRES.find(([re]) => re.test(l));
    if (titre) {
      rubrique = titre[1];
      l = l.replace(titre[0], '').replace(/^[^:]*:\s*/, '').replace(/^\(\d+\)\s*/, '').trim();
      if (!l || /^\(?\d+\)?:?$/.test(l)) continue;
    }
    const { q, texte: t } = ligneCarte(l);
    const c = trouver(t, index);
    if (!c) {
      // la première ligne non reconnue avant toute carte sert de nom au deck
      if (!n && !deck.name && !rubrique && !/\d/.test(l.slice(0, 2))) deck.name = l.slice(0, 60);
      else inconnues.push(l);
      continue;
    }
    n += q;
    if (c.t === 'legend') { deck.leg = c.i; continue; }
    if (rubrique === 'champ' && !deck.champ) { deck.champ = c.i; if (q > 1) deck.main[c.i] = (deck.main[c.i] || 0) + q - 1; continue; }
    const s = c.t === 'rune' ? 'runes' : c.t === 'battlefield' ? 'bf' : rubrique === 'side' ? 'side' : 'main';
    deck[s][c.i] = (deck[s][c.i] || 0) + q;
  }

  // sans ligne « Champion », le premier champion du bon tag du deck principal devient le champion choisi
  if (!deck.champ && deck.leg && tagChampion) {
    const tag = tagChampion(deck);
    const parId = Object.fromEntries(cartes.map(c => [c.i, c]));
    const id = Object.keys(deck.main).find(i => (parId[i].st || []).includes('champion') && (parId[i].g || []).includes(tag));
    if (id) { deck.champ = id; if (--deck.main[id] === 0) delete deck.main[id]; }
  }
  return { deck, inconnues, n };
}
