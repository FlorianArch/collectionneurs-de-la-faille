import { useEffect, useState } from 'react';
import { useStore } from '../donnees/store.js';
import { useUi, majUi, effacerFiltres, majFiltres, allerA } from '../donnees/ui.js';
import { APP_VERSION } from '../donnees/config.js';
import { LIBELLES, compte } from '../donnees/cartes.js';
import { nouvelleVersion, marquerVersionVue, actualites, actualitesVues, nonLu, aValider } from '../donnees/notifications.js';
import { Fenetre } from './Fenetre.jsx';
import { Avatar } from './Avatar.jsx';
import { Icone } from './Icone.jsx';
import { LigneEchange } from './LigneEchange.jsx';

function Notes({ fermer }) {
  const notes = useStore(s => s.notes);
  useEffect(() => { marquerVersionVue(); }, []);
  return (
    <Fenetre titre="Notes de version" onFermer={fermer} largeur={520}>
      {notes.length ? notes.map(n => (
        <div className="pnote" key={n.v}>
          <h3>Version {n.v}{n.tag && <small>{n.tag}</small>}<small>{new Date(n.date).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })}</small></h3>
          <ul>{n.items.map((x, i) => <li key={i}>{x}</li>)}</ul>
        </div>
      )) : <div className="vd">Aucune note.</div>}
    </Fenetre>
  );
}

function Liste({ fermer }) {
  const s = useStore();
  // les actualités sont figées à l'ouverture, puis marquées comme vues
  const [nouv] = useState(() => actualites(s));
  useEffect(() => { if (nouv.length) actualitesVues(); }, [nouv]);
  const uid = s.user?.uid, nv = nouvelleVersion(s);
  const aVoir = t => (nonLu(t, uid) || aValider(t, uid)) ? 1 : 0;
  const L = Object.values(s.echanges).sort((a, b) => (aVoir(b) - aVoir(a)) || ((b.upd || b.at) - (a.upd || a.at))).slice(0, 40);
  const version = s.notes.length > 0 && (
    <button className={'tl' + (nv ? '' : ' lu')} onClick={() => majUi({ notifs: 'notes' })}>
      <span className="av"><Icone n="news" /></span>
      <span>Nouvelle version {APP_VERSION}{s.notes[0].tag ? ' (' + s.notes[0].tag + ')' : ''}<small>Voir la note de patch</small></span>
      {nv && <i aria-label="non lue" />}
    </button>
  );
  const ouvrirActu = n => {
    fermer();
    if (n.k === 'pal') { majUi({ pote: n.id, pView: 'coll' }); allerA('echanges'); }
    else { effacerFiltres(false); if (n.sets[0]) majFiltres({ s: [n.sets[0]] }); allerA('cartes'); }
  };
  return (
    <Fenetre titre="Notifications" onFermer={fermer} largeur={520}>
      <div className="tlist">
        {nv && version}
        {nouv.map((n, i) => n.k === 'pal'
          ? <button key={'p' + i} className="tl" onClick={() => ouvrirActu(n)}><Avatar nom={s.potes[n.id]?.name} icone={s.potes[n.id]?.icon} /><span>{s.potes[n.id]?.name} a rejoint le groupe<small>Voir sa collection</small></span><i aria-label="non lue" /></button>
          : <button key={'c' + i} className="tl" onClick={() => ouvrirActu(n)}><span className="av"><Icone n="spark" /></span>
            <span>{n.sets.length ? 'Nouvelle extension : ' + n.sets.map(x => LIBELLES.S[x] || x).join(', ') : compte(n.n, 'nouvelle carte', 'nouvelles cartes') + ' dans la base'}
              <small>{n.sets.length ? compte(n.n, 'nouvelle carte', 'nouvelles cartes') : 'Voir les cartes'}</small></span><i aria-label="non lue" /></button>)}
        {L.map(t => <LigneEchange key={t.id} t={t} />)}
        {!nv && version}
        {!L.length && !nouv.length && !version && <div className="vd">Aucune notification pour l’instant.</div>}
      </div>
    </Fenetre>
  );
}

export function Notifications() {
  const mode = useUi(s => s.notifs);
  const fermer = () => majUi({ notifs: false });
  if (mode === 'notes') return <Notes fermer={fermer} />;
  if (mode) return <Liste fermer={fermer} />;
  return null;
}
