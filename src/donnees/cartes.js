// Base des cartes (public/cards.json) et outils qui en dépendent, repris de l'ancienne page.
// L'interface est en français ; seuls les noms et les effets des cartes existent dans les deux langues (noms.js).

export const LIBELLES = {
  D: { fury: 'Fureur', calm: 'Calme', mind: 'Esprit', body: 'Corps', chaos: 'Chaos', order: 'Ordre', colorless: 'Sans couleur' },
  T: { unit: 'Unité', spell: 'Sort', gear: 'Équipement', legend: 'Légende', battlefield: 'Champ de bataille', rune: 'Rune', token: 'Jeton', other: 'Autre' },
  S: { OGN: 'Origins', OGS: 'Proving Grounds', SFD: 'Armes spirituelles', UNL: 'Déchaînement', VEN: 'Vendetta', RAD: 'Radiance' },
  R: { common: 'Commune', uncommon: 'Peu commune', rare: 'Rare', epic: 'Épique', showcase: 'Showcase' },
  sup: { champion: 'Champion', signature: 'Signature', token: 'Jeton' },
};
export const DOMAINES = ['fury', 'calm', 'mind', 'body', 'chaos', 'order'];
export const COUTS = ['0', '1', '2', '3', '4', '5', '6', '7+'];
export const DATE_PRIX = '22/12/2026';
export const NBSP = ' ';

/** Couleur CSS d'un domaine (jetons de theme.css). */
export const couleurDomaine = d => `var(--d-${LIBELLES.D[d] ? d : 'colorless'})`;

/** Prix en euros, format français. */
export const euros = v => v == null ? '' : v.toLocaleString('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + NBSP + '€';

/** « aucune carte », « 1 carte », « 3 cartes ». */
export const compte = (n, singulier, pluriel) => n === 0 ? 'aucune ' + singulier : n + ' ' + (n > 1 ? pluriel : singulier);

/** Texte sans accents ni majuscules, apostrophes unifiées : pour chercher et comparer. */
export const sansAccents = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/œ/g, 'oe').replace(/[’']/g, "'").replace(/\s+/g, ' ').trim();

/** Nom anglais complet de la carte (nom + sous-titre), sert aussi de clé entre variantes. */
export const cle = c => c.n + (c.s ? ' – ' + c.s : '');
/** Clé courte d'un effet anglais, pour retrouver sa traduction : si Riot change le texte, la clé change et l'anglais s'affiche. */
export function cleTexte(x) {
  let h = 0x811c9dc5;
  for (let i = 0; i < x.length; i++) h = Math.imul(h ^ x.charCodeAt(i), 0x01000193) >>> 0;
  return h.toString(36) + x.length.toString(36);
}
/** Nom dans la langue choisie, seul puis avec le sous-titre. */
export const nomDe = c => c.nom || c.n;
export const nomAffiche = c => nomDe(c) + (c.s ? ', ' + (c.sous || c.s) : '');
export const prix = c => c.px ? (c.px.trend ?? c.px.avg30 ?? c.px.trendFoil ?? null) : null;
/** Prix d'un exemplaire foil : tendance foil, sinon le prix normal. */
export const prixFoil = c => c.px?.trendFoil ?? prix(c);

/** Lien Cardmarket de la carte ; enFrancais ajoute le filtre de langue.
 *  Les adresses en « -V2- » peuvent changer quand Cardmarket ajoute une version : on passe alors par le numéro de produit. */
export function lienCardmarket(c, enFrancais) {
  const base = 'https://www.cardmarket.com/fr/Riftbound/';
  const u = c.cp && !(c.cm && /-V\d+-/.test(c.cp)) ? base + c.cp.split('/').map(encodeURIComponent).join('/')
    : c.cm ? base + 'Products?idProduct=' + c.cm
      : base + 'Products/Search?searchString=' + encodeURIComponent(c.n);
  return enFrancais ? u + (u.includes('?') ? '&' : '?') + 'language=2' : u;
}

/** Fond CSS montrant la carte dans sa planche de 100 visuels (public/s/N.webp, grille 10 × 10). */
export const fondCarte = c => `url(/s/${c.sp[0]}.webp) ${(c.sp[1] % 10) * 100 / 9}% ${Math.floor(c.sp[1] / 10) * 100 / 9}%`;

/* Proving Grounds (OGS) : boîte de 4 decks. 24 cartes exclusives OGS + des cartes d'Origins réimprimées dans les decks
   (listes publiées des decks Annie, Lux, Garen et Master Yi). Le choix « Proving Grounds » montre tout le contenu de la boîte. */
export const PROVING_GROUNDS = new Set(['005', '007', '013', '042', '046', '048', '049', '052', '055', '084', '085', '087', '088', '089', '095', '103', '105', '126', '127', '129', '130', '131', '132', '134', '137', '142', '166', '169', '170', '171', '174', '176', '185', '191', '206', '210', '211', '214', '215', '219', '222', '279', '288', '294', '296'].map(n => `ogn-${n}-298`));

/* Étiquettes qui ne sont pas des champions (régions, peuples). */
export const PAS_CHAMPION = new Set(['Yordle', 'Dog', 'Shurima', 'Noxus', 'Demacia', 'Ionia', 'Piltover', 'Zaun', 'Bilgewater', 'Freljord', 'Targon', 'Ixtal', 'Void', 'Shadow Isles', 'Bandle City']);
/* Noms Data Dragon (Riot) qui diffèrent du nom du champion. */
const DATA_DRAGON = { 'Jarvan IV': 'JarvanIV', "K'Sante": 'KSante', "Kai'Sa": 'Kaisa', "Kha'Zix": 'Khazix', LeBlanc: 'Leblanc', 'Lee Sin': 'LeeSin', 'Master Yi': 'MasterYi', 'Miss Fortune': 'MissFortune', "Rek'Sai": 'RekSai', 'Renata Glasc': 'Renata', "Vel'Koz": 'Velkoz' };
export const cleChampion = ch => DATA_DRAGON[ch] || ch.replace(/[^A-Za-z]/g, '');
/** Tag de champion d'une légende (ex. Kennen pour « Yordle, Kennen »). */
export const championDe = legende => legende && legende.g ? (legende.g.find(g => !PAS_CHAMPION.has(g)) || null) : null;
export const portrait = (version, k) => `https://ddragon.leagueoflegends.com/cdn/${version}/img/champion/${k}.png`;
export const illustration = k => `https://ddragon.leagueoflegends.com/cdn/img/champion/splash/${k}_0.jpg`;

/* Champions sans légende, proposés aussi comme icône. */
const CHAMPIONS_EN_PLUS = ["Vel'Koz"];
/** Champions des légendes et ajouts, pour le choix de l'icône du compte : [[nom, clé Data Dragon], …] triés. */
export function champions(cartes) {
  const m = new Map(CHAMPIONS_EN_PLUS.map(ch => [ch, cleChampion(ch)]));
  cartes.filter(c => c.t === 'legend' && !c.v).forEach(c => {
    const ch = championDe(c);
    if (ch && !m.has(ch)) m.set(ch, cleChampion(ch));
  });
  return [...m.entries()].sort((a, b) => a[0].localeCompare(b[0]));
}

/** Texte de recherche de la carte : noms et effets dans les deux langues, étiquettes, numéro. */
export function preparerRecherche(c) {
  c._s = sansAccents([c.n, c.s, c.nf, c.sf, c.x, c.xf, ...(c.g || []), c.c].filter(Boolean).join(' '));
  return c;
}

/**
 * Charge public/cards.json en signalant la progression (en Ko), puis prépare chaque carte
 * comme l'ancienne page : unités sans type classées, index par identifiant, texte de recherche.
 */
export async function chargerCartes(progression) {
  const r = await fetch('/cards.json');
  if (!r.ok) throw new Error('cards.json ' + r.status);
  const lecteur = r.body.getReader();
  const morceaux = [];
  let n = 0;
  for (;;) {
    const { done, value } = await lecteur.read();
    if (done) break;
    morceaux.push(value);
    n += value.length;
    progression?.(Math.round(n / 1024));
  }
  const cartes = JSON.parse(new TextDecoder().decode(await new Blob(morceaux).arrayBuffer()));
  const parId = {};
  cartes.forEach(c => {
    if (c.t === 'other' && c.m != null) c.t = 'unit';
    parId[c.i] = c;
    preparerRecherche(c);
  });
  return { cartes, parId };
}
