// Reconnaissance d'une carte par l'image. Chaque visuel est réduit à une empreinte (mini-image de 16 × 22 points) ;
// une image de la caméra est comparée à toutes les empreintes. Tout se passe dans l'appareil, rien n'est envoyé.
// Utilisé par le scanner et par tools/maj-empreintes.mjs, qui fabrique public/empreintes.bin.

export const L = 16, H = 22, TAILLE = L * H * 3;
export const RATIO = 447 / 320; // hauteur / largeur d'une carte
const l = L / 2, h = H / 2, PETITE = l * h * 3;

const tampon = new Float32Array(TAILLE);

/**
 * Prépare une mini-image pour la comparaison : on garde les contrastes locaux (couleur moins moyenne des voisins),
 * on rabote les plus forts (reflets), et la zone de texte compte peu (elle change avec la langue de la carte).
 */
function normer(v, n) {
  const lg = n === TAILLE ? L : l, ht = n / 3 / lg, r = lg === L ? 2 : 1;
  for (let y = 0; y < ht; y++) for (let x = 0; x < lg; x++) for (let c = 0; c < 3; c++) {
    let t = 0, k = 0;
    for (let q = Math.max(0, x - r); q <= Math.min(lg - 1, x + r); q++, k++) t += v[(y * lg + q) * 3 + c];
    tampon[(y * lg + x) * 3 + c] = t / k;
  }
  let force = 0;
  for (let y = 0; y < ht; y++) for (let x = 0; x < lg; x++) for (let c = 0; c < 3; c++) {
    let t = 0, k = 0;
    for (let q = Math.max(0, y - r); q <= Math.min(ht - 1, y + r); q++, k++) t += tampon[(q * lg + x) * 3 + c];
    const i = (y * lg + x) * 3 + c;
    v[i] -= t / k;
    force += v[i] * v[i];
  }
  const max = Math.sqrt(force / n) * 1.2;
  let s = 0;
  for (let i = 0; i < n; i++) {
    const h01 = (Math.floor(i / 3 / lg) + .5) / ht, poids = h01 > .62 && h01 < .95 ? .1 : 1;
    v[i] = Math.max(-max, Math.min(max, v[i])) * poids;
    s += v[i] * v[i];
  }
  s = Math.sqrt(s) || 1;
  for (let i = 0; i < n; i++) v[i] /= s;
}

/** Mini-image deux fois plus petite, pour le premier tri. */
function reduire(brut, de, sortie, vers) {
  for (let y = 0; y < h; y++) for (let x = 0; x < l; x++) for (let c = 0; c < 3; c++) {
    const a = de + ((y * 2 * L) + x * 2) * 3 + c, b = a + L * 3;
    sortie[vers + (y * l + x) * 3 + c] = (brut[a] + brut[a + 3] + brut[b] + brut[b + 3]) / 4;
  }
}

/** Prépare la base à partir du fichier : longueur de l'en-tête, en-tête JSON { ids }, puis TAILLE octets par empreinte. */
export function lireBase(tampon) {
  const n = new DataView(tampon).getUint32(0, true);
  const { ids } = JSON.parse(new TextDecoder().decode(new Uint8Array(tampon, 4, n)));
  const octets = new Uint8Array(tampon, 4 + n);
  const fines = new Float32Array(ids.length * TAILLE), petites = new Float32Array(ids.length * PETITE);
  for (let k = 0; k < ids.length; k++) {
    const f = fines.subarray(k * TAILLE, (k + 1) * TAILLE);
    f.set(octets.subarray(k * TAILLE, (k + 1) * TAILLE));
    reduire(f, 0, petites, k * PETITE);
    normer(f, TAILLE);
    normer(petites.subarray(k * PETITE, (k + 1) * PETITE), PETITE);
  }
  return { ids, fines, petites };
}

/** Lit dans l'image le rectangle { x, y (centre), g (largeur), t (hauteur), a (angle) } et en fait une mini-image. */
function prelever(img, p, sortie) {
  const { data, width, height } = img, co = Math.cos(p.a), si = Math.sin(p.a);
  for (let y = 0, o = 0; y < H; y++) for (let x = 0; x < L; x++, o += 3) {
    let r = 0, v = 0, b = 0;
    for (let k = 0; k < 4; k++) {
      const dx = ((x + .25 + (k & 1) * .5) / L - .5) * p.g, dy = ((y + .25 + (k >> 1) * .5) / H - .5) * p.t;
      const px = Math.max(0, Math.min(width - 1, (p.x + dx * co - dy * si) | 0)), py = Math.max(0, Math.min(height - 1, (p.y + dx * si + dy * co) | 0));
      const i = (py * width + px) * 4;
      r += data[i]; v += data[i + 1]; b += data[i + 2];
    }
    sortie[o] = r / 4; sortie[o + 1] = v / 4; sortie[o + 2] = b / 4;
  }
}

function ressemblance(v, base, k, n) {
  let s = 0;
  for (let i = 0, j = k * n; i < n; i++, j++) s += v[i] * base[j];
  return s;
}

const fin = new Float32Array(TAILLE), petit = new Float32Array(PETITE);
const ECHELLES = [.9, 1, 1.1], DECALAGES = [-.06, 0, .06], CANDIDATS = 40;

/**
 * Cherche la carte dans img (ImageData) ; cadre : { x, y, g } centre et largeur du cadre affiché, en pixels de img.
 * Renvoie les cartes les plus ressemblantes, de la meilleure à la moins bonne : [{ id, score }].
 */
export function chercher(img, cadre, base) {
  const n = base.ids.length, top = new Map(); // empreinte -> meilleur rectangle trouvé
  // 1. tri grossier : toutes les cartes, sur quelques positions et tailles autour du cadre
  for (const e of ECHELLES) for (const dx of DECALAGES) for (const dy of DECALAGES) {
    const g = cadre.g * e, p = { x: cadre.x + dx * cadre.g, y: cadre.y + dy * cadre.g * RATIO, g, t: g * RATIO, a: 0 };
    prelever(img, p, fin);
    reduire(fin, 0, petit, 0);
    normer(petit, PETITE);
    for (let k = 0; k < n; k++) {
      const s = ressemblance(petit, base.petites, k, PETITE), vu = top.get(k);
      if (!vu || s > vu.s) top.set(k, { k, s, p });
    }
  }
  const choix = [...top.values()].sort((a, b) => b.s - a.s).slice(0, CANDIDATS);
  // 2. pour chaque candidate, on ajuste le rectangle au mieux, puis on compare finement
  const noter = (p, k) => { prelever(img, p, fin); normer(fin, TAILLE); return ressemblance(fin, base.fines, k, TAILLE); };
  for (const c of choix) {
    c.s = noter(c.p, c.k);
    for (let pas = .04; pas > .008; pas /= 2) {
      const d = pas * cadre.g;
      for (const [q, v] of [['x', d], ['y', d], ['g', d * 1.5], ['t', d * 1.5], ['a', pas]]) for (const sens of [1, -1]) {
        const p = { ...c.p, [q]: c.p[q] + sens * v }, s = noter(p, c.k);
        if (s > c.s) { c.s = s; c.p = p; break; }
      }
    }
  }
  const res = new Map();
  for (const c of choix.sort((a, b) => b.s - a.s)) if (!res.has(base.ids[c.k])) res.set(base.ids[c.k], c.s);
  return [...res].map(([id, score]) => ({ id, score }));
}

/** Versions presque identiques à une carte (réédition, signature…) : impossibles à départager à l'image. */
export function jumelles(id, base, seuil = .96) {
  const k = base.ids.indexOf(id), v = base.fines.subarray(k * TAILLE, (k + 1) * TAILLE);
  const l = new Set([id]);
  for (let j = 0; j < base.ids.length; j++) if (ressemblance(v, base.fines, j, TAILLE) > seuil) l.add(base.ids[j]);
  return [...l];
}
