// Relevé des prix Cardmarket : met à jour les prix de public/cards.json et la date affichée (DATE_PRIX).
// Source : la grille de prix publique de Cardmarket pour Riftbound (jeu n° 22), refaite chaque nuit.
// Lancé chaque semaine par .github/workflows/deploy.yml ; à la main : npm run prix
// Ne touche qu'aux prix. S'arrête sans rien écrire si la source ne répond pas ou semble anormale.
import { readFileSync, writeFileSync } from 'node:fs';

const SOURCE = 'https://downloads.s3.cardmarket.com/productCatalog/priceGuide/price_guide_22.json';
const CARTES = 'public/cards.json';
const CODE_DATE = 'src/donnees/cartes.js';
const TAUX_MINIMUM = 0.95; // part des cartes liées à Cardmarket qui doivent être trouvées

function arreter(message) {
  console.error('Relevé des prix annulé : ' + message);
  process.exit(1);
}

/** Prix gardés par l'appli, dans cet ordre ; un prix absent ou à 0 est omis.
 *  Sans tendance (peu de ventes), la tendance prend le prix le plus bas, comme dans le relevé d'origine. */
function prixDe(p) {
  const px = {};
  const tendance = p.trend > 0 ? p.trend : p.low;
  if (tendance > 0) px.trend = tendance;
  if (p.low > 0) px.low = p.low;
  if (p.avg30 > 0) px.avg30 = p.avg30;
  if (p['trend-foil'] > 0) px.trendFoil = p['trend-foil'];
  return Object.keys(px).length ? px : null;
}

let grille;
try {
  const r = await fetch(SOURCE);
  if (!r.ok) arreter(`Cardmarket répond ${r.status}.`);
  grille = await r.json();
} catch (e) {
  arreter('Cardmarket ne répond pas (' + e.message + ').');
}
if (!Array.isArray(grille.priceGuides) || !grille.createdAt) arreter('format de fichier inattendu.');

const parProduit = new Map(grille.priceGuides.map(p => [p.idProduct, p]));
const cartes = JSON.parse(readFileSync(CARTES, 'utf8'));
const liees = cartes.filter(c => c.cm);
const trouvees = liees.filter(c => parProduit.has(c.cm));
if (trouvees.length < liees.length * TAUX_MINIMUM) {
  arreter(`seulement ${trouvees.length} cartes sur ${liees.length} trouvées chez Cardmarket.`);
}

let changees = 0;
for (const c of trouvees) {
  const avant = JSON.stringify(c.px ?? null);
  const px = prixDe(parProduit.get(c.cm));
  if (px) c.px = px; else delete c.px;
  if (JSON.stringify(c.px ?? null) !== avant) changees++;
}

// Date du relevé, au format affiché par l'appli (JJ/MM/AAAA), prise dans le fichier de Cardmarket.
const [a, m, j] = grille.createdAt.slice(0, 10).split('-');
const date = `${j}/${m}/${a}`;
const code = readFileSync(CODE_DATE, 'utf8');
const ligne = /export const DATE_PRIX = '[^']*';/;
if (!ligne.test(code)) arreter(`DATE_PRIX introuvable dans ${CODE_DATE}.`);

writeFileSync(CARTES, JSON.stringify(cartes));
writeFileSync(CODE_DATE, code.replace(ligne, `export const DATE_PRIX = '${date}';`));
console.log(`Prix du ${date} : ${trouvees.length}/${liees.length} cartes trouvées, ${changees} prix changés.`);
