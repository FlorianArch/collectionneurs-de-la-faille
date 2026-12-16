// Decks officiels de Riot et méta du moment (public/decks.json), tenus à jour à la main : voir CLAUDE.md (Versionnage).
import { lire, ecrire } from './store.js';

let enCours = false;
/** Charge public/decks.json une fois (au premier passage sur Officiels ou Méta). */
export function chargerDecksPublics() {
  if (lire().decksPublics || enCours) return;
  enCours = true;
  fetch('/decks.json')
    .then(r => r.json())
    .then(decksPublics => ecrire({ decksPublics }))
    .catch(() => ecrire({ decksPublics: { officiels: [], meta: null, erreur: true } }))
    .finally(() => { enCours = false; });
}
