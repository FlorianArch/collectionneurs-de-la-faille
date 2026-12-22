import { useDeferredValue, useEffect, useMemo, useRef, useState } from 'react';
import { useStore } from '../donnees/store.js';
import { useUi, majUi, majFiltres, basculerFiltre, effacerFiltres, basculerColonnes, masquerInvite } from '../donnees/ui.js';
import { LIBELLES, DOMAINES, COUTS, PROVING_GROUNDS, couleurDomaine, nomDe, nomAffiche, prix, euros, compte, NBSP } from '../donnees/cartes.js';
import { filtrer, trier, nbFiltresActifs } from '../donnees/filtres.js';
import { qteDansDeck, nbPrincipal } from '../donnees/decks.js';
import { ajouterAuDeck, finAjout } from '../donnees/actionsDecks.js';
import { changerQuantite } from '../composants/Quantite.jsx';
import { connexion } from '../composants/Compte.jsx';
import { Visuel } from '../composants/Visuel.jsx';
import { Icone } from '../composants/Icone.jsx';
import { Langues } from '../composants/Langues.jsx';

const PAR_LOT = 48;

/** Deck en cours d'ajout (onglet Cartes ouvert depuis un deck), sinon null. */
function useDeckAjout() {
  const ajout = useUi(s => s.ajoutDeck), id = useUi(s => s.deck);
  const d = useStore(s => id ? s.decks[id] : null);
  return ajout && d ? d : null;
}

/* ---------- barre sous l'en-tête : recherche, filtres, domaines ---------- */
export function BarreCartes() {
  const f = useUi(s => s.filtres), ouverts = useUi(s => s.filtresOuverts);
  const n = nbFiltresActifs(f);
  return (
    <div className="cbar">
      <div className="r">
        <input type="search" autoComplete="off" aria-label="Rechercher une carte" placeholder="Rechercher" value={f.q} onChange={e => majFiltres({ q: e.target.value })} />
        <button className="ib" aria-label="Scanner une carte" title="Scanner une carte" onClick={() => majUi({ scanner: true })}><Icone n="scan" /></button>
        <button className="ib" aria-expanded={ouverts} aria-label="Filtres" title="Filtres" onClick={() => majUi({ filtresOuverts: !ouverts })}>
          <Icone n="filter" />{n > 0 && <b>{n}</b>}
        </button>
      </div>
      <div className="doms">
        {DOMAINES.map(k => (
          <button key={k} className="dm" aria-pressed={f.d.includes(k)} aria-label={LIBELLES.D[k]} title={LIBELLES.D[k]}
            style={{ background: couleurDomaine(k) }} onClick={() => basculerFiltre('d', k)} />
        ))}
        <Langues />
      </div>
    </div>
  );
}

/** Bandeau d'ajout au deck ou d'ajout rapide, sous l'en-tête. */
export function BarreAjout() {
  const saisie = useUi(s => s.saisie);
  const d = useDeckAjout();
  if (!d && !saisie) return null;
  const terminer = () => { if (saisie && !d) majUi({ saisie: false }); else finAjout(); };
  return (
    <div id="deckbar" style={{ display: 'block' }}>
      <div>
        <b>{d ? d.name || '' : 'Ajout rapide'}</b>
        <span className="num">{d ? `${nbPrincipal(d)} / 40` : 'Touche une carte'}</span>
        <button className="btn" onClick={terminer}>Terminé</button>
      </div>
    </div>
  );
}

/* ---------- panneau des filtres ---------- */
function Filtres() {
  const f = useUi(s => s.filtres);
  const membre = useStore(s => s.membre), aDesPotes = useStore(s => Object.keys(s.potes).length > 0);
  const groupes = [
    ['Type', 't', Object.entries(LIBELLES.T).filter(([k]) => k !== 'token' && k !== 'other')],
    ['Rareté', 'r', Object.entries(LIBELLES.R)],
    ['Coût', 'c', COUTS.map(c => [c, c])],
  ];
  return (
    <div id="filt">
      <div className="fgrid">
        {groupes.map(([titre, g, options]) => (
          <fieldset key={g}><legend>{titre}</legend>
            {options.map(([v, txt]) => (
              <label key={v} className="ck"><input type="checkbox" checked={f[g].includes(v)} onChange={() => basculerFiltre(g, v)} />{txt}</label>
            ))}
          </fieldset>
        ))}
        <fieldset><legend>Affichage</legend>
          {membre && aDesPotes && <label className="ck"><input type="checkbox" checked={f.fr} onChange={e => majFiltres({ fr: e.target.checked })} />Chez mes potes</label>}
          <label className="ck"><input type="checkbox" checked={f.var} onChange={e => majFiltres({ var: e.target.checked })} />Variantes (alt-art, signées, overnumbered)</label>
        </fieldset>
      </div>
      <div className="r">
        <label className="lbl"><span>Trier par</span>
          <select value={f.sort} onChange={e => majFiltres({ sort: e.target.value })}>
            {[['set', 'Extension'], ['cost', 'Coût'], ['name', 'Nom'], ['might', 'Puissance'], ['price', 'Prix']].map(([v, l]) => <option key={v} value={v}>{l}</option>)}
          </select>
        </label>
        <button className="btn ter" onClick={() => effacerFiltres(false)}>Effacer les filtres</button>
      </div>
    </div>
  );
}

/* ---------- une carte de la grille ---------- */
function Tuile({ c, deck, saisie, nommee, ogs }) {
  const q = useStore(s => s.coll[c.i] || 0);
  const parId = useStore(s => s.parId);
  const p = prix(c);
  const ouvrir = () => majUi({ fiche: c.i });
  const action = deck ? () => ajouterAuDeck(c.i) : saisie ? () => changerQuantite(c.i, 1) : ouvrir;
  const dq = deck ? qteDansDeck(deck, c.i, parId) : 0;
  const badge = deck ? dq : q;
  return (
    <article className={'k' + (!deck && !q ? ' no' : '')}>
      <div className="im">
        <Visuel carte={c} onClick={action} label={nomAffiche(c) + (q ? `, ${q} possédée${q > 1 ? 's' : ''}` : '')} />
        {badge > 0 && <b className="tag">{badge}</b>}
        {deck && !q && c.t !== 'rune' && <i className="buy">à acheter</i>}
        {saisie && !deck && q > 0 && <button className="mn" aria-label={'Retirer un ' + nomDe(c)} onClick={() => changerQuantite(c.i, -1)}><Icone n="minus" /></button>}
        {(deck || saisie) && <button className="inf" aria-label={'Fiche de ' + nomDe(c)} onClick={ouvrir}><Icone n="info" /></button>}
        {ogs && PROVING_GROUNDS.has(c.i) && <i className="ori">Origins</i>}
      </div>
      {nommee && <span className="nmx"><b>{nomDe(c)}</b>{p != null ? euros(p) : 'Pas de prix'}</span>}
    </article>
  );
}

/* ---------- écran ---------- */
export function Cartes() {
  const cartes = useStore(s => s.cartes), statut = useStore(s => s.statut);
  const potes = useStore(s => s.potes), parId = useStore(s => s.parId);
  const user = useStore(s => s.user), firebaseDispo = useStore(s => s.firebaseDispo);
  const filtresUi = useUi(s => s.filtres), ouverts = useUi(s => s.filtresOuverts);
  const cols2 = useUi(s => s.cols2), saisie = useUi(s => s.saisie), inviteMasquee = useUi(s => s.inviteMasquee);
  const deck = useDeckAjout();
  const f = useDeferredValue(filtresUi); // la saisie reste fluide, la grille suit juste après

  const liste = useMemo(() => trier(filtrer(cartes, f, { potes, deckAjout: deck, parId }), f), [cartes, f, potes, deck, parId]);
  const [affichees, setAffichees] = useState(PAR_LOT);
  useEffect(() => { setAffichees(PAR_LOT); }, [f]);

  // La fin de liste approche : 48 cartes de plus. L'observateur repart après chaque lot,
  // pour continuer même si la fin reste visible (grand écran).
  const sentinelle = useRef(null);
  useEffect(() => {
    const el = sentinelle.current;
    if (!el || affichees >= liste.length) return;
    const o = new IntersectionObserver(es => { if (es[0].isIntersecting) setAffichees(n => Math.min(liste.length, n + PAR_LOT)); }, { rootMargin: '800px' });
    o.observe(el);
    return () => o.disconnect();
  }, [liste.length, affichees]);

  const nommees = cols2 || !!f.q.trim() || !!deck;
  const ogs = f.s.includes('OGS');
  const ext = f.s.length === 1 ? LIBELLES.S[f.s[0]] : 'Toutes les extensions';

  return (
    <>
      {firebaseDispo && !user && !inviteMasquee && (
        <div className="invite">
          <span>Connecte-toi pour garder ta collection et voir celle du groupe.</span>
          <button className="btn ter" onClick={connexion}>Se connecter</button>
          <button className="btn ter" aria-label="Masquer" onClick={masquerInvite}><Icone n="x" /></button>
        </div>
      )}
      {ouverts && <Filtres />}
      <div className="meta" style={{ alignItems: 'center' }}>
        <span className="num">{cartes.length ? compte(liste.length, 'carte', 'cartes') : ''}</span>
        <label className={'setpick sp2' + (f.s.length ? ' on' : '')}>
          <span>{ext}</span><Icone n="left" />
          <select aria-label="Extension" value={f.s.length === 1 ? f.s[0] : ''} onChange={e => majFiltres({ s: e.target.value ? [e.target.value] : [] })}>
            <option value="">Toutes les extensions</option>
            {Object.entries(LIBELLES.S).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
        </label>
        <span />{/* place de l'ancienne note de langue : garde l'espacement de la rangée */}
        <button className="ib" aria-pressed={cols2} aria-label="Afficher les noms, 2 cartes par ligne" title="2 colonnes avec les noms" style={{ marginLeft: 'auto' }} onClick={basculerColonnes}>
          <Icone n="cols" />
        </button>
      </div>
      <div className={'grid' + (nommees ? ' c2' : '')}>
        {statut === 'nocards'
          ? <div className="vide">Les cartes n’ont pas pu être chargées. Vérifie ta connexion puis recharge la page.</div>
          : !cartes.length
            ? Array.from({ length: 12 }, (_, i) => <div key={i} className="sq" />)
            : liste.length
              ? liste.slice(0, affichees).map(c => <Tuile key={c.i} c={c} deck={deck} saisie={saisie} nommee={nommees} ogs={ogs} />)
              : <div className="vide">Aucune carte ne correspond.<button className="btn ter" onClick={() => effacerFiltres(true)}>Effacer la recherche et les filtres</button></div>}
      </div>
      <div ref={sentinelle} style={{ height: 1 }} />
    </>
  );
}
