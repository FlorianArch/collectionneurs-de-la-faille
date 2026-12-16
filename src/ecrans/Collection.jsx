import { useStore } from '../donnees/store.js';
import { majUi } from '../donnees/ui.js';
import { nomAffiche, prix, NBSP } from '../donnees/cartes.js';
import { Album } from '../composants/Album.jsx';
import { Visuel } from '../composants/Visuel.jsx';

/** Le classeur : progression par extension, cartes manquantes grisées. */
export function Collection() {
  const coll = useStore(s => s.coll), parId = useStore(s => s.parId), cartes = useStore(s => s.cartes);
  if (!cartes.length) return null;
  const qte = i => coll[i] || 0;
  const ids = Object.keys(coll).filter(i => parId[i] && coll[i] > 0);
  const tot = ids.reduce((a, i) => a + coll[i], 0);
  const valeur = ids.reduce((a, i) => a + (prix(parId[i]) || 0) * coll[i], 0);
  return (
    <Album id="a" qte={qte}
      total={tot ? `${tot} ${tot > 1 ? 'cartes' : 'carte'} · ${Math.round(valeur).toLocaleString('fr-FR')}${NBSP}€` : ''}
      filtres={[['all', 'Toutes', () => true], ['own', 'Possédées', c => qte(c.i)], ['miss', 'Manquantes', c => !qte(c.i)]]}
      vides={{ miss: 'Extension complète.', own: <>Aucune carte de cette extension. <a className="btn pri" href="#cartes">Ajouter des cartes</a></> }}
      carte={c => {
        const q = qte(c.i);
        return (
          <article className={'k' + (q ? '' : ' no')} key={c.i}>
            <div className="im">
              <Visuel carte={c} label={nomAffiche(c) + (q ? ', ' + q : '')} onClick={() => majUi({ fiche: c.i })} />
              {q > 0 && <b className="tag">{q}</b>}
            </div>
          </article>
        );
      }} />
  );
}
