import { useEffect, useRef, useState } from 'react';
import { useStore } from '../donnees/store.js';
import { useUi, majUi, toast } from '../donnees/ui.js';
import { NBSP, nomAffiche, euros, lienCardmarket, cle, championDe, cleChampion, illustration } from '../donnees/cartes.js';
import {
  somme, nbPrincipal, tagLegende, legendes, championsPossibles, controles, courbe, manquantes, texteExport,
  besoinDe, possedesParNom, libelleLegende, libelleChampion,
} from '../donnees/decks.js';
import { creerDeck, ouvrirDeck, fermerDeck, effacerDeck, modifierDeck, changerDansDeck, choisirCartes } from '../donnees/actionsDecks.js';
import { Visuel } from '../composants/Visuel.jsx';
import { Icone } from '../composants/Icone.jsx';

/** Illustration d'une légende : splash du champion (Data Dragon), sinon le haut de la carte ; jamais déformée. */
function Illustration({ legende }) {
  const [rate, setRate] = useState(false);
  if (!legende) return <div className="art" />;
  const ch = championDe(legende), k = ch ? cleChampion(ch) : '';
  return (
    <div className="art">
      <Visuel carte={legende} as="i" immediat />
      {k && !rate && <img src={illustration(k)} alt="" loading="lazy" onError={() => setRate(true)} />}
    </div>
  );
}

/* ---------- liste des decks ---------- */
function MesDecks() {
  const decks = useStore(s => s.decks), parId = useStore(s => s.parId);
  const liste = Object.entries(decks).sort((a, b) => (b[1].at || 0) - (a[1].at || 0));
  return (
    <div>
      <div className="acts">
        <h2 style={{ fontSize: 'var(--t-titre)' }} className="sp">Mes decks</h2>
        <button className="btn pri" onClick={() => { if (creerDeck()) setTimeout(() => { const i = document.querySelector('.dttl input'); i?.focus(); i?.select(); }, 0); }}>
          <Icone n="plus" />Nouveau
        </button>
      </div>
      <div className="dlist">
        {liste.length ? liste.map(([id, d]) => {
          const l = parId[d.leg], n = nbPrincipal(d);
          return (
            <button key={id} className="dk" onClick={() => ouvrirDeck(id)}>
              <Illustration legende={l} />
              <div className="bd">
                <b>{d.name || ''}</b>
                <span className="num">{l ? (l.g || [''])[0] + ' · ' : ''}{n}{NBSP}/{NBSP}40</span>
                <div className="alb-bar"><i style={{ width: Math.min(100, n / 40 * 100) + '%' }} /></div>
              </div>
            </button>
          );
        }) : <div className="vide">Tu n’as pas encore de deck.</div>}
      </div>
    </div>
  );
}

/* ---------- onglet Cartes du deck ---------- */
const SECTIONS = [['main', 'Principal', 40], ['runes', 'Runes', 12], ['bf', 'Champs', 3], ['side', 'Réserve', null]];

function CartesDuDeck({ d }) {
  const cartes = useStore(s => s.cartes), parId = useStore(s => s.parId), coll = useStore(s => s.coll);
  const dSec = useUi(s => s.dSec);
  const tag = tagLegende(d, parId), champs = championsPossibles(d, cartes, parId);
  const changerLegende = leg => modifierDeck(x => {
    x.leg = leg;
    if (x.champ && !(parId[x.champ]?.g || []).includes(tagLegende(x, parId))) x.champ = '';
  });

  let ids = Object.keys(d[dSec] || {}).filter(i => parId[i]);
  if (dSec === 'main' && d.champ && parId[d.champ] && !ids.includes(d.champ)) ids.push(d.champ);
  ids.sort((a, b) => (a === d.champ ? -1 : b === d.champ ? 1 : 0) || (parId[a].e ?? 99) - (parId[b].e ?? 99) || nomAffiche(parId[a]).localeCompare(nomAffiche(parId[b])));

  return (
    <div>
      <div className="dsel">
        <select aria-label="Légende" value={d.leg || ''} onChange={e => changerLegende(e.target.value)}>
          <option value="">Choisir une légende</option>
          {legendes(cartes).map(c => <option key={c.i} value={c.i}>{libelleLegende(c)}</option>)}
        </select>
        <select aria-label="Champion choisi" value={d.champ || ''} disabled={!tag} onChange={e => modifierDeck(x => { x.champ = e.target.value; })}>
          <option value="">{tag ? 'Choisir un champion' : 'Choisis d’abord une légende'}</option>
          {champs.map(c => <option key={c.i} value={c.i}>{libelleChampion(c)}</option>)}
        </select>
      </div>
      <div className="chips">
        {SECTIONS.map(([s, lib, n]) => (
          <button key={s} aria-pressed={s === dSec} onClick={() => majUi({ dSec: s })}>
            {lib} {s === 'main' ? nbPrincipal(d) : somme(d[s])}{n ? `${NBSP}/${NBSP}${n}` : ''}
          </button>
        ))}
      </div>
      <div className="dgrid">
        {ids.length ? ids.map(i => {
          const c = parId[i], estChamp = dSec === 'main' && i === d.champ;
          const qq = ((d[dSec] || {})[i] || 0) + (estChamp ? 1 : 0);
          const manque = c.t === 'rune' ? 0 : Math.max(0, besoinDe(d, cle(c), parId) - possedesParNom(cle(c), cartes, coll));
          return (
            <article className="k" key={i}>
              <div className="im">
                <Visuel carte={c} label={`${nomAffiche(c)}, ${qq}`} onClick={() => majUi({ fiche: i })} />
                {estChamp ? <i className="chp">Champion</i> : manque > 0 && <i className="ms">manque {manque}</i>}
                <div className="dq">
                  <button aria-label={'Retirer un ' + c.n} onClick={() => changerDansDeck(i, dSec, -1)}><Icone n="minus" /></button>
                  <output>{qq}</output>
                  <button aria-label={'Ajouter un ' + c.n} onClick={() => changerDansDeck(i, dSec, 1)}><Icone n="plus" /></button>
                </div>
              </div>
            </article>
          );
        }) : <div className="vd">Vide. Touche « Ajouter » pour choisir des cartes.</div>}
      </div>
    </div>
  );
}

/* ---------- onglets Analyse et Achats ---------- */
function Analyse({ d }) {
  const parId = useStore(s => s.parId);
  const k = courbe(d, parId), mx = Math.max(1, ...k.barres);
  return (
    <div className="dpan">
      <h3>Validité</h3>
      <div className="chk">
        {controles(d, parId).map(([ok, x], i) => (
          <div key={i}><span className={ok ? 'y' : 'n'} aria-label={ok ? 'OK' : '!'}><Icone n={ok ? 'check' : 'x'} /></span><span>{x}</span></div>
        ))}
      </div>
      <h3><span>Courbe de coût</span> <small>{k.moyenne ? 'moyenne ' + k.moyenne : ''}</small></h3>
      <div className="courbe">
        {k.barres.map((v, i) => <div key={i}><b>{v || ''}</b><i style={{ height: v / mx * 80 + '%' }} />{k.couts[i]}</div>)}
      </div>
    </div>
  );
}

function Achats({ d, exporter }) {
  const cartes = useStore(s => s.cartes), parId = useStore(s => s.parId), coll = useStore(s => s.coll);
  const m = manquantes(d, cartes, parId, coll);
  const zone = useRef(null);
  useEffect(() => { if (exporter) zone.current?.scrollIntoView({ block: 'center' }); }, [exporter]);
  const copier = async () => {
    try { await navigator.clipboard.writeText(zone.current.value); toast('Liste copiée'); }
    catch { zone.current.select(); toast('Liste sélectionnée, copie-la'); }
  };
  return (
    <div className="dpan">
      <h3><span>Cartes à acheter</span> <small>{m.total ? `${m.total} ${m.total > 1 ? 'cartes' : 'carte'}` + (m.cout ? ', env. ' + euros(m.cout) : '') : ''}</small></h3>
      <div>
        {m.lignes.length ? m.lignes.map(({ id, manque, prix }) => {
          const c = parId[id];
          return (
            <div className="row" key={id}>
              <span className="c">{manque}</span>
              <button className="n" onClick={() => majUi({ fiche: id })}>{c.n}<small>{c.c}</small></button>
              {prix != null && <span className="pr">{euros(prix)}</span>}
              <a className="btn ter" href={lienCardmarket(c, true)} target="_blank" rel="noopener" aria-label="Cardmarket"><Icone n="ext" /></a>
            </div>
          );
        }) : <div className="vd">Tu possèdes toutes les cartes de ce deck, runes non comprises.</div>}
      </div>
      {exporter && (
        <div>
          <h3>Liste à copier</h3>
          <textarea ref={zone} readOnly style={{ marginTop: 'var(--e3)' }} value={texteExport(d, parId)} />
          <button className="btn" style={{ marginTop: 'var(--e2)' }} onClick={copier}>Copier la liste</button>
        </div>
      )}
    </div>
  );
}

/* ---------- un deck ouvert ---------- */
function Deck({ id, d }) {
  const parId = useStore(s => s.parId), cartes = useStore(s => s.cartes), coll = useStore(s => s.coll);
  const dTab = useUi(s => s.dTab);
  const [menu, setMenu] = useState(false);
  const [confirmer, setConfirmer] = useState(false);
  const [exporter, setExporter] = useState(false);
  useEffect(() => { setMenu(false); setConfirmer(false); setExporter(false); }, [id]);
  const l = parId[d.leg];
  const echecs = controles(d, parId).filter(x => !x[0]).length;
  const manque = manquantes(d, cartes, parId, coll).total;
  const onglet = t => majUi({ dTab: t });

  return (
    <div>
      <div className="dban">
        <Illustration key={d.leg || ''} legende={l} />
        <button className="ib dbk" aria-label="Mes decks" onClick={fermerDeck}><Icone n="left" /></button>
        <details className="dmenu" open={menu} onToggle={e => setMenu(e.currentTarget.open)}>
          <summary className="ib" aria-label="Plus d’actions"><Icone n="more" /></summary>
          <div>
            <button onClick={() => { setMenu(false); setExporter(true); onglet('achats'); }}><Icone n="copy" />Copier la liste du deck</button>
            <button className="dgr" onClick={() => { setMenu(false); setConfirmer(true); }}><Icone n="del" />Supprimer le deck</button>
          </div>
        </details>
        <div className="dttl">
          <input maxLength={60} aria-label="Nom du deck" value={d.name || ''} onChange={e => modifierDeck(x => { x.name = e.target.value; })} />
          <span>{l ? nomAffiche(l) : 'Choisis une légende'}</span>
        </div>
      </div>
      {confirmer && (
        <div className="conf">
          <span>Supprimer «{NBSP}{d.name || ''}{NBSP}»{NBSP}?</span>
          <button className="btn dgr" onClick={() => effacerDeck(id)}>Supprimer le deck</button>
          <button className="btn ter" onClick={() => setConfirmer(false)}>Annuler</button>
        </div>
      )}
      <div className="seg dtabs" role="group">
        <button aria-pressed={dTab === 'cartes'} onClick={() => onglet('cartes')}><Icone n="cards" />Cartes</button>
        <button aria-pressed={dTab === 'analyse'} onClick={() => onglet('analyse')}><Icone n="chart" />Analyse</button>
        <button aria-pressed={dTab === 'achats'} onClick={() => onglet('achats')}><Icone n="cart" />Achats<span>{manque ? ' ' + manque : ''}</span></button>
      </div>
      {dTab === 'cartes' && <CartesDuDeck d={d} />}
      {dTab === 'analyse' && <Analyse d={d} />}
      {dTab === 'achats' && <Achats d={d} exporter={exporter} />}
      <div className="dfoot">
        <div>
          <b className="num">{nbPrincipal(d)}{NBSP}/{NBSP}40</b>
          <button className={'lk ' + (echecs ? 'ko' : 'ok')} onClick={() => onglet('analyse')}>
            {echecs ? <><Icone n="x" />{echecs} {echecs > 1 ? 'règles' : 'règle'} à régler</> : <><Icone n="check" />Deck valide</>}
          </button>
          <button className="btn pri" onClick={choisirCartes}><Icone n="plus" />Ajouter</button>
        </div>
      </div>
    </div>
  );
}

export function Decks() {
  const id = useUi(s => s.deck);
  const d = useStore(s => id ? s.decks[id] : null);
  return id && d ? <Deck id={id} d={d} /> : <MesDecks />;
}
