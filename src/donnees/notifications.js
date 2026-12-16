// Cloche : nouvelle version, échanges à voir, potes arrivés et nouvelles cartes. Règles de l'ancienne page.
import { APP_VERSION } from './config.js';
import { lireJson, ecrireJson, lireTexte, ecrireTexte } from './local.js';
import { lire, ecrire } from './store.js';
import { modifierMoi } from './firebase.js';

/** Notes de patch (public/notes.json). */
export function chargerNotes() {
  fetch('/notes.json?v=' + APP_VERSION).then(r => r.json()).then(notes => ecrire({ notes })).catch(() => {});
}

/** Dernière version Data Dragon (portraits des champions), mémorisée sur l'appareil. */
export function chargerVersionDD() {
  ecrire({ versionDD: lireTexte('rb-ddv') });
  fetch('https://ddragon.leagueoflegends.com/api/versions.json').then(r => r.json()).then(v => {
    if (v && v[0] && v[0] !== lire().versionDD) { ecrireTexte('rb-ddv', v[0]); ecrire({ versionDD: v[0] }); }
  }).catch(() => {});
}

/* ---------- échanges ---------- */
export const estAMoi = (t, uid) => t.from === uid;
export const nonLu = (t, uid) => t.status !== 'cancelled' && t.status !== 'countered' && !(estAMoi(t, uid) ? t.seenFrom : t.seenTo);
export const faitParMoi = (t, uid) => estAMoi(t, uid) ? t.appliedFrom : t.appliedTo;
export const faitParLui = (t, uid) => estAMoi(t, uid) ? t.appliedTo : t.appliedFrom;
export const aValider = (t, uid) => t.status === 'accepted' && !faitParMoi(t, uid);

/* ---------- nouvelle version ---------- */
export function nouvelleVersion(s) {
  return s.notes.length > 0 && lireTexte('rb-seenv') !== APP_VERSION && s.me.seenV !== APP_VERSION;
}
export function marquerVersionVue() {
  ecrireTexte('rb-seenv', APP_VERSION);
  const { user, me } = lire();
  if (user && me.seenV !== APP_VERSION) modifierMoi({ seenV: APP_VERSION });
  ecrire({});
}

/* ---------- actualités (mémorisées sur l'appareil) ---------- */
/** Potes arrivés et nouvelles cartes depuis la dernière visite : [{ k: 'pal', id } | { k: 'cards', n, sets }]. */
export function actualites(s) {
  const out = [];
  if (s.user && s.membre && s.potesPrets) {
    const cle = 'rb-pals:' + s.user.uid, connus = lireJson(cle, null);
    if (connus === null) ecrireJson(cle, Object.keys(s.potes));
    else Object.keys(s.potes).filter(id => !connus.includes(id)).forEach(id => out.push({ k: 'pal', id }));
  }
  if (s.cartes.length) {
    const connu = lireJson('rb-cards', null), sets = [...new Set(s.cartes.map(c => c.set))];
    if (connu === null) ecrireJson('rb-cards', { n: s.cartes.length, s: sets });
    else if (s.cartes.length > connu.n) out.push({ k: 'cards', n: s.cartes.length - connu.n, sets: sets.filter(x => !connu.s.includes(x)) });
  }
  return out;
}
export function actualitesVues() {
  const s = lire();
  if (s.user && s.membre && s.potesPrets) ecrireJson('rb-pals:' + s.user.uid, Object.keys(s.potes));
  if (s.cartes.length) ecrireJson('rb-cards', { n: s.cartes.length, s: [...new Set(s.cartes.map(c => c.set))] });
  ecrire({});
}

/** Nombre affiché sur la cloche. */
export function nombreNotifications(s) {
  const uid = s.user?.uid;
  const echanges = s.user && s.membre ? Object.values(s.echanges).filter(t => nonLu(t, uid) || aValider(t, uid)).length : 0;
  return (nouvelleVersion(s) ? 1 : 0) + echanges + actualites(s).length;
}
