// Contrôle le produit Cardmarket (c.cm) de chaque carte : lien et prix en dépendent.
//   npm run liens                  signale les cartes reliées à une autre extension (promo, réédition…)
//   npm run liens -- --corriger    les relie au bon produit ; lancer ensuite npm run prix
// Source : le catalogue public de Cardmarket pour Riftbound (jeu n° 22). Il ne donne pas les numéros de carte,
// mais dans une extension les versions d'une carte y sont créées dans l'ordre : normale, alternative, surnuméraire, étoile.
import { readFileSync, writeFileSync } from 'node:fs';

const SOURCE = 'https://downloads.s3.cardmarket.com/productCatalog/productList/products_singles_22.json';
const CARTES = 'public/cards.json';
// Numéro Cardmarket de chaque extension, hors promos. Nouvelle extension → l'ajouter ici.
const EXTENSIONS = { OGN: 6286, OGS: 6289, SFD: 6399, UNL: 6491, VEN: 6587, RAD: 6659 };

const r = await fetch(SOURCE);
if (!r.ok) { console.error('Cardmarket répond ' + r.status); process.exit(1); }
const { products } = await r.json();
const parId = new Map(products.map(p => [p.idProduct, p]));
const cartes = JSON.parse(readFileSync(CARTES, 'utf8'));
const nomComplet = c => c.n + '|' + (c.s || '');
const lettres = s => s.toLowerCase().replace(/[^a-z0-9]/g, '');
const extension = c => parId.get(c.cm)?.idExpansion;

/** Ordre des versions d'une même carte : numéro, puis lettre, runes et jetons ensuite, étoiles à la fin. */
function rang(c) {
  const [, prefixe, n, lettre] = c.i.split('-')[1].match(/^([a-z]*)(\d+)([a-z]?)/);
  return (c.i.includes('-star-') ? 1e6 : 0) + (prefixe ? 5e5 : 0) + n * 10 + (lettre ? 1 : 0);
}

const groupes = {}, familles = {};
for (const c of cartes) {
  (groupes[c.set + '|' + nomComplet(c)] ??= []).push(c);
  if (parId.has(c.cm)) (familles[nomComplet(c)] ??= new Set()).add(parId.get(c.cm).idMetacard);
}
const aCorriger = [], introuvables = [];
for (const l of Object.values(groupes)) {
  if (l.every(c => extension(c) === EXTENSIONS[c.set])) continue;
  l.sort((a, b) => rang(a) - rang(b));
  const { set, n } = l[0], famille = familles[nomComplet(l[0])];
  const produits = products.filter(p => p.idExpansion === EXTENSIONS[set] && (famille ? famille.has(p.idMetacard) : lettres(p.name).includes(lettres(n))))
    .sort((a, b) => a.idProduct - b.idProduct);
  l.forEach((c, i) => {
    if (extension(c) === EXTENSIONS[set]) return;
    if (produits.length < l.length) introuvables.push(c); else aCorriger.push([c, produits[i].idProduct]);
  });
}
for (const [c, cm] of aCorriger) console.log(`${c.c} ${c.n}${c.s ? ', ' + c.s : ''} : ${c.cm} → ${cm}`);
for (const c of introuvables) console.log(`${c.c} ${c.n} : aucun produit dans son extension`);
console.log(`${aCorriger.length} à relier, ${introuvables.length} sans produit.`);
if (process.argv.includes('--corriger')) {
  for (const [c, cm] of aCorriger) { c.cm = cm; delete c.cp; delete c.px; }
  for (const c of introuvables) { delete c.cm; delete c.cp; delete c.px; } // la fiche ouvre alors la recherche Cardmarket
  writeFileSync(CARTES, JSON.stringify(cartes));
}
