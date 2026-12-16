// Accès au stockage du navigateur. Les clés sont celles de l'ancienne page : ne pas les renommer,
// sinon les collections enregistrées hors connexion seraient perdues.
export const CLE_SAUVEGARDE = 'rbdb-v1';

export function lireJson(cle, defaut) {
  try { return JSON.parse(localStorage.getItem(cle)) ?? defaut; } catch { return defaut; }
}
export function ecrireJson(cle, valeur) {
  try { localStorage.setItem(cle, JSON.stringify(valeur)); } catch { /* stockage plein ou bloqué */ }
}
export function lireTexte(cle, defaut = '') {
  try { return localStorage.getItem(cle) ?? defaut; } catch { return defaut; }
}
export function ecrireTexte(cle, valeur) {
  try { localStorage.setItem(cle, valeur); } catch { /* idem */ }
}

/** Sauvegarde hors connexion : collection, decks et noms saisis. */
export function lireSauvegarde() {
  const o = lireJson(CLE_SAUVEGARDE, {}) || {};
  return { coll: o.coll || {}, decks: o.decks || {}, names: o.names || {} };
}
export function ecrireSauvegarde({ coll, decks, names }) {
  ecrireJson(CLE_SAUVEGARDE, { coll, decks, names });
}
