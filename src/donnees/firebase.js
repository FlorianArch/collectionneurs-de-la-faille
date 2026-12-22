// Connexion Google, sauvegarde Firestore, potes et échanges.
// Mêmes chemins et mêmes champs que l'ancienne page, plus f et wish : firestore.rules ne change pas.
//   players/{uid}                 { name, shared, since, icon, seenV }
//   players/{uid}/coll/{carte}    { q, f }   f = foils parmi les q (absent = 0, ajouté en 0.2.0)
//   players/{uid}/wish/{carte}    { q, at }  liste de souhaits ; q = exemplaires possédés au moment du souhait
//   players/{uid}/decks/{id}      deck
//   players/{uid}/names/{carte}   { n, s }  noms français validés (lus aussi chez les potes)
//   members/{uid}                 { code, at }
//   trades/{id}                   proposition d'échange (from, to, status…)
import { FIREBASE_CONFIG } from './config.js';
import { lireSauvegarde } from './local.js';
import { useStore, lire, ecrire, brancherDepot, enAttente, ecritureEnCours, ecrireFirebase } from './store.js';

let fb = null;            // { auth, db, A (module auth), S (module firestore) }
let abonnements = [];     // désabonnements du joueur connecté
let abonnementsPotes = {}; // uid du pote -> désabonnements

const chargerLocal = statut => { const l = lireSauvegarde(); ecrire({ ...l, pret: true, statut }); };

function toutArreter() {
  abonnements.forEach(u => u());
  abonnements = [];
  Object.values(abonnementsPotes).forEach(a => a.forEach(u => u()));
  abonnementsPotes = {};
  ecrire({ potes: {}, potesPrets: false, echanges: {} });
}

/** Démarre Firebase après le chargement des cartes. Sans Firebase, tout reste sur l'appareil. */
export async function connecter() {
  try {
    const [app, A, S] = await Promise.all([import('firebase/app'), import('firebase/auth'), import('firebase/firestore')]);
    const a = app.initializeApp(FIREBASE_CONFIG);
    fb = { auth: A.getAuth(a), db: S.getFirestore(a), A, S };
    ecrire({ firebaseDispo: true });
    A.getRedirectResult(fb.auth).catch(() => {});
    A.onAuthStateChanged(fb.auth, u => {
      toutArreter();
      brancherDepot(null);
      ecrire({ user: u, membre: false, me: {} });
      if (!u) { chargerLocal('out'); return; }
      rattacher(u);
    });
  } catch (e) {
    console.error(e);
    chargerLocal('local');
  }
}

async function rattacher(u) {
  const { S, db } = fb, uid = u.uid;
  ecrire({ pret: false, statut: 'conn' });
  const sous = n => S.collection(db, 'players', uid, n);
  brancherDepot({ set: (n, id, v) => S.setDoc(S.doc(sous(n), id), v), del: (n, id) => S.deleteDoc(S.doc(sous(n), id)) });
  const fiche = S.doc(db, 'players', uid);
  let membre = false;
  try {
    const p = await S.getDoc(fiche);
    if (!p.exists()) await S.setDoc(fiche, { name: (u.displayName || '').split(' ')[0] || 'Joueur', shared: false, since: Date.now() });
    membre = (await S.getDoc(S.doc(db, 'members', uid))).exists();
  } catch (e) { console.error(e); }
  ecrire({ membre });

  // Prêt quand les 5 premiers instantanés sont arrivés (fiche, collection, noms, decks, souhaits).
  const recus = new Set();
  const premier = k => {
    if (recus.has(k)) return;
    recus.add(k);
    if (recus.size === 5) { ecrire({ pret: true, statut: 'sync' }); proposerImport(); }
  };
  const coupure = e => { console.error(e); ecrire({ statut: 'cut' }); };

  abonnements.push(S.onSnapshot(fiche, snap => { ecrire({ me: snap.data() || {} }); premier('p'); }, coupure));

  abonnements.push(S.onSnapshot(sous('coll'), snap => {
    const { coll: ancien, foils: ancienF } = lire(), coll = {}, foils = {};
    snap.docs.forEach(x => { const { q, f } = x.data(); if (q > 0) { coll[x.id] = q; if (f > 0) foils[x.id] = Math.min(f, q); } });
    // une quantité pas encore enregistrée garde sa valeur locale
    enAttente.forEach(id => {
      if (ancien[id]) coll[id] = ancien[id]; else delete coll[id];
      if (ancienF[id]) foils[id] = ancienF[id]; else delete foils[id];
    });
    ecrire({ coll, foils });
    premier('c');
  }, coupure));

  abonnements.push(S.onSnapshot(sous('wish'), snap => {
    const ancien = lire().souhaits, souhaits = {};
    snap.docs.forEach(x => { souhaits[x.id] = x.data().q || 0; });
    // un souhait en cours d'enregistrement garde sa valeur locale
    new Set([...Object.keys(ancien), ...Object.keys(souhaits)]).forEach(id => {
      if (ecritureEnCours('w' + id)) { if (id in ancien) souhaits[id] = ancien[id]; else delete souhaits[id]; }
    });
    ecrire({ souhaits });
    premier('w');
  }, coupure));

  abonnements.push(S.onSnapshot(sous('names'), snap => {
    const names = {};
    snap.docs.forEach(x => { names[x.id] = { ...x.data() }; });
    ecrire({ names });
    premier('n');
  }, coupure));

  abonnements.push(S.onSnapshot(sous('decks'), snap => {
    const ancien = lire().decks, decks = {};
    snap.docs.forEach(x => { decks[x.id] = { ...x.data() }; });
    // un deck en cours d'enregistrement garde sa version locale
    Object.keys(ancien).forEach(id => { if (ecritureEnCours('d' + id)) decks[id] = ancien[id]; });
    ecrire({ decks });
    premier('d');
  }, coupure));

  if (membre) { suivrePotes(); suivreEchanges(); }
}

function suivrePotes() {
  const { S, db } = fb, moi = lire().user.uid;
  abonnements.push(S.onSnapshot(S.query(S.collection(db, 'players'), S.where('shared', '==', true)), snap => {
    const potes = { ...lire().potes }, vus = new Set();
    snap.docs.forEach(d => {
      const id = d.id;
      if (id === moi) return;
      vus.add(id);
      potes[id] = { coll: {}, foils: {}, decks: {}, names: {}, ...potes[id], name: d.data().name || '?', icon: d.data().icon || '' };
      if (!abonnementsPotes[id]) {
        const base = n => S.collection(db, 'players', id, n);
        const maj = (champ, valeur) => {
          const p = lire().potes;
          if (p[id]) ecrire({ potes: { ...p, [id]: { ...p[id], [champ]: valeur } } });
        };
        abonnementsPotes[id] = [
          S.onSnapshot(base('coll'), s => {
            const c = {}, f = {};
            s.docs.forEach(x => { const v = x.data(); if (v.q > 0) { c[x.id] = v.q; if (v.f > 0) f[x.id] = Math.min(v.f, v.q); } });
            maj('coll', c);
            maj('foils', f);
          }, () => {}),
          S.onSnapshot(base('decks'), s => { const c = {}; s.docs.forEach(x => { c[x.id] = x.data(); }); maj('decks', c); }, () => {}),
          S.onSnapshot(base('names'), s => { const c = {}; s.docs.forEach(x => { c[x.id] = x.data(); }); maj('names', c); }, () => {}),
        ];
      }
    });
    Object.keys(potes).forEach(id => {
      if (!vus.has(id)) { (abonnementsPotes[id] || []).forEach(u => u()); delete abonnementsPotes[id]; delete potes[id]; }
    });
    ecrire({ potes, potesPrets: true });
  }, e => console.error(e)));
}

function suivreEchanges() {
  const { S, db } = fb, uid = lire().user.uid, col = S.collection(db, 'trades');
  const recu = snap => {
    const echanges = { ...lire().echanges };
    snap.docChanges().forEach(ch => {
      if (ch.type === 'removed') delete echanges[ch.doc.id];
      else echanges[ch.doc.id] = { ...ch.doc.data(), id: ch.doc.id };
    });
    ecrire({ echanges });
  };
  abonnements.push(S.onSnapshot(S.query(col, S.where('to', '==', uid)), recu, e => console.error(e)));
  abonnements.push(S.onSnapshot(S.query(col, S.where('from', '==', uid)), recu, e => console.error(e)));
}

/* ---------- actions du compte ---------- */

export async function seConnecter() {
  if (!fb) return;
  const { A } = fb, p = new A.GoogleAuthProvider();
  try { await A.signInWithPopup(fb.auth, p); }
  catch (e) {
    if (e && (e.code === 'auth/popup-blocked' || e.code === 'auth/operation-not-supported-in-this-environment')) A.signInWithRedirect(fb.auth, p);
    else if (e && e.code !== 'auth/popup-closed-by-user' && e.code !== 'auth/cancelled-popup-request') throw e;
  }
}

export function seDeconnecter() { if (fb) fb.A.signOut(fb.auth); }

/** Rejoint le groupe avec son code d'invitation ; renvoie false si le code est refusé. */
export async function rejoindreGroupe(code) {
  const { S, db } = fb, uid = lire().user.uid;
  try {
    await S.setDoc(S.doc(db, 'members', uid), { code: code.trim(), at: Date.now() });
    ecrire({ membre: true });
    suivrePotes();
    suivreEchanges();
    return true;
  } catch { return false; }
}

/** Modifie la fiche du joueur (pseudo, icône, partage, version vue). */
export function modifierMoi(v) {
  const { user, me } = lire();
  if (!user) return;
  ecrire({ me: { ...me, ...v } });
  ecrireFirebase('me', () => fb.S.setDoc(fb.S.doc(fb.db, 'players', user.uid), v, { merge: true }));
}

/** À la première connexion, propose d'envoyer ce qui a été saisi hors connexion. */
function proposerImport() {
  const l = lireSauvegarde(), { coll, decks } = lire();
  const n = Object.keys(l.coll).length + Object.keys(l.decks).length + Object.keys(l.souhaits).length;
  ecrire({ importN: (Object.keys(coll).length || Object.keys(decks).length) ? 0 : n });
}

/** Envoie la sauvegarde locale dans le compte ; renvoie le nombre d'éléments importés. */
export async function importerLocal() {
  const l = lireSauvegarde(), { S, db } = fb, uid = lire().user.uid, { parId } = lire();
  const ops = [];
  Object.entries(l.coll).forEach(([id, q]) => {
    const f = Math.min(l.foils[id] || 0, q);
    if (parId[id] && q > 0) ops.push(['coll', id, f ? { q, f } : { q }]);
  });
  Object.entries(l.souhaits).forEach(([id, q]) => parId[id] && ops.push(['wish', id, { q, at: Date.now() }]));
  Object.entries(l.decks).forEach(([id, d]) => { const o = { ...d }; delete o._id; ops.push(['decks', id, o]); });
  Object.entries(l.names).forEach(([id, v]) => ops.push(['names', id, v]));
  for (let i = 0; i < ops.length; i += 400) {
    const lot = S.writeBatch(db);
    ops.slice(i, i + 400).forEach(([n, id, v]) => lot.set(S.doc(db, 'players', uid, n, id), v));
    await lot.commit();
  }
  ecrire({ importN: 0 });
  return ops.length;
}

/** Accès bas niveau pour les écrans Échanges (propositions), branchés en phase 2. */
export const firebase = () => fb;
export { useStore };
