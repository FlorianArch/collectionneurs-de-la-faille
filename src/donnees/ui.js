// État de l'interface partagé entre écrans (filtres, fenêtres ouvertes, deck en cours, brouillons d'échange…).
// Rien ici n'est enregistré dans Firebase ; seuls quelques réglages vont dans le navigateur.
import { create } from 'zustand';
import { lireTexte, ecrireTexte } from './local.js';

export const FILTRES_VIDES = { q: '', d: [], t: [], s: [], r: [], c: [], var: true, fr: false, sort: 'set' };

export const useUi = create(() => ({
  // Cartes
  filtres: FILTRES_VIDES,
  filtresOuverts: false,
  cols2: lireTexte('rb-cols') !== '3',
  saisie: false,
  inviteMasquee: lireTexte('rb-inv') === '1',

  // Fenêtres
  fiche: null,        // identifiant de la carte affichée
  nomFr: null,        // nom français à valider ou corriger : { id, scan }
  compte: false,
  scanner: false,
  notifs: false,      // 'liste' | 'notes' | false
  echange: null,      // proposition affichée (objet, brouillon compris)

  // Decks
  dVue: 'mes',        // liste affichée : 'mes' | 'potes' | 'off' | 'meta'
  deckExt: null,      // deck d'un pote, officiel ou de la méta ouvert en lecture : { d, titre, sous }
  importer: false,    // fenêtre « Importer une liste » ouverte
  deck: null,         // identifiant du deck ouvert
  ajoutDeck: false,   // on choisit des cartes pour le deck ouvert
  dTab: 'cartes',
  dSec: 'main',

  // Échanges
  pote: null,         // '__cours', '__souhaits' ou uid du pote choisi
  pView: 'coll',      // 'coll' | 'ech'
  xSide: 'get',       // 'get' | 'give'
  brouillons: {},     // uid -> { get: {}, give: {} }
  contre: null,       // { id, to } : contre-proposition en préparation

  // Message en bas d'écran
  toast: null,
}));

export const ui = () => useUi.getState();
export const majUi = p => useUi.setState(p);

export function majFiltres(p) { majUi({ filtres: { ...ui().filtres, ...p } }); }
/** Ajoute ou retire une valeur d'un filtre à choix multiples (d, t, s, r, c). */
export function basculerFiltre(g, v) {
  const l = ui().filtres[g];
  majFiltres({ [g]: l.includes(v) ? l.filter(x => x !== v) : [...l, v] });
}
export function effacerFiltres(aussiRecherche) {
  const f = ui().filtres;
  majUi({ filtres: { ...FILTRES_VIDES, q: aussiRecherche ? '' : f.q, sort: f.sort } });
}
export function basculerColonnes() {
  const cols2 = !ui().cols2;
  ecrireTexte('rb-cols', cols2 ? '2' : '3');
  majUi({ cols2 });
}
export function masquerInvite() { ecrireTexte('rb-inv', '1'); majUi({ inviteMasquee: true }); }

let numToast = 0;
/** Affiche un message court ; avec annuler, propose un bouton « Annuler » plus longtemps. */
export function toast(message, annuler) { majUi({ toast: { n: ++numToast, message, annuler: annuler || null } }); }

/** Va sur un onglet (#cartes, #decks…). */
export const allerA = v => { if (location.hash !== '#' + v) location.hash = v; };
