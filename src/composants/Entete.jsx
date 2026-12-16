import { useEffect, useState } from 'react';
import { useStore, STATUTS } from '../donnees/store.js';
import { useUi, majUi, majFiltres, ui } from '../donnees/ui.js';
import { nombreNotifications } from '../donnees/notifications.js';
import { NBSP } from '../donnees/cartes.js';
import { BarreCartes, BarreAjout } from '../ecrans/Cartes.jsx';
import { Icone } from './Icone.jsx';
import { Avatar } from './Avatar.jsx';

/** L'en-tête se cache quand on descend et revient quand on remonte. */
function useCacheAuDefilement(vue) {
  const [cache, setCache] = useState(false);
  useEffect(() => { setCache(false); }, [vue]);
  useEffect(() => {
    let y0 = scrollY;
    const f = () => {
      if (document.documentElement.classList.contains('modal')) return;
      const y = scrollY;
      if (y > 160 && y > y0 + 6) setCache(true);
      else if (y < y0 - 6 || y < 60) setCache(false);
      y0 = y;
    };
    addEventListener('scroll', f, { passive: true });
    return () => removeEventListener('scroll', f);
  }, []);
  return cache;
}

function Statut() {
  const statut = useStore(s => s.statut), progression = useStore(s => s.progression);
  if (['sync', 'conn', 'out'].includes(statut)) return null;
  const texte = statut === 'load' && progression ? `${STATUTS.load}, ${progression}${NBSP}Ko` : STATUTS[statut] || statut;
  return texte ? <span id="st" role="status">{texte}</span> : null;
}

export function Entete({ vue }) {
  const cache = useCacheAuDefilement(vue);
  const n = useStore(nombreNotifications);
  const user = useStore(s => s.user), me = useStore(s => s.me), firebaseDispo = useStore(s => s.firebaseDispo);
  const saisie = useUi(s => s.saisie), ajoutDeck = useUi(s => s.ajoutDeck && !!s.deck);
  const nom = (me.name || user?.displayName || '').trim();
  const voirSaisie = vue === 'cartes' && !ajoutDeck;
  const nbIcones = (voirSaisie ? 1 : 0) + 1 + (firebaseDispo ? 1 : 0);
  const basculerSaisie = () => { const on = !ui().saisie; majUi({ saisie: on }); if (on) majFiltres({ sort: 'set' }); };

  return (
    <header id="hdr" className={cache ? 'up' : ''}>
      <div className="hd" style={{ '--nb': nbIcones }}>
        <h1><span>Les collectionneurs </span><span>de la faille</span></h1>
        <Statut />
        {voirSaisie && (
          <button className="ib" id="saisie" aria-pressed={saisie} aria-label="Ajout rapide" title="Ajout rapide" onClick={basculerSaisie}>
            <Icone n="plus" />
          </button>
        )}
        <button className="ib" id="bell" aria-label={n ? `Notifications, ${n} non lue${n > 1 ? 's' : ''}` : 'Notifications'} onClick={() => majUi({ notifs: 'liste' })}>
          <Icone n="bell" />{n > 0 && <b id="nbell">{n}</b>}
        </button>
        {firebaseDispo && (
          <button id="acctbtn" aria-label={user ? 'Mon compte' : 'Se connecter'} title={user ? (nom || 'Mon compte') : 'Se connecter'} onClick={() => majUi({ compte: true })}>
            {user && nom ? <Avatar nom={nom} icone={me.icon} className="av hav" /> : <Icone n="person" />}
          </button>
        )}
      </div>
      {vue === 'cartes' && <BarreCartes />}
      <BarreAjout />
    </header>
  );
}
