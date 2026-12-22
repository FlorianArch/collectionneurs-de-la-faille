import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useStore } from '../donnees/store.js';
import { useUi, majUi, toast } from '../donnees/ui.js';
import { NBSP, nomDe, nomAffiche, euros, lienCardmarket, cle, championDe, cleChampion, illustration } from '../donnees/cartes.js';
import {
  somme, nbPrincipal, tagLegende, legendes, championsPossibles, controles, courbe, manquantes, texteExport,
  besoinDe, possedesParNom, libelleLegende, libelleChampion, chancesParCout, tirerMain, TAILLE_MAIN,
} from '../donnees/decks.js';
import {
  creerDeck, ouvrirDeck, fermerDeck, effacerDeck, modifierDeck, changerDansDeck, choisirCartes, importerListe, copierDansMesDecks,
} from '../donnees/actionsDecks.js';
import { chargerDecksPublics } from '../donnees/decksPublics.js';
import { Visuel } from '../composants/Visuel.jsx';
import { Icone } from '../composants/Icone.jsx';
import { Fenetre } from '../composants/Fenetre.jsx';

/**
 * Illustration d'une légende : splash du champion (Data Dragon), sinon le haut de la carte ; jamais déformée.
 * La carte n'est chargée que si le splash manque : sa planche de 100 visuels pèse 2 Mo et 57 Mo en mémoire.
 */
function Illustration({ legende }) {
  const [rate, setRate] = useState(false);
  if (!legende) return <div className="art" />;
  const ch = championDe(legende), k = ch ? cleChampion(ch) : '';
  return (
    <div className="art">
      {k && !rate
        ? <img src={illustration(k)} alt="" loading="lazy" decoding="async" onError={() => setRate(true)} />
        : <Visuel carte={legende} as="i" />}
    </div>
  );
}

/* ---------- listes de decks ---------- */
/** Nom du deck modifiable, sur plusieurs lignes s'il est long (jamais coupé). */
function NomDeck({ valeur, changer }) {
  const ref = useRef(null);
  useLayoutEffect(() => {
    const t = ref.current, ajuster = () => { t.style.height = 'auto'; t.style.height = t.scrollHeight + 'px'; };
    ajuster();
    document.fonts?.ready.then(ajuster); // la police du titre change la largeur du texte
    const obs = new ResizeObserver(ajuster);
    obs.observe(t.parentElement);
    return () => obs.disconnect();
  }, [valeur]);
  return <textarea ref={ref} rows={1} maxLength={60} aria-label="Nom du deck" value={valeur}
    onChange={e => changer(e.target.value.replace(/\s*\n\s*/g, ' '))}
    onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); e.currentTarget.blur(); } }} />;
}

/** Tuile d'un deck : illustration de la légende, nom, ligne d'info ; rang facultatif (méta). */
function TuileDeck({ d, sous, rang, onClick }) {
  const parId = useStore(s => s.parId);
  const l = parId[d.leg], n = nbPrincipal(d);
  return (
    <button className="dk" onClick={onClick}>
      <Illustration legende={l} />
      {rang && <i className="rg">#{rang}</i>}
      <div className="bd">
        <b>{d.name || ''}</b>
        <span className="num">{sous ?? `${l ? (l.g || [''])[0] + ' · ' : ''}${n}${NBSP}/${NBSP}40`}</span>
        {!sous && <div className="alb-bar"><i style={{ width: Math.min(100, n / 40 * 100) + '%' }} /></div>}
      </div>
    </button>
  );
}

const ouvrirEnLecture = (d, titre, sous) => { majUi({ deckExt: { d, titre, sous }, dTab: 'cartes', dSec: 'main' }); scrollTo(0, 0); };

function MesDecks() {
  const decks = useStore(s => s.decks);
  const liste = Object.entries(decks).sort((a, b) => (b[1].at || 0) - (a[1].at || 0));
  return (
    <>
      <div className="acts">
        <span className="sp" />
        <button className="btn" onClick={() => majUi({ importer: true })}><Icone n="padd" />Importer</button>
        <button className="btn pri" onClick={() => { if (creerDeck()) setTimeout(() => { const i = document.querySelector('.dttl input'); i?.focus(); i?.select(); }, 0); }}>
          <Icone n="plus" />Nouveau
        </button>
      </div>
      <div className="dlist">
        {liste.length ? liste.map(([id, d]) => <TuileDeck key={id} d={d} onClick={() => ouvrirDeck(id)} />)
          : <div className="vide">Tu n’as pas encore de deck.</div>}
      </div>
    </>
  );
}

function DecksPotes() {
  const potes = useStore(s => s.potes), membre = useStore(s => s.membre);
  if (!membre) return <div className="vide">Rejoins le groupe pour voir les decks de tes potes.</div>;
  const liste = Object.values(potes).flatMap(p => Object.entries(p.decks || {}).map(([id, d]) => ({ id, d, nom: p.name })))
    .sort((a, b) => (b.d.at || 0) - (a.d.at || 0));
  return (
    <div className="dlist">
      {liste.length ? liste.map(({ id, d, nom }) => (
        <TuileDeck key={id} d={d} sous={'Deck de ' + nom} onClick={() => ouvrirEnLecture(d, d.name, 'Deck de ' + nom)} />
      )) : <div className="vide">Tes potes n’ont pas encore de deck partagé.</div>}
    </div>
  );
}

const dateFr = iso => iso ? new Date(iso + 'T12:00:00').toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' }) : '';

function DecksOfficiels() {
  const pub = useStore(s => s.decksPublics);
  useEffect(chargerDecksPublics, []);
  if (!pub) return <div className="vide">Chargement…</div>;
  if (!pub.officiels?.length) return <div className="vide">{pub.erreur ? 'Decks officiels indisponibles, réessaie plus tard.' : 'Aucun deck officiel.'}</div>;
  return (
    <div className="dlist">
      {pub.officiels.map(o => {
        const sous = [o.produit, dateFr(o.sortie)].filter(Boolean).join(' · ');
        const court = [o.produit.split(' · ').pop(), o.sortie.slice(0, 4)].filter(Boolean).join(' · ');
        return <TuileDeck key={o.id} d={{ ...o.deck, name: o.nom }} sous={court} onClick={() => ouvrirEnLecture({ ...o.deck, name: o.nom }, o.nom, sous)} />;
      })}
    </div>
  );
}

function DecksMeta() {
  const pub = useStore(s => s.decksPublics);
  useEffect(chargerDecksPublics, []);
  if (!pub) return <div className="vide">Chargement…</div>;
  const m = pub.meta;
  if (!m?.decks?.length) return <div className="vide">{pub.erreur ? 'Méta indisponible, réessaie plus tard.' : 'Pas encore de méta.'}</div>;
  return (
    <>
      <div className="note mta">Mise à jour le {dateFr(m.maj)} · source{NBSP}: <a href={m.source.url} target="_blank" rel="noopener">{m.source.nom}</a></div>
      <div className="dlist">
        {m.decks.map(x => (
          <TuileDeck key={x.rang} d={{ ...x.deck, name: x.nom }} rang={x.rang} sous={x.info.split(' · ').slice(0, 2).join(' · ')}
            onClick={() => ouvrirEnLecture({ ...x.deck, name: x.nom }, x.nom, `#${x.rang} de la méta · ${x.info}`)} />
        ))}
      </div>
    </>
  );
}

const VUES_DECKS = [['mes', 'Mes decks'], ['potes', 'Potes'], ['off', 'Officiels'], ['meta', 'Méta']];

function ListeDecks() {
  const vue = useUi(s => s.dVue);
  return (
    <div>
      <div className="seg vseg dvues" role="group" aria-label="Decks affichés">
        {VUES_DECKS.map(([k, l]) => <button key={k} aria-pressed={vue === k} onClick={() => majUi({ dVue: k })}>{l}</button>)}
      </div>
      {vue === 'mes' && <MesDecks />}
      {vue === 'potes' && <DecksPotes />}
      {vue === 'off' && <DecksOfficiels />}
      {vue === 'meta' && <DecksMeta />}
    </div>
  );
}

/* ---------- importer une liste ---------- */
function FenetreImport() {
  const [texte, setTexte] = useState('');
  const [inconnues, setInconnues] = useState(null);
  const importer = () => {
    const r = importerListe(texte);
    if (r && !r.n) setInconnues(r.inconnues);
  };
  return (
    <Fenetre titre="Importer une liste" onFermer={() => majUi({ importer: false })} largeur={560}>
      <div style={{ display: 'grid', gap: 'var(--e3)' }}>
        <textarea aria-label="Liste du deck" value={texte} onChange={e => { setTexte(e.target.value); setInconnues(null); }}
          placeholder={'Colle la liste ici, une carte par ligne\n1 Jinx, Loose Cannon\n3 OGN-001\n2x Get Excited!'} />
        {inconnues && <div className="err"><i className="dot" />Aucune carte reconnue dans cette liste.</div>}
        <div className="dlf">
          <button className="btn pri" disabled={!texte.trim()} onClick={importer}><Icone n="padd" />Importer</button>
          <button className="btn ter" onClick={() => majUi({ importer: false })}>Annuler</button>
        </div>
      </div>
    </Fenetre>
  );
}

/* ---------- onglet Cartes du deck ---------- */
const SECTIONS = [['main', 'Principal', 40], ['runes', 'Runes', 12], ['bf', 'Champs', 3], ['side', 'Réserve', null]];

function CartesDuDeck({ d, lecture }) {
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
      {!lecture && <div className="dsel">
        <select aria-label="Légende" value={d.leg || ''} onChange={e => changerLegende(e.target.value)}>
          <option value="">Choisir une légende</option>
          {legendes(cartes).map(c => <option key={c.i} value={c.i}>{libelleLegende(c)}</option>)}
        </select>
        <select aria-label="Champion choisi" value={d.champ || ''} disabled={!tag} onChange={e => modifierDeck(x => { x.champ = e.target.value; })}>
          <option value="">{tag ? 'Choisir un champion' : 'Choisis d’abord une légende'}</option>
          {champs.map(c => <option key={c.i} value={c.i}>{libelleChampion(c)}</option>)}
        </select>
      </div>}
      <div className="chips">
        {SECTIONS.map(([s, lib, n]) => (
          <button key={s} aria-pressed={s === dSec} onClick={() => majUi({ dSec: s })}>
            {lib}<small>{s === 'main' ? nbPrincipal(d) : somme(d[s])}{n ? `${NBSP}/${NBSP}${n}` : ''}</small>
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
                {lecture ? <b className="tag">{qq}</b> : <div className="dq">
                  <button aria-label={'Retirer un ' + nomDe(c)} onClick={() => changerDansDeck(i, dSec, -1)}><Icone n="minus" /></button>
                  <output>{qq}</output>
                  <button aria-label={'Ajouter un ' + nomDe(c)} onClick={() => changerDansDeck(i, dSec, 1)}><Icone n="plus" /></button>
                </div>}
              </div>
            </article>
          );
        }) : <div className="vd">{lecture ? 'Aucune carte ici.' : 'Vide. Touche « Ajouter » pour choisir des cartes.'}</div>}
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
      <MainDeDepart d={d} />
    </div>
  );
}

/** Chance d'avoir chaque coût dans la main de départ (4 cartes, avant mulligan) et tirage d'essai. */
function MainDeDepart({ d }) {
  const parId = useStore(s => s.parId);
  const [main, setMain] = useState(null);
  const { n, lignes } = chancesParCout(d, parId);
  if (n < TAILLE_MAIN) return null;
  const pc = p => Math.round(p * 100) + NBSP + '%';
  return (
    <>
      <h3><span>Main de départ</span> <small>{TAILLE_MAIN} cartes sur {n}, avant mulligan</small></h3>
      <div className="chances">
        {lignes.map(l => (
          <div key={l.cout}><span>Coût {l.cout}</span><span className="num mut">{l.k} {l.k > 1 ? 'cartes' : 'carte'}</span><b className="num">{pc(l.p)}</b></div>
        ))}
      </div>
      <div className="dlf" style={{ marginTop: 'var(--e3)' }}>
        <button className="btn" onClick={() => setMain(tirerMain(d, parId))}><Icone n="cards" />{main ? 'Tirer une autre main' : 'Tirer une main'}</button>
      </div>
      {main && <div className="tirage">{main.map((i, n) => (
        <article className="k" key={n}><div className="im"><Visuel carte={parId[i]} label={nomAffiche(parId[i])} onClick={() => majUi({ fiche: i })} /></div></article>
      ))}</div>}
    </>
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
              <button className="n" onClick={() => majUi({ fiche: id })}>{nomDe(c)}<small>{c.c}</small></button>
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

/* ---------- un deck ouvert (le sien, ou en lecture : pote, officiel, méta) ---------- */
function Deck({ id, d, lecture }) {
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
        <button className="ib dbk" aria-label="Retour aux decks" onClick={lecture ? () => majUi({ deckExt: null }) : fermerDeck}><Icone n="left" /></button>
        <details className="dmenu" open={menu} onToggle={e => setMenu(e.currentTarget.open)}>
          <summary className="ib" aria-label="Plus d’actions"><Icone n="more" /></summary>
          <div>
            <button onClick={() => { setMenu(false); setExporter(true); onglet('achats'); }}><Icone n="copy" />Copier la liste du deck</button>
            {!lecture && <button className="dgr" onClick={() => { setMenu(false); setConfirmer(true); }}><Icone n="del" />Supprimer le deck</button>}
          </div>
        </details>
        <div className="dttl">
          {lecture ? <b>{lecture.titre}</b>
            : <NomDeck valeur={d.name || ''} changer={v => modifierDeck(x => { x.name = v; })} />}
          <span>{lecture ? lecture.sous : l ? nomAffiche(l) : 'Choisis une légende'}</span>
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
      {dTab === 'cartes' && <CartesDuDeck d={d} lecture={!!lecture} />}
      {dTab === 'analyse' && <Analyse d={d} />}
      {dTab === 'achats' && <Achats d={d} exporter={exporter} />}
      <div className="dfoot">
        <div>
          <b className="num">{nbPrincipal(d)}{NBSP}/{NBSP}40</b>
          <button className={'lk ' + (echecs ? 'ko' : 'ok')} onClick={() => onglet('analyse')}>
            {echecs ? <><Icone n="x" />{echecs} {echecs > 1 ? 'règles' : 'règle'} à régler</> : <><Icone n="check" />Deck valide</>}
          </button>
          {lecture ? <button className="btn pri" onClick={() => copierDansMesDecks(d)}><Icone n="copy" />Copier</button>
            : <button className="btn pri" onClick={choisirCartes}><Icone n="plus" />Ajouter</button>}
        </div>
      </div>
    </div>
  );
}

export function Decks() {
  const id = useUi(s => s.deck), ext = useUi(s => s.deckExt), importer = useUi(s => s.importer);
  const d = useStore(s => id ? s.decks[id] : null);
  return (
    <>
      {id && d ? <Deck id={id} d={d} /> : ext ? <Deck id={'ext:' + ext.titre} d={ext.d} lecture={ext} /> : <ListeDecks />}
      {importer && <FenetreImport />}
    </>
  );
}
