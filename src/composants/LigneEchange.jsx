import { useStore } from '../donnees/store.js';
import { estAMoi, nonLu, aValider, faitParMoi, faitParLui } from '../donnees/notifications.js';
import { somme } from '../donnees/decks.js';
import { NBSP } from '../donnees/cartes.js';
import { ouvrirEchange } from '../donnees/echanges.js';
import { Avatar } from './Avatar.jsx';

/** « il y a 5 min », « il y a 2 h », sinon la date. */
export function depuis(ms) {
  const m = Math.round((Date.now() - ms) / 60000);
  return m < 1 ? 'à l’instant' : m < 60 ? `il y a ${m}${NBSP}min` : m < 1440 ? `il y a ${Math.round(m / 60)}${NBSP}h` : new Date(ms).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' });
}

/** Phrase qui résume l'état d'une proposition, de mon point de vue. */
function phrase(t, uid) {
  const moi = estAMoi(t, uid), autre = moi ? t.toName : t.fromName;
  if (t.status === 'accepted') {
    const jours = Math.floor((Date.now() - (t.upd || t.at)) / 864e5);
    if (aValider(t, uid) && jours >= 3) return `Rappel : l’échange avec ${autre} est accepté depuis ${jours} jours, pense à le valider`;
    if (faitParMoi(t, uid) && faitParLui(t, uid)) return `Échange terminé avec ${autre}`;
    if (faitParMoi(t, uid)) return `Échange validé, en attente de ${autre}`;
    return `Échange accepté avec ${autre} : à valider une fois les cartes échangées`;
  }
  return (moi ? {
    pending: t.counter ? `Tu as fait une contre-proposition à ${autre}` : `Tu as proposé un échange à ${autre}`,
    declined: `${autre} a refusé ton échange`, cancelled: 'Proposition annulée', countered: `${autre} t’a fait une contre-proposition`,
  } : {
    pending: t.counter ? `${autre} te fait une contre-proposition` : `${autre} te propose un échange`,
    declined: `Tu as refusé l’échange de ${autre}`, cancelled: `${autre} a annulé sa proposition`, countered: `Tu as fait une contre-proposition à ${autre}`,
  })[t.status];
}

/** Ligne d'une proposition (cloche, rubrique « En cours ») ; la toucher ouvre la proposition. */
export function LigneEchange({ t }) {
  const uid = useStore(s => s.user?.uid), potes = useStore(s => s.potes);
  const moi = estAMoi(t, uid), autre = moi ? t.toName : t.fromName;
  const aVoir = nonLu(t, uid) || aValider(t, uid);
  return (
    <button className={'tl' + (aVoir ? '' : ' lu')} onClick={() => ouvrirEchange(t.id)}>
      <Avatar nom={autre} icone={(potes[moi ? t.to : t.from] || {}).icon} />
      <span>{phrase(t, uid)}<small>Tu reçois {somme(moi ? t.take : t.give)} · tu donnes {somme(moi ? t.give : t.take)} · {depuis(t.upd || t.at)}</small></span>
      {aVoir && <i aria-label="à voir" />}
    </button>
  );
}
