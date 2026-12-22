import { useState } from 'react';
import { useStore } from '../donnees/store.js';
import { useUi, majUi } from '../donnees/ui.js';
import { estAMoi, faitParMoi, faitParLui, aValider } from '../donnees/notifications.js';
import { envoyer, accepter, refuser, annuler, valider, contreProposer } from '../donnees/echanges.js';
import { somme } from '../donnees/decks.js';
import { nomDe, nomAffiche, prix, euros, compte } from '../donnees/cartes.js';
import { Fenetre } from './Fenetre.jsx';
import { Visuel } from './Visuel.jsx';
import { Icone } from './Icone.jsx';
import { depuis } from './LigneEchange.jsx';

function Cote({ titre, cartes }) {
  const parId = useStore(s => s.parId);
  const ids = Object.keys(cartes || {}).filter(i => parId[i]);
  const n = somme(cartes), v = ids.reduce((a, i) => a + (prix(parId[i]) || 0) * cartes[i], 0);
  return (
    <div className="tside">
      <h3>{titre}<small>{n ? compte(n, 'carte', 'cartes') + (v ? ' · ' + euros(Math.round(v * 100) / 100) : '') : ''}</small></h3>
      {ids.length
        ? <div className="tgrid">{ids.map(i => (
          <Visuel key={i} carte={parId[i]} immediat label={`${nomAffiche(parId[i])} × ${cartes[i]}`} onClick={() => majUi({ fiche: i })}>
            <b className="tag">{cartes[i]}</b>
          </Visuel>))}</div>
        : <div className="vd">Rien.</div>}
    </div>
  );
}

/** Proposition d'échange : brouillon à envoyer, ou proposition reçue / envoyée (suivie en direct). */
export function FenetreEchange() {
  const affiche = useUi(s => s.echange);
  const direct = useStore(s => affiche?.id ? s.echanges[affiche.id] : null);
  const uid = useStore(s => s.user?.uid), coll = useStore(s => s.coll), parId = useStore(s => s.parId);
  const [occupe, setOccupe] = useState(false);
  if (!affiche) return null;
  const t = direct || affiche;
  const fermer = () => majUi({ echange: null });
  const moi = estAMoi(t, uid), autre = moi ? t.toName : t.fromName;
  const recoit = moi ? t.take : t.give, donne = moi ? t.give : t.take;
  const etat = {
    pending: moi ? ['', 'En attente de sa réponse'] : ['', 'Il attend ta réponse'],
    accepted: faitParMoi(t, uid) && faitParLui(t, uid) ? ['ok', 'Échange terminé : les deux collections sont à jour']
      : faitParMoi(t, uid) ? ['ok', `Tu as validé l’échange, ${autre} doit encore le valider`]
        : ['ok', 'Échange accepté : faites l’échange en vrai, puis valide-le ici'],
    declined: ['ko', 'Échange refusé'], cancelled: ['ko', 'Proposition annulée'],
    countered: ['', moi ? `${autre} a répondu par une contre-proposition` : 'Tu as répondu par une contre-proposition'],
    draft: ['', 'Vérifie avant d’envoyer'],
  }[t.status];
  const manque = !moi && t.status === 'pending' ? Object.entries(donne).filter(([i, q]) => (coll[i] || 0) < q).map(([i]) => parId[i] && nomDe(parId[i])) : [];
  const agir = f => async () => { setOccupe(true); await f(t); setOccupe(false); };

  let actions;
  if (t.status === 'draft') actions = <>
    <button className="btn pri" disabled={occupe} onClick={agir(envoyer)}><Icone n="send" />Envoyer la proposition</button>
    <button className="btn ter" onClick={fermer}>Modifier</button></>;
  else if (t.status === 'pending' && moi) actions = <>
    <button className="btn dgr" disabled={occupe} onClick={agir(annuler)}><Icone n="x" />Annuler la proposition</button>
    <button className="btn ter" onClick={fermer}>Fermer</button></>;
  else if (t.status === 'pending') actions = <>
    <button className="btn pri" disabled={occupe || manque.length > 0} onClick={agir(accepter)}><Icone n="check" />Accepter</button>
    <button className="btn" onClick={() => contreProposer(t)}><Icone n="edit" />Contre-proposer</button>
    <button className="btn" disabled={occupe} onClick={agir(refuser)}><Icone n="x" />Refuser</button></>;
  else if (t.status === 'accepted' && !faitParMoi(t, uid)) actions = <>
    <button className="btn pri" disabled={occupe} onClick={agir(valider)}><Icone n="okc" />Cartes échangées, valider</button>
    <button className="btn ter" onClick={fermer}>Plus tard</button></>;
  else actions = <button className="btn ter" onClick={fermer}>Fermer</button>;

  return (
    <Fenetre titre={`Échange avec ${autre}`} onFermer={fermer} largeur={620}>
      <div className={'tstat ' + etat[0]}>{etat[1]}{t.at && t.status !== 'draft' ? ' · proposé ' + depuis(t.at) : ''}</div>
      <Cote titre="Tu reçois" cartes={recoit} />
      <Cote titre="Tu donnes" cartes={donne} />
      {manque.length > 0 && <div className="tstat ko">Tu n’as plus assez d’exemplaires de : {manque.join(', ')}</div>}
      {t.status === 'pending' && !moi && <div className="note">Accepter ne change pas les collections. Une fois les cartes échangées en vrai, chacun valide l’échange et sa collection se met à jour.</div>}
      {aValider(t, uid) && <div className="note">Valider retire de ta collection les cartes données et y ajoute les cartes reçues.</div>}
      <div style={{ display: 'flex', gap: 'var(--e2)', flexWrap: 'wrap' }}>{actions}</div>
    </Fenetre>
  );
}
