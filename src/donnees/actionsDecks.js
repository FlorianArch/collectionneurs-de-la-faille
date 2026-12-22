// Actions sur le deck ouvert (onglet Decks, ajout depuis l'onglet Cartes et depuis la fiche d'une carte).
import { lire, enregistrerDeck, supprimerDeck } from './store.js';
import { ui, majUi, toast, allerA } from './ui.js';
import { section, tagLegende, deckVide, nouvelId } from './decks.js';
import { nomDe } from './cartes.js';
import { lireListe } from './importDeck.js';

export const deckOuvert = () => { const id = ui().deck; return id ? lire().decks[id] || null : null; };

/** Modifie le deck ouvert : f reçoit une copie et la modifie. */
export function modifierDeck(f) {
  const id = ui().deck, d = lire().decks[id];
  if (!d) return;
  const copie = structuredClone(d);
  f(copie);
  enregistrerDeck(id, copie);
}

export function creerDeck() {
  if (!lire().pret) { toast('Tes données se chargent encore'); return null; }
  const id = nouvelId();
  enregistrerDeck(id, deckVide());
  ouvrirDeck(id);
  return id;
}

export function ouvrirDeck(id) {
  majUi({ deck: id, dTab: 'cartes', dSec: 'main' });
  scrollTo(0, 0);
}
export function fermerDeck() { majUi({ deck: null, ajoutDeck: false }); }

export function effacerDeck(id) {
  supprimerDeck(id);
  fermerDeck();
  toast('Deck supprimé');
}

/** Ajoute une carte au deck ouvert (le premier champion du bon tag devient le champion choisi). */
export function ajouterAuDeck(id) {
  const { parId } = lire(), d = deckOuvert(), c = parId[id];
  if (!d || !c) return;
  const avant = structuredClone(d), deckId = ui().deck;
  modifierDeck(x => {
    const s = section(c);
    if (s === 'main' && !x.champ && (c.st || []).includes('champion') && (c.g || []).includes(tagLegende(x, parId))) x.champ = id;
    else { x[s] = x[s] || {}; x[s][id] = (x[s][id] || 0) + 1; }
  });
  toast(nomDe(c) + ' ajouté au deck', () => enregistrerDeck(deckId, avant));
}

/** + ou − sur une carte d'une section du deck ouvert. */
export function changerDansDeck(id, s, pas) {
  modifierDeck(d => {
    d[s] = d[s] || {};
    if (s === 'main' && id === d.champ && pas < 0 && !d.main[id]) d.champ = '';
    else { const v = (d[s][id] || 0) + pas; if (v > 0) d[s][id] = v; else delete d[s][id]; }
  });
}

/** Crée un deck à partir d'une liste collée ; renvoie { n, inconnues } (n = 0 : rien de reconnu, aucun deck créé). */
export function importerListe(texte) {
  const { cartes, parId, pret } = lire();
  if (!pret) { toast('Tes données se chargent encore'); return null; }
  const r = lireListe(texte, cartes, d => tagLegende(d, parId));
  if (!r.n) return r;
  const id = nouvelId();
  enregistrerDeck(id, { ...deckVide(), ...r.deck, name: r.deck.name || 'Deck importé' });
  majUi({ importer: false, dVue: 'mes', deckExt: null });
  ouvrirDeck(id);
  toast(`${r.n} ${r.n > 1 ? 'cartes importées' : 'carte importée'}` + (r.inconnues.length ? `, ${r.inconnues.length} non reconnue${r.inconnues.length > 1 ? 's' : ''}` : ''));
  return r;
}

/** Copie un deck (pote, officiel, méta) dans ses propres decks et l'ouvre. */
export function copierDansMesDecks(d) {
  if (!lire().pret) { toast('Tes données se chargent encore'); return; }
  const id = nouvelId(), { name, leg, champ, main, runes, bf, side } = structuredClone(d);
  enregistrerDeck(id, { ...deckVide(), name: name || 'Deck copié', leg: leg || '', champ: champ || '', main: main || {}, runes: runes || {}, bf: bf || {}, side: side || {} });
  majUi({ deckExt: null, dVue: 'mes' });
  ouvrirDeck(id);
  toast('Deck copié dans tes decks');
}

/** Passe à l'onglet Cartes pour choisir des cartes à ajouter au deck ouvert. */
export function choisirCartes() { majUi({ ajoutDeck: true, saisie: false }); allerA('cartes'); }
/** Fin de l'ajout : retour au deck. */
export function finAjout() { majUi({ ajoutDeck: false }); allerA('decks'); }
