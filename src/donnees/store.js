// État central de l'appli. Firebase et la sauvegarde locale y écrivent ; les écrans le lisent
// et se mettent à jour seuls (plus de renderX() à appeler à la main).
import { create } from 'zustand';
import { ecrireSauvegarde, lireTexte } from './local.js';
import { cle } from './cartes.js';

export const useStore = create(() => ({
  // chargement : load, conn, sync, local, out, cut, fail, nocards (textes dans STATUTS)
  statut: 'load',
  progression: 0,
  cartes: [],
  parId: {},
  pret: false,

  // données du joueur
  coll: {},
  foils: {},     // carte -> nombre d'exemplaires foil (compris dans coll)
  souhaits: {},  // carte -> exemplaires possédés au moment du souhait
  decks: {},
  names: {},     // noms français validés : carte -> { n, s }

  // compte et groupe
  firebaseDispo: false,
  user: null,
  me: {},
  membre: false,
  potes: {},
  potesPrets: false,
  echanges: {},
  importN: 0,

  // divers
  notes: [],
  decksPublics: null, // public/decks.json : { officiels: [...], meta: {...} }, chargé à la première visite de Decks
  versionDD: '',
  langue: lireTexte('rb-lang') === 'en' ? 'en' : 'fr', // langue des noms de cartes
}));

export const STATUTS = {
  load: 'Chargement des cartes',
  conn: 'Connexion à ta sauvegarde',
  sync: '',
  local: 'Enregistré sur cet appareil',
  cut: 'Synchronisation interrompue, recharge la page',
  fail: 'Échec de la sauvegarde, réessaie',
  full: 'Espace de sauvegarde plein',
  nocards: 'Cartes non chargées',
  out: 'Non connecté : sauvegarde sur cet appareil',
};

export const lire = () => useStore.getState();
export const ecrire = partiel => useStore.setState(partiel);

/* ---------- écritures vers Firebase : regroupées et jamais en parallèle sur la même clé ---------- */

/** Dépôt Firestore du joueur connecté ({ set, del }), ou null hors connexion. Fourni par firebase.js. */
let depot = null;
export const brancherDepot = d => { depot = d; };

const minuteurs = {}, enCours = {};
/** Cartes dont la quantité n'est pas encore enregistrée : la synchro ne doit pas les écraser. */
export const enAttente = new Set();

export function plusTard(k, fn, ms) {
  clearTimeout(minuteurs[k]);
  minuteurs[k] = setTimeout(() => { delete minuteurs[k]; fn(); }, ms);
}
export const ecritureEnCours = k => !!(minuteurs[k] || enCours[k]);

export async function ecrireFirebase(k, fn) {
  if (enCours[k]) { enCours[k].encore = fn; return; }
  enCours[k] = {};
  try { await fn(); } catch (e) { console.error(e); ecrire({ statut: 'fail' }); }
  const encore = enCours[k].encore;
  delete enCours[k];
  if (encore) ecrireFirebase(k, encore);
}

const sauverLocal = () => { const { coll, foils, souhaits, decks, names } = lire(); ecrireSauvegarde({ coll, foils, souhaits, decks, names }); };

/** Enregistre la ligne de collection d'une carte : { q } et, s'il y a des foils, { f }. */
function enregistrerCarte(id) {
  if (!depot) { sauverLocal(); return; }
  enAttente.add(id);
  plusTard('c' + id, () => ecrireFirebase('c' + id, async () => {
    const q = lire().coll[id] || 0, f = lire().foils[id] || 0;
    await (q ? depot.set('coll', id, f ? { q, f } : { q }) : depot.del('coll', id));
    enAttente.delete(id);
  }), 500);
}

/* ---------- actions ---------- */

/** Fixe le nombre d'exemplaires possédés d'une carte (0 à 99). Les foils ne dépassent jamais ce nombre. */
export function fixerQuantite(id, q) {
  q = Math.max(0, Math.min(99, q));
  const { coll: c, foils: fo } = lire();
  const coll = { ...c }, foils = { ...fo };
  if (q) coll[id] = q; else delete coll[id];
  if (foils[id] > q) { if (q) foils[id] = q; else delete foils[id]; }
  ecrire({ coll, foils });
  enregistrerCarte(id);
  suivreSouhait(id, q);
}

/** Fixe combien d'exemplaires possédés sont foil (0 au nombre possédé). */
export function fixerFoils(id, f) {
  f = Math.max(0, Math.min(lire().coll[id] || 0, f));
  const foils = { ...lire().foils };
  if (f) foils[id] = f; else delete foils[id];
  ecrire({ foils });
  enregistrerCarte(id);
}

/* ---------- liste de souhaits : une carte en sort dès qu'on possède un exemplaire de plus qu'au moment du souhait ---------- */

function enregistrerSouhait(id) {
  if (!depot) { sauverLocal(); return; }
  ecrireFirebase('w' + id, () => {
    const b = lire().souhaits[id];
    return b == null ? depot.del('wish', id) : depot.set('wish', id, { q: b, at: Date.now() });
  });
}

/** Ajoute la carte à la liste de souhaits, ou l'en retire. */
export function basculerSouhait(id) {
  const souhaits = { ...lire().souhaits };
  if (id in souhaits) delete souhaits[id]; else souhaits[id] = lire().coll[id] || 0;
  ecrire({ souhaits });
  enregistrerSouhait(id);
}

/** Après un changement de quantité : exemplaire en plus obtenu -> hors de la liste ; exemplaire perdu -> on attend toujours le suivant. */
function suivreSouhait(id, q) {
  const b = lire().souhaits[id];
  if (b == null || q === b) return;
  const souhaits = { ...lire().souhaits };
  if (q > b) delete souhaits[id]; else souhaits[id] = q;
  ecrire({ souhaits });
  enregistrerSouhait(id);
}

/** Enregistre un deck (création ou modification). */
export function enregistrerDeck(id, deck) {
  const d = { ...deck, at: Date.now() };
  delete d._id;
  ecrire({ decks: { ...lire().decks, [id]: d } });
  if (depot) plusTard('d' + id, () => ecrireFirebase('d' + id, () => depot.set('decks', id, lire().decks[id])), 700);
  else sauverLocal();
}

export function supprimerDeck(id) {
  const decks = { ...lire().decks };
  delete decks[id];
  ecrire({ decks });
  if (depot) ecrireFirebase('d' + id, () => depot.del('decks', id));
  else sauverLocal();
}

/** Nom français validé pour une carte ({ n, s }), valable pour toutes ses versions ; vide pour l'effacer. */
export function enregistrerNom(id, v) {
  const { parId } = lire(), names = { ...lire().names };
  id = Object.keys(names).find(i => parId[i] && cle(parId[i]) === cle(parId[id])) ?? id; // déjà nommée sous une autre version
  if (v.n || v.s) names[id] = v; else delete names[id];
  ecrire({ names });
  if (depot) ecrireFirebase('n' + id, () => v.n || v.s ? depot.set('names', id, v) : depot.del('names', id));
  else sauverLocal();
}
