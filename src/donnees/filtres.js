// Filtres et tri de l'onglet Cartes, repris de l'ancienne page.
import { PROVING_GROUNDS, nomAffiche, prix, sansAccents } from './cartes.js';
import { domainesLegende } from './decks.js';

/** Nombre de filtres actifs dans le panneau (pastille du bouton Filtres). */
export const nbFiltresActifs = f => f.t.length + f.r.length + f.c.length + (f.var ? 0 : 1) + (f.fr ? 1 : 0);

const dansExtension = (c, f) => f.s.includes(c.set) || (f.s.includes('OGS') && PROVING_GROUNDS.has(c.i));

/**
 * Cartes qui passent les filtres. ctx : { potes, deckAjout, parId } ;
 * deckAjout = deck ouvert quand on ajoute des cartes (seulement ses couleurs, pas de légendes ni jetons).
 */
export function filtrer(cartes, f, ctx) {
  const q = sansAccents(f.q);
  const ld = ctx.deckAjout ? domainesLegende(ctx.deckAjout, ctx.parId) : null;
  return cartes.filter(c => {
    if (c.v && !f.var) return false;
    if (f.fr && !Object.values(ctx.potes).some(p => p.coll[c.i])) return false;
    if (f.d.length && !c.d.some(d => f.d.includes(d))) return false;
    if (f.t.length && !f.t.includes(c.t)) return false;
    if (f.s.length && !dansExtension(c, f)) return false;
    if (f.r.length && !f.r.includes(c.r)) return false;
    if (f.c.length) { const e = c.e ?? -1; if (!f.c.includes(e >= 7 ? '7+' : String(e))) return false; }
    if (ctx.deckAjout) {
      if (c.t === 'legend' || c.t === 'token') return false;
      if (ld.length && !c.d.every(d => d === 'colorless' || ld.includes(d))) return false;
    }
    if (q && !c._s.includes(q)) return false;
    return true;
  });
}

export function trier(liste, f) {
  const s = f.sort;
  if (s === 'set') return f.s.includes('OGS') ? [...liste.filter(c => c.set !== 'OGN'), ...liste.filter(c => c.set === 'OGN')] : liste;
  const cmp = (a, b) => nomAffiche(a).localeCompare(nomAffiche(b));
  return [...liste].sort(
    s === 'name' ? cmp
      : s === 'cost' ? (a, b) => (a.e ?? 99) - (b.e ?? 99) || cmp(a, b)
        : s === 'price' ? (a, b) => (prix(b) ?? -1) - (prix(a) ?? -1)
          : (a, b) => (b.m ?? -1) - (a.m ?? -1));
}
