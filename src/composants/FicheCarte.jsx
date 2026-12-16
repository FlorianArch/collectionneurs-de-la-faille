import { Fragment } from 'react';
import { useStore } from '../donnees/store.js';
import { useUi, majUi } from '../donnees/ui.js';
import { LIBELLES, cle, nomAffiche, euros, lienCardmarket, couleurDomaine, DATE_PRIX, NBSP } from '../donnees/cartes.js';
import { ajouterAuDeck } from '../donnees/actionsDecks.js';
import { Fenetre } from './Fenetre.jsx';
import { Visuel } from './Visuel.jsx';
import { Quantite } from './Quantite.jsx';
import { Icone } from './Icone.jsx';

/** Texte de règles : [mot-clé], symboles :rb_…: (puissance, épuiser, énergie, runes). */
function TexteRegles({ texte }) {
  if (!texte) return 'Pas de texte.';
  const morceaux = [], re = /\[([^\]]+)\]|:rb_might:|:rb_exhaust:|:rb_rune_rainbow:|:rb_energy_(\d+):|:rb_rune_(\w+):|:rb_\w+:/g;
  let i = 0, m, k = 0;
  while ((m = re.exec(texte))) {
    if (m.index > i) morceaux.push(texte.slice(i, m.index));
    const t = m[0];
    if (m[1]) morceaux.push(<span key={k++} className="kw">{m[1]}</span>);
    else if (t === ':rb_might:') morceaux.push(<span key={k++} className="kw">puissance</span>);
    else if (t === ':rb_exhaust:') morceaux.push(<span key={k++} className="kw">Épuiser</span>);
    else if (t === ':rb_rune_rainbow:') morceaux.push(<span key={k++} className="kw">rune au choix</span>);
    else if (m[2]) morceaux.push(<span key={k++} className="kw">{m[2]}</span>);
    else if (m[3]) morceaux.push(<i key={k++} className="rd" style={{ background: couleurDomaine(m[3]) }} title={'Rune ' + (LIBELLES.D[m[3]] || m[3])} />);
    i = re.lastIndex;
  }
  if (i < texte.length) morceaux.push(texte.slice(i));
  return morceaux;
}

/** « Chez tes potes : Léa ×2, Max ×1 » (toutes versions de la carte). */
function ChezLesPotes({ carte }) {
  const potes = useStore(s => s.potes), parId = useStore(s => s.parId);
  const k = cle(carte);
  const L = Object.values(potes).map(f => {
    const q = Object.entries(f.coll).reduce((a, [i, n]) => a + (parId[i] && cle(parId[i]) === k ? n : 0), 0);
    return q ? `${f.name} ×${q}` : '';
  }).filter(Boolean);
  return L.length ? <div className="note">Chez tes potes{NBSP}: {L.join(', ')}</div> : null;
}

export function FicheCarte() {
  const id = useUi(s => s.fiche);
  const c = useStore(s => s.parId[id]);
  const cartes = useStore(s => s.cartes), membre = useStore(s => s.membre);
  const deckOuvert = useUi(s => s.deck);
  if (!id || !c) return null;
  const x = LIBELLES, fermer = () => majUi({ fiche: null });
  const variantes = cartes.filter(v => v !== c && cle(v) === cle(c));
  const kv = [
    ['Type', [x.T[c.t] || c.t, ...(c.st || []).filter(s => s !== 'basic').map(s => x.sup[s] || s)].join(', ')],
    ['Coût', c.e], ['Puissance', c.m], ['Bonus de puissance', c.mb != null ? '+' + c.mb : null], ['Essence runique', c.p],
    ['Domaine', c.d.map(d => x.D[d] || d).join(' et ')], ['Étiquettes', (c.g || []).join(', ')],
    ['Rareté', x.R[c.r] || c.r], ['Extension', x.S[c.set] || c.set], ['Numéro', c.c], ['Artiste', c.a],
  ].filter(r => r[1] != null && r[1] !== '');
  const px = c.px || {};
  const prixL = [['Tendance', px.trend], ['Prix le plus bas', px.low], ['Moyenne 30 jours', px.avg30], ['Tendance foil', px.trendFoil]].filter(r => r[1] != null);
  const ajoutPossible = deckOuvert && c.t !== 'legend' && c.t !== 'token';

  return (
    <Fenetre titre={c.n} onFermer={fermer} contenu="dl">
      <Visuel key={c.i} carte={c} label={nomAffiche(c)} immediat />
      <div style={{ display: 'grid', gap: 'var(--e5)', alignContent: 'start' }}>
        {c.s && <div><div className="sub">{c.s}</div></div>}
        <div className="tx"><TexteRegles texte={c.x} /></div>
        <div className="dlf">
          <span>Possédées</span><Quantite id={c.i} />
          {ajoutPossible && <button className="btn pri" onClick={() => ajouterAuDeck(c.i)}><Icone n="plus" />Ajouter au deck</button>}
        </div>
        <div>
          <h3>Cardmarket <small style={{ font: '400 var(--t-legende) var(--f-texte)', color: 'var(--texte-3)' }}>{DATE_PRIX}</small></h3>
          {prixL.length
            ? <dl className="kv">{prixL.map(([k, v]) => <Fragment key={k}><dt>{k}</dt><dd>{euros(v)}</dd></Fragment>)}</dl>
            : <div className="note">Pas de cote.</div>}
          <div className="dlf" style={{ marginTop: 'var(--e3)' }}>
            <a className="btn" href={lienCardmarket(c, false)} target="_blank" rel="noopener"><Icone n="ext" />Acheter sur Cardmarket</a>
            <a className="btn ter" href={lienCardmarket(c, true)} target="_blank" rel="noopener">En français</a>
          </div>
        </div>
        <dl className="kv">{kv.map(([k, v]) => <Fragment key={k}><dt>{k}</dt><dd>{v}</dd></Fragment>)}</dl>
        {membre && <ChezLesPotes carte={c} />}
        {variantes.length > 0 && (
          <div className="note">Autres versions{NBSP}: {variantes.map((v, n) => (
            <Fragment key={v.i}>{n > 0 && ', '}<a href="#" onClick={e => { e.preventDefault(); majUi({ fiche: v.i }); }}>{v.c}</a></Fragment>
          ))}</div>
        )}
      </div>
    </Fenetre>
  );
}

export const ouvrirFiche = id => majUi({ fiche: id });
