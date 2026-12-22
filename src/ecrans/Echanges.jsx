import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { useStore, lire } from '../donnees/store.js';
import { useUi, majUi, ui } from '../donnees/ui.js';
import { modifierMoi } from '../donnees/firebase.js';
import { estAMoi, aValider, faitParMoi, faitParLui } from '../donnees/notifications.js';
import { somme, possedesParNom } from '../donnees/decks.js';
import { cle, nomDe, nomAffiche, LIBELLES, NBSP } from '../donnees/cartes.js';
import { connexion } from '../composants/Compte.jsx';
import { Album, extensionDe } from '../composants/Album.jsx';
import { Avatar } from '../composants/Avatar.jsx';
import { Visuel } from '../composants/Visuel.jsx';
import { Icone } from '../composants/Icone.jsx';
import { LigneEchange } from '../composants/LigneEchange.jsx';

const brouillon = id => ui().brouillons[id] || { get: {}, give: {} };

/* ---------- rubrique « En cours » ---------- */
function EnCours() {
  const echanges = useStore(s => s.echanges), uid = useStore(s => s.user.uid);
  const T = Object.values(echanges), recent = (a, b) => (b.upd || b.at) - (a.upd || a.at);
  const fini = t => t.status === 'accepted' && t.appliedTo && t.appliedFrom;
  const rubrique = (titre, L, vide) => (
    <div className="tsec">
      <h3>{titre}{L.length > 0 && <> <small>{L.length}</small></>}</h3>
      {L.length ? <div className="tlist">{L.map(t => <LigneEchange key={t.id} t={t} />)}</div> : <div className="vd">{vide}</div>}
    </div>
  );
  const historique = T.filter(t => fini(t) || ['declined', 'cancelled', 'countered'].includes(t.status)).sort(recent).slice(0, 15);
  return (
    <>
      {rubrique('À valider', T.filter(t => aValider(t, uid)).sort(recent), 'Rien à valider : les échanges acceptés apparaîtront ici.')}
      {rubrique('Propositions reçues', T.filter(t => t.status === 'pending' && !estAMoi(t, uid)).sort(recent), 'Aucune proposition reçue.')}
      {rubrique('En attente', T.filter(t => (t.status === 'pending' && estAMoi(t, uid)) || (t.status === 'accepted' && faitParMoi(t, uid) && !faitParLui(t, uid))).sort(recent), 'Rien en attente.')}
      {historique.length > 0 && rubrique('Historique', historique, '')}
    </>
  );
}

/* ---------- liste de souhaits : quels potes ont les cartes que je cherche ---------- */
const HAUTEUR_LIGNE = 60; // hauteur d’une ligne (48 px + marges), nom sur deux lignes compris
function Souhaits() {
  const souhaits = useStore(s => s.souhaits), cartes = useStore(s => s.cartes), potes = useStore(s => s.potes);
  const liste = cartes.filter(c => c.i in souhaits);
  const chez = c => Object.values(potes).filter(p => p.coll[c.i]).sort((a, b) => b.coll[c.i] - a.coll[c.i])
    .map(p => `${p.name} ×${p.coll[c.i]}${p.foils?.[c.i] ? ` (${p.foils[c.i]} foil)` : ''}`).join(', ');

  // autant de lignes par page que la hauteur de l'écran le permet (pas de défilement vertical)
  const pages = useRef(null);
  const [parPage, setParPage] = useState(8);
  const [page, setPage] = useState(0);
  useLayoutEffect(() => {
    const mesurer = () => {
      if (!pages.current) return;
      const haut = pages.current.getBoundingClientRect().top + scrollY;
      const barre = document.querySelector('.tabbar')?.offsetHeight || 72;
      setParPage(Math.max(3, Math.floor((innerHeight - haut - barre - 64) / HAUTEUR_LIGNE)));
    };
    mesurer();
    addEventListener('resize', mesurer);
    return () => removeEventListener('resize', mesurer);
  }, []);
  const nbPages = Math.max(1, Math.ceil(liste.length / parPage));
  const auDefilement = () => setPage(Math.round(pages.current.scrollLeft / (pages.current.clientWidth || 1)));
  const tourner = sens => pages.current.scrollBy({ left: sens * pages.current.clientWidth, behavior: 'smooth' });

  if (!liste.length) return <div className="vide">Aucune carte souhaitée. Touche le cœur sur la fiche d’une carte pour l’ajouter.</div>;
  return (
    <>
      <div className="pages" ref={pages} onScroll={auDefilement}>
        {Array.from({ length: nbPages }, (_, n) => (
          <div className="page wl" key={n}>
            {liste.slice(n * parPage, (n + 1) * parPage).map(c => {
              const qui = chez(c);
              return (
                <div className="row" key={c.i}>
                  <button className="n" onClick={() => majUi({ fiche: c.i })}>{nomAffiche(c)}<small>{c.c} · {LIBELLES.S[c.set]}</small></button>
                  <span className={'chez' + (qui ? '' : ' mut')}>{qui || 'Personne'}</span>
                </div>
              );
            })}
          </div>
        ))}
      </div>
      <div className="alb-n">
        <button className="ib" aria-label="Page précédente" hidden={nbPages < 2} disabled={page <= 0} onClick={() => tourner(-1)}><Icone n="left" /></button>
        <span className="num mut">{nbPages > 1 ? `Page ${Math.min(page, nbPages - 1) + 1}${NBSP}/${NBSP}${nbPages}` : ''}</span>
        <button className="ib" aria-label="Page suivante" hidden={nbPages < 2} disabled={page >= nbPages - 1} onClick={() => tourner(1)}><svg className="i" style={{ transform: 'scaleX(-1)' }} aria-hidden="true"><use href="#i-left" /></svg></button>
      </div>
    </>
  );
}

/* ---------- collection d'un pote ---------- */
function SaCollection({ pote }) {
  const cartes = useStore(s => s.cartes), coll = useStore(s => s.coll), parId = useStore(s => s.parId);
  const q = i => pote.coll[i] || 0, n = somme(pote.coll);
  const nouvelle = c => q(c.i) && !possedesParNom(cle(c), cartes, coll);
  // en changeant de pote, garder l'extension s'il y a des cartes, sinon ouvrir celle où il en a le plus
  const setInitial = useMemo(() => {
    const parSet = {}, actuelle = extensionDe('p');
    Object.keys(pote.coll).forEach(i => { if (parId[i]) parSet[parId[i].set] = (parSet[parId[i].set] || 0) + pote.coll[i]; });
    return parSet[actuelle] ? actuelle : Object.entries(parSet).sort((a, b) => b[1] - a[1])[0]?.[0];
  }, [pote.uid, Object.keys(pote.coll).length > 0]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <Album id="p" qte={q} setInitial={setInitial} total={n ? `${n} ${n > 1 ? 'cartes' : 'carte'}` : ''}
      filtres={[['his', 'Ses cartes', c => q(c.i)], ['new', 'Nouvelles', nouvelle]]}
      vides={{ his: 'Aucune carte de cette extension.', new: 'Rien de nouveau pour toi ici.' }}
      carte={c => {
        const k = q(c.i);
        return (
          <article className={'k' + (k ? '' : ' no')} key={c.i}>
            <div className="im">
              <Visuel carte={c} label={nomAffiche(c) + (k ? ', ' + k : '')} onClick={() => majUi({ fiche: c.i })} />
              {k > 0 && <b className="tag">{k}</b>}
              {nouvelle(c) && <i className="nv">nouv.</i>}
            </div>
          </article>
        );
      }} />
  );
}

/* ---------- préparer un échange ---------- */
function Echanger({ id, pote }) {
  const coll = useStore(s => s.coll), user = useStore(s => s.user), me = useStore(s => s.me);
  const xSide = useUi(s => s.xSide), d = useUi(s => s.brouillons[id]) || { get: {}, give: {} }, contre = useUi(s => s.contre);
  const recoit = xSide === 'get';
  const source = recoit ? (i => pote.coll[i] || 0) : (i => coll[i] || 0);
  const choix = recoit ? d.get : d.give;
  const nG = somme(d.get), nD = somme(d.give);
  const choisir = (i, pas) => {
    const b = brouillon(id), cote = { ...(recoit ? b.get : b.give) };
    const max = recoit ? (lire().potes[id]?.coll[i] || 0) : (lire().coll[i] || 0);
    const n = Math.max(0, Math.min(max, (cote[i] || 0) + pas));
    if (n) cote[i] = n; else delete cote[i];
    majUi({ brouillons: { ...ui().brouillons, [id]: { ...b, [recoit ? 'get' : 'give']: cote } } });
  };
  const vider = () => majUi({ brouillons: { ...ui().brouillons, [id]: { get: {}, give: {} } }, contre: contre?.to === id ? null : contre });
  const envoyer = () => majUi({
    echange: {
      id: null, counter: contre?.to === id ? contre.id : null, from: user.uid, to: id, fromName: me.name, toName: pote.name,
      give: { ...d.give }, take: { ...d.get }, status: 'draft',
    },
  });
  return (
    <>
      <div className="seg vseg" role="group">
        <button aria-pressed={recoit} onClick={() => majUi({ xSide: 'get' })}><Icone n="down" />Tu reçois{nG ? ' ' + nG : ''}</button>
        <button aria-pressed={!recoit} onClick={() => majUi({ xSide: 'give' })}><Icone n="up" />Tu donnes{nD ? ' ' + nD : ''}</button>
      </div>
      <Album id="x" qte={source} extra={62} no5 total={recoit ? `Chez ${pote.name}` : 'Chez toi'}
        filtres={[['all', 'Toutes', c => source(c.i)], ['sel', 'Choisies', c => choix[c.i]]]}
        vides={{ all: recoit ? `${pote.name} n’a aucune carte de cette extension.` : 'Tu n’as aucune carte de cette extension.', sel: 'Aucune carte choisie dans cette extension.' }}
        carte={c => {
          const n = source(c.i), k = choix[c.i] || 0;
          return (
            <article className={'k' + (k ? ' pick' : '')} key={c.i}>
              <div className="im">
                <Visuel carte={c} label={`${nomAffiche(c)} : en choisir un (${k} sur ${n})`} onClick={() => choisir(c.i, 1)} />
                <b className="tag">{k ? k + '/' + n : n}</b>
                {k > 0 && <button className="mn" aria-label="En retirer un" onClick={() => choisir(c.i, -1)}><Icone n="minus" /></button>}
                <button className="inf" aria-label={'Fiche de ' + nomDe(c)} onClick={() => majUi({ fiche: c.i })}><Icone n="info" /></button>
              </div>
            </article>
          );
        }} />
      <div className="dfoot">
        <div>
          <span className="lk">{(contre?.to === id ? 'Contre-proposition · ' : '') + (nG || nD ? `Reçois ${nG} · donnes ${nD}` : 'Touche les cartes à échanger')}</span>
          {(nG > 0 || nD > 0) && <button className="btn ter" onClick={vider}><Icone n="del" />Vider</button>}
          <button className="btn pri" disabled={!(nG || nD)} onClick={envoyer}><Icone n="send" />Envoyer</button>
        </div>
      </div>
    </>
  );
}

/* ---------- écran ---------- */
export function Echanges() {
  const firebaseDispo = useStore(s => s.firebaseDispo), user = useStore(s => s.user), membre = useStore(s => s.membre);
  const me = useStore(s => s.me), potes = useStore(s => s.potes), echanges = useStore(s => s.echanges);
  const potesPrets = useStore(s => s.potesPrets);
  const choisi = useUi(s => s.pote), pView = useUi(s => s.pView);
  const uid = user?.uid;
  const liste = Object.entries(potes).sort((a, b) => (a[1].name || '').localeCompare(b[1].name || ''));
  const aFaire = Object.values(echanges).filter(t => aValider(t, uid) || (t.status === 'pending' && !estAMoi(t, uid))).length;
  // premier passage : « En cours » s'il y a quelque chose à faire ou personne, sinon le premier pote ; puis on n'en bouge plus
  const parDefaut = aFaire || !liste.length ? '__cours' : liste[0][0];
  useEffect(() => { if (choisi == null && potesPrets) majUi({ pote: parDefaut }); }, [choisi, potesPrets, parDefaut]);
  const pote = choisi ?? parDefaut;
  const vue = pote === '__cours' ? 'cours' : pote === '__souhaits' ? 'souhaits' : pView;
  useEffect(() => { document.body.dataset.ech = vue; return () => { delete document.body.dataset.ech; }; }, [vue]);

  if (!firebaseDispo) return <div className="vide">Indisponible hors connexion.</div>;
  if (!user) return <div className="vide">Connecte-toi pour voir les collections du groupe.<button className="btn pri" onClick={connexion}>Se connecter avec Google</button></div>;
  if (!membre) return <div className="vide">Il te faut le code du groupe.<button className="btn pri" onClick={() => majUi({ compte: true })}>Entrer le code</button></div>;

  const partage = !me.shared && (
    <div className="conf" style={{ borderColor: 'var(--trait-fort)' }}>
      <span style={{ flex: 1 }}>Ta collection n’est pas partagée : tes potes ne peuvent pas te proposer d’échange.</span>
      <button className="btn" onClick={() => modifierMoi({ shared: true })}>Partager</button>
    </div>
  );
  const bandeau = (
    <div className="pals" role="group" aria-label="Mes échanges et mes potes">
      <button aria-pressed={pote === '__cours'} onClick={() => majUi({ pote: '__cours' })}>
        <span className="av"><Icone n="swap" /></span>En cours{aFaire > 0 && <b className="pb">{aFaire}</b>}
      </button>
      <button aria-pressed={pote === '__souhaits'} onClick={() => majUi({ pote: '__souhaits' })}>
        <span className="av"><Icone n="heart" /></span>Souhaits
      </button>
      {liste.map(([id, x]) => (
        <button key={id} aria-pressed={id === pote} onClick={() => majUi({ pote: id })}><Avatar nom={x.name} icone={x.icon} />{x.name}</button>
      ))}
    </div>
  );

  if (pote === '__cours') return <>{partage}{bandeau}<EnCours /></>;
  if (pote === '__souhaits') return <>{partage}{bandeau}<Souhaits /></>;
  if (!liste.length) return <>{partage}{bandeau}<div className="vide">Personne d’autre ne partage sa collection pour l’instant.</div></>;
  const id = potes[pote] ? pote : liste[0][0], p = { ...potes[id], uid: id };
  return (
    <>
      {partage}{bandeau}
      <div className="seg vseg" role="group">
        <button aria-pressed={pView === 'coll'} onClick={() => majUi({ pView: 'coll' })}><Icone n="lib" />Sa collection</button>
        <button aria-pressed={pView === 'ech'} onClick={() => majUi({ pView: 'ech' })}><Icone n="swap" />Échanger</button>
      </div>
      {pView === 'coll' ? <SaCollection key={id} pote={p} /> : <Echanger key={id} id={id} pote={p} />}
    </>
  );
}
