// Propositions d'échange (Firestore : trades).
// give = cartes que l'auteur donne, take = cartes qu'il reçoit. Accepter ne touche pas aux collections :
// l'échange se fait en vrai, puis chacun le valide de son côté (appliedFrom / appliedTo), ce qui met à jour sa propre collection.
import { firebase } from './firebase.js';
import { lire, fixerQuantite } from './store.js';
import { ui, majUi, toast } from './ui.js';
import { estAMoi, nonLu } from './notifications.js';

const enCours = new Set(); // validations en cours, pour ne pas appliquer deux fois

async function maj(id, v) {
  const { S, db } = firebase();
  try { await S.updateDoc(S.doc(db, 'trades', id), { ...v, upd: Date.now() }); return true; }
  catch (e) { console.error(e); toast('Action impossible, réessaie'); return false; }
}

/** Ouvre une proposition et la marque comme lue. */
export function ouvrirEchange(id) {
  const t = lire().echanges[id], uid = lire().user?.uid;
  if (!t) return;
  majUi({ echange: t, notifs: false });
  if (nonLu(t, uid)) {
    const { S, db } = firebase();
    S.updateDoc(S.doc(db, 'trades', id), estAMoi(t, uid) ? { seenFrom: true } : { seenTo: true }).catch(e => console.error(e));
  }
}

export async function envoyer(t) {
  const { S, db } = firebase(), { user, me, echanges } = lire();
  const now = Date.now();
  try {
    await S.addDoc(S.collection(db, 'trades'), {
      from: user.uid, to: t.to, fromName: me.name || '?', toName: t.toName || '?', give: t.give, take: t.take,
      ...(t.counter ? { counter: t.counter } : {}),
      status: 'pending', at: now, upd: now, seenTo: false, seenFrom: true, appliedTo: false, appliedFrom: false,
    });
    const brouillons = { ...ui().brouillons, [t.to]: { get: {}, give: {} } };
    if (t.counter && echanges[t.counter]) await maj(t.counter, { status: 'countered', seenTo: true, seenFrom: false });
    majUi({ brouillons, echange: null, contre: ui().contre?.to === t.to ? null : ui().contre });
    toast((t.counter ? 'Contre-proposition envoyée à ' : 'Proposition envoyée à ') + t.toName);
    return true;
  } catch (e) { console.error(e); toast('Envoi impossible, réessaie'); return false; }
}

export async function accepter(t) {
  if (await maj(t.id, { status: 'accepted', seenTo: true, seenFrom: false })) toast('Échange accepté. Valide-le une fois les cartes échangées');
}
export async function refuser(t) {
  if (await maj(t.id, { status: 'declined', seenTo: true, seenFrom: false })) toast('Échange refusé');
}
export async function annuler(t) {
  if (await maj(t.id, { status: 'cancelled', seenTo: true, seenFrom: true })) toast('Proposition annulée');
}

/** Les cartes ont été échangées en vrai : met à jour sa propre collection. */
export async function valider(t) {
  if (enCours.has(t.id)) return;
  enCours.add(t.id);
  const moi = estAMoi(t, lire().user.uid);
  const ok = await maj(t.id, moi ? { appliedFrom: true, seenFrom: true, seenTo: false } : { appliedTo: true, seenTo: true, seenFrom: false });
  if (!ok) { enCours.delete(t.id); return; }
  const [ajout, retrait] = moi ? [t.take, t.give] : [t.give, t.take];
  const { parId } = lire();
  Object.entries(ajout || {}).forEach(([i, q]) => { if (parId[i]) fixerQuantite(i, (lire().coll[i] || 0) + q); });
  Object.entries(retrait || {}).forEach(([i, q]) => { if (parId[i]) fixerQuantite(i, (lire().coll[i] || 0) - q); });
  toast('Échange validé, ta collection est à jour');
}

/** Prépare une contre-proposition dans l'onglet Échanges. */
export function contreProposer(t) {
  majUi({
    brouillons: { ...ui().brouillons, [t.from]: { get: { ...t.give }, give: { ...t.take } } },
    contre: { id: t.id, to: t.from }, pote: t.from, pView: 'ech', xSide: 'get', echange: null,
  });
  location.hash = 'echanges';
  toast('Modifie l’échange puis envoie ta contre-proposition');
}
