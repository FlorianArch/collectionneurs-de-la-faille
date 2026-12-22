// Noms et effets français des cartes. Le nom anglais (c.n, c.s) reste la référence : clés, decks, Cardmarket.
// Pour chaque carte, dans l'ordre : le nom que j'ai validé, celui validé par le plus de potes, la traduction
// provisoire (public/noms-fr.json), l'anglais.
//   c.nf, c.sf : nom et sous-titre français    c.valide : nom validé par quelqu'un du groupe
//   c.nom, c.sous : nom et sous-titre dans la langue choisie
//   c.xf : effet français (public/textes-fr.json)    c.effet : effet dans la langue choisie
import { cle, cleTexte, preparerRecherche } from './cartes.js';
import { useStore, lire, ecrire } from './store.js';
import { ecrireTexte } from './local.js';

let traductions = { noms: {}, sous: {} }, textes = {};

async function charger(fichier, defaut) {
  try {
    const r = await fetch('/' + fichier);
    if (!r.ok) throw new Error(fichier + ' ' + r.status);
    return await r.json();
  } catch (e) { console.error(e); return defaut; }
}

/** Charge les traductions ; sans elles, les cartes gardent leur nom et leur effet anglais. */
export async function chargerTraductions() {
  [traductions, textes] = await Promise.all([charger('noms-fr.json', traductions), charger('textes-fr.json', textes)]);
}

/** Noms saisis par un joueur, rangés par carte toutes versions confondues : { clé: { n, s } }. */
function parCarte(names, parId) {
  const out = {};
  for (const [id, v] of Object.entries(names || {})) if (parId[id] && v.n) out[cle(parId[id])] ??= v;
  return out;
}

/** Noms validés dans le groupe : les miens d'abord, sinon le plus fréquent chez mes potes. */
function nomsValides({ names, potes, parId }) {
  const votes = {};
  for (const p of Object.values(potes)) {
    for (const [k, v] of Object.entries(parCarte(p.names, parId))) {
      const t = JSON.stringify([v.n, v.s || '']);
      (votes[k] ??= {})[t] = (votes[k][t] || 0) + 1;
    }
  }
  const out = {};
  for (const [k, l] of Object.entries(votes)) {
    const [n, s] = JSON.parse(Object.entries(l).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))[0][0]);
    out[k] = { n, s };
  }
  return { ...out, ...parCarte(names, parId) };
}

function nommer(c, valide, langue) {
  const nf = valide?.n || traductions.noms[c.n] || c.n;
  const sf = c.s ? valide?.s || traductions.sous[cle(c)] || traductions.sous[c.s] || c.s : '';
  const xf = c.x && textes[cleTexte(c.x)], fr = langue === 'fr';
  return preparerRecherche({ ...c, nf, sf, xf, valide: !!valide, nom: fr ? nf : c.n, sous: fr ? sf : c.s, effet: fr && xf || c.x });
}

let signature = '';
/** Recalcule les noms si la langue ou un nom validé a changé. De nouvelles cartes : les écrans se mettent à jour seuls. */
function actualiser() {
  const etat = lire(), { cartes, langue } = etat;
  if (!cartes.length) return;
  const valides = nomsValides(etat), s = langue + cartes.length + JSON.stringify(valides);
  if (s === signature) return;
  signature = s;
  const nouvelles = cartes.map(c => nommer(c, valides[cle(c)], langue));
  ecrire({ cartes: nouvelles, parId: Object.fromEntries(nouvelles.map(c => [c.i, c])) });
}

/** À lancer une fois au démarrage, avant l'arrivée des cartes. */
export function suivreNoms() {
  useStore.subscribe((s, avant) => {
    if (s.langue !== avant.langue || s.names !== avant.names || s.potes !== avant.potes || s.cartes.length !== avant.cartes.length) actualiser();
  });
}

/** Langue des cartes (noms et effets) : 'fr' ou 'en'. */
export function choisirLangue(langue) {
  ecrireTexte('rb-lang', langue);
  ecrire({ langue });
}
