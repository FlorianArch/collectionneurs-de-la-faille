import { useStore } from '../donnees/store.js';
import { majUi } from '../donnees/ui.js';
import { nomAffiche, prix, prixFoil, NBSP } from '../donnees/cartes.js';
import { Icone } from '../composants/Icone.jsx';
import { Album } from '../composants/Album.jsx';
import { Visuel } from '../composants/Visuel.jsx';

/** Le classeur : progression par extension, cartes manquantes grisées. */
export function Collection() {
  const coll = useStore(s => s.coll), foils = useStore(s => s.foils), parId = useStore(s => s.parId), cartes = useStore(s => s.cartes);
  if (!cartes.length) return null;
  const qte = i => coll[i] || 0;
  const ids = Object.keys(coll).filter(i => parId[i] && coll[i] > 0);
  const tot = ids.reduce((a, i) => a + coll[i], 0);
  // les foils comptent au prix foil quand Cardmarket en a un
  const valeur = ids.reduce((a, i) => {
    const f = foils[i] || 0;
    return a + (prix(parId[i]) || 0) * (coll[i] - f) + (prixFoil(parId[i]) || 0) * f;
  }, 0);
  return (
    <Album id="a" qte={qte}
      total={tot ? `${tot} ${tot > 1 ? 'cartes' : 'carte'} · ${Math.round(valeur).toLocaleString('fr-FR')}${NBSP}€` : ''}
      filtres={[['all', 'Toutes', () => true], ['own', 'Possédées', c => qte(c.i)], ['miss', 'Manquantes', c => !qte(c.i)]]}
      vides={{ miss: 'Extension complète.', own: <>Aucune carte de cette extension. <a className="btn pri" href="#cartes">Ajouter des cartes</a></> }}
      carte={c => {
        const q = qte(c.i), f = foils[c.i] || 0;
        return (
          <article className={'k' + (q ? '' : ' no')} key={c.i}>
            <div className="im">
              <Visuel carte={c} label={nomAffiche(c) + (q ? ', ' + q : '') + (f ? `, dont ${f} foil` : '')} onClick={() => majUi({ fiche: c.i })} />
              {q > 0 && <b className="tag">{q}{f > 0 && <Icone n="spark" />}</b>}
            </div>
          </article>
        );
      }} />
  );
}
