import { useStore, lire, fixerQuantite } from '../donnees/store.js';
import { toast } from '../donnees/ui.js';
import { Icone } from './Icone.jsx';

/** Ajoute ou retire des exemplaires d'une carte, avec « Annuler » dans le message. */
export function changerQuantite(id, pas) {
  const { pret, coll, parId } = lire();
  if (!pret) { toast('Ta collection se charge encore'); return; }
  const avant = coll[id] || 0;
  fixerQuantite(id, avant + pas);
  const apres = lire().coll[id] || 0;
  if (apres !== avant) toast(`${parId[id].n} : ${apres}`, () => fixerQuantite(id, avant));
}

/** Contrôle − quantité + d'une carte de sa collection. */
export function Quantite({ id }) {
  const q = useStore(s => s.coll[id] || 0);
  return (
    <div className={'qty' + (q ? ' has' : '')}>
      <button aria-label="Retirer un exemplaire" disabled={!q} onClick={() => changerQuantite(id, -1)}><Icone n="minus" /></button>
      <output aria-label="Possédées">{q}</output>
      <button aria-label="Ajouter un exemplaire" onClick={() => changerQuantite(id, 1)}><Icone n="plus" /></button>
    </div>
  );
}
