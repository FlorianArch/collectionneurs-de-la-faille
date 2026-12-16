// Règles et calculs des decks, repris de l'ancienne page.
import { cle, nomAffiche, prix, COUTS, NBSP, LIBELLES, championDe } from './cartes.js';

export const somme = o => Object.values(o || {}).reduce((a, b) => a + b, 0);
/** Section d'une carte dans un deck : runes, champs de bataille ou deck principal. */
export const section = c => c.t === 'rune' ? 'runes' : c.t === 'battlefield' ? 'bf' : 'main';
export const nouvelId = () => 'd' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
export const deckVide = () => ({ name: 'Nouveau deck', leg: '', champ: '', main: {}, runes: {}, bf: {}, side: {}, at: Date.now() });
/** Cartes du deck principal, champion choisi compris. */
export const nbPrincipal = d => somme(d.main) + (d.champ ? 1 : 0);

export function domainesLegende(d, parId) { const l = parId[d.leg]; return l ? l.d.filter(x => x !== 'colorless') : []; }
/** Tag de champion de la légende : le champion choisi doit le porter, dans les couleurs de la légende. */
export function tagLegende(d, parId) { const l = parId[d.leg]; return l && l.g ? (championDe(l) || l.g[0]) : null; }

/** Exemplaires possédés d'une carte, toutes versions confondues (même nom). */
export function possedesParNom(k, cartes, coll) { return cartes.reduce((a, c) => a + (cle(c) === k ? (coll[c.i] || 0) : 0), 0); }

/** Exemplaires d'une carte (par nom) demandés par le deck. */
export function besoinDe(d, k, parId) {
  let n = 0;
  for (const s of ['main', 'runes', 'bf', 'side']) for (const [i, q] of Object.entries(d[s] || {})) if (parId[i] && cle(parId[i]) === k) n += q;
  if (d.champ && parId[d.champ] && cle(parId[d.champ]) === k) n++;
  return n;
}

/** Quantité d'une carte dans le deck (champion compris). */
export function qteDansDeck(d, id, parId) {
  const c = parId[id];
  if (!d || !c) return 0;
  return ((d[section(c)] || {})[id] || 0) + (id === d.champ ? 1 : 0);
}

/** Champions proposables : tag de la légende, dans ses couleurs. */
export function championsPossibles(d, cartes, parId) {
  const tag = tagLegende(d, parId), ld = domainesLegende(d, parId);
  if (!tag) return [];
  return cartes.filter(c => c.t === 'unit' && (c.st || []).includes('champion') && !c.v && (c.g || []).includes(tag) && c.d.every(x => x === 'colorless' || ld.includes(x)));
}

export const legendes = cartes => cartes.filter(c => c.t === 'legend' && !c.v).sort((a, b) => ((a.g || [''])[0]).localeCompare((b.g || [''])[0]));

/** Contrôles de validité : [[ok, texte], …]. */
export function controles(d, parId) {
  const ld = domainesLegende(d, parId), tag = tagLegende(d, parId), out = [], c_ = NBSP + ':';
  const main = Object.entries(d.main || {}).filter(([i]) => parId[i]);
  const mn = nbPrincipal(d);
  out.push([!!d.leg, d.leg ? 'Légende choisie' : 'Légende à choisir']);
  out.push([!!d.champ, d.champ ? 'Champion choisi' : 'Champion à choisir, lié à la légende']);
  out.push([mn >= 40, `Deck principal${c_} ${mn} cartes sur 40 minimum`]);
  const parNom = {};
  for (const [i, q] of main) parNom[cle(parId[i])] = (parNom[cle(parId[i])] || 0) + q;
  if (d.champ && parId[d.champ]) parNom[cle(parId[d.champ])] = (parNom[cle(parId[d.champ])] || 0) + 1;
  const trop = Object.keys(parNom).filter(k => parNom[k] > 3);
  out.push([!trop.length, trop.length ? 'Plus de 3 exemplaires' + c_ + ' ' + trop.join(', ') : '3 exemplaires maximum par carte']);
  const hors = [...main.map(x => x[0]), ...Object.keys(d.runes || {}), d.champ].filter(i => i && parId[i] && ld.length && !parId[i].d.every(x => x === 'colorless' || ld.includes(x)));
  out.push([!hors.length, hors.length ? 'Hors des couleurs de la légende' + c_ + ' ' + [...new Set(hors.map(i => parId[i].n))].join(', ') : 'Cartes dans les couleurs de la légende']);
  const sig = main.filter(([i]) => (parId[i].st || []).includes('signature'));
  const sigN = sig.reduce((a, x) => a + x[1], 0), sigKo = sig.filter(([i]) => !(parId[i].g || []).includes(tag));
  out.push([sigN <= 3 && !sigKo.length, `Cartes Signature${c_} ${sigN} sur 3 maximum` + (sigKo.length ? ', mauvais champion' + c_ + ' ' + sigKo.map(x => parId[x[0]].n).join(', ') : '')]);
  const rN = somme(d.runes);
  out.push([rN === 12, `Runes${c_} ${rN} sur 12`]);
  const bf = Object.keys(d.bf || {}).filter(i => parId[i]), bfN = somme(d.bf);
  out.push([bfN === 3 && new Set(bf.map(i => parId[i].n)).size === 3, `Champs de bataille${c_} ${bfN} sur 3, tous différents`]);
  return out;
}

/** Courbe de coût du deck principal : { barres: [8 nombres], moyenne }. */
export function courbe(d, parId) {
  const b = Array(8).fill(0);
  let s = 0, n = 0;
  const ajout = (i, q) => { const c = parId[i]; if (!c || c.e == null) return; b[Math.min(7, c.e)] += q; s += c.e * q; n += q; };
  for (const [i, q] of Object.entries(d.main || {})) ajout(i, q);
  if (d.champ) ajout(d.champ, 1);
  return { barres: b, couts: COUTS, moyenne: n ? (s / n).toFixed(1).replace('.', ',') : '' };
}

/** Cartes à acheter (runes non comprises) : { lignes: [{ id, manque, prix }], total, cout }. */
export function manquantes(d, cartes, parId, coll) {
  const vues = new Set(), lignes = [];
  let total = 0, cout = 0;
  for (const i of [...(d.champ ? [d.champ] : []), ...Object.keys(d.main || {}), ...Object.keys(d.bf || {})]) {
    const c = parId[i];
    if (!c) continue;
    const k = cle(c);
    if (vues.has(k)) continue;
    vues.add(k);
    const m = Math.max(0, besoinDe(d, k, parId) - possedesParNom(k, cartes, coll));
    if (m) { total += m; const p = prix(c); if (p) cout += p * m; lignes.push({ id: i, manque: m, prix: p }); }
  }
  return { lignes, total, cout: Math.round(cout * 100) / 100 };
}

/** Liste texte du deck, à copier. */
export function texteExport(d, parId) {
  const L = [], ligne = (q, i) => `${q} ${cle(parId[i])} (${parId[i].c})`;
  L.push(d.name || 'Deck');
  if (parId[d.leg]) L.push('Legend: ' + ligne(1, d.leg));
  if (parId[d.champ]) L.push('Champion: ' + ligne(1, d.champ));
  for (const [s, l] of [['main', 'Main deck'], ['runes', 'Runes'], ['bf', 'Battlefields'], ['side', 'Sideboard']]) {
    const e = Object.entries(d[s] || {}).filter(([i]) => parId[i]);
    if (e.length) { L.push('', l + ':'); e.forEach(([i, q]) => L.push(ligne(q, i))); }
  }
  return L.join('\n');
}

export const libelleLegende = c => `${(c.g || ['?'])[0]}, ${c.n} (${c.d.map(x => LIBELLES.D[x] || x).join(' et ')})`;
export const libelleChampion = c => `${nomAffiche(c)}, coût ${c.e} (${c.c})`;
