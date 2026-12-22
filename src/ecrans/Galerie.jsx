import { Icone } from '../composants/Icone.jsx';
import { Langues } from '../composants/Langues.jsx';

const COULEURS = 'fond surface surface-2 trait trait-fort texte texte-2 texte-3 accent accent-fond ok alerte erreur info'.split(' ');

/** Galerie des composants (#galerie) : page de référence du thème (docs/decisions/0001-theme.md). */
export function Galerie() {
  return (
    <>
      <h2 style={{ fontSize: 'var(--t-page)', marginBottom: 'var(--e5)' }}>Galerie des composants</h2>
      <div className="gal">
        <div>
          <h3>Couleurs</h3>
          <div className="rowb">{COULEURS.map(v => <span key={v} className="badge"><i className="dot" style={{ background: `var(--${v})` }} />{v}</span>)}</div>
        </div>
        <div>
          <h3>Textes</h3>
          <div style={{ font: '700 var(--t-page) var(--f-titre)' }}>Titre de page</div>
          <div style={{ font: '700 var(--t-titre) var(--f-titre)' }}>Titre</div>
          <div style={{ fontSize: 'var(--t-sous-titre)' }}>Sous-titre</div>
          <div>Texte courant</div>
          <div style={{ fontSize: 'var(--t-legende)', color: 'var(--texte-2)' }}>Légende</div>
        </div>
        <div>
          <h3>Boutons</h3>
          <div className="rowb">
            <button className="btn pri">Principal</button><button className="btn">Secondaire</button><button className="btn ter">Tertiaire</button>
            <button className="btn dgr">Supprimer</button><button className="btn" disabled>Désactivé</button>
          </div>
        </div>
        <div style={{ maxWidth: 360 }}>
          <h3>Champ avec erreur</h3>
          <label className="lbl">Nom du deck<input defaultValue="" style={{ borderColor: 'var(--erreur)' }} /></label>
          <div className="err"><i className="dot" />Donne un nom au deck.</div>
        </div>
        <div>
          <h3>Tableau et jauge</h3>
          <table><thead><tr><th>Extension</th><th className="r">Possédées</th><th>Progression</th></tr></thead>
            <tbody><tr><td>Origins</td><td className="r">42</td><td><div className="jauge"><i><u style={{ width: '14%' }} /></i><em>14 %</em></div></td></tr></tbody></table>
        </div>
        <div>
          <h3>Statuts et quantités</h3>
          <div className="rowb">
            <span className="badge"><i className="dot" style={{ background: 'var(--ok)' }} />Valide</span>
            <span className="badge"><i className="dot" style={{ background: 'var(--erreur)' }} />Incomplet</span>
            <div className="qty has"><button><Icone n="minus" /></button><output>2</output><button><Icone n="plus" /></button></div>
          </div>
        </div>
        <div>
          <h3>Langue des noms</h3>
          <Langues />
        </div>
        <div>
          <h3>États</h3>
          <div className="grid" style={{ maxWidth: 520 }}>
            <div className="sq" />
            <div className="vide" style={{ gridColumn: 'auto' }}>Aucune carte ne correspond.<button className="btn ter">Effacer les filtres</button></div>
          </div>
        </div>
      </div>
    </>
  );
}
