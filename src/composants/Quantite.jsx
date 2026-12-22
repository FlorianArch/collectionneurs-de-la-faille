import { useStore, lire, fixerQuantite, fixerFoils } from '../donnees/store.js';
import { toast } from '../donnees/ui.js';
import { nomDe } from '../donnees/cartes.js';
import { Icone } from './Icone.jsx';

/** Ajoute ou retire des exemplaires d'une carte, avec « Annuler » dans le message. */
export function changerQuantite(id, pas) {
  const { pret, coll, parId } = lire();
  if (!pret) { toast('Ta collection se charge encore'); return; }
  const avant = coll[id] || 0;
  fixerQuantite(id, avant + pas);
  const apres = lire().coll[id] || 0;
  if (apres !== avant) toast(`${nomDe(parId[id])} : ${apres}`, () => fixerQuantite(id, avant));
}

/** Contrôle − foils + : combien des exemplaires possédés sont foil. */
export function QuantiteFoil({ id }) {
  const q = useStore(s => s.coll[id] || 0), f = useStore(s => s.foils[id] || 0);
  const changer = pas => {
    if (!lire().pret) { toast('Ta collection se charge encore'); return; }
    fixerFoils(id, f + pas);
  };
  return (
    <div className={'qty' + (f ? ' has' : '')}>
      <button aria-label="Retirer un foil" disabled={!f} onClick={() => changer(-1)}><Icone n="minus" /></button>
      <output aria-label="Dont foil">{f}</output>
      <button aria-label="Ajouter un foil" disabled={f >= q} onClick={() => changer(1)}><Icone n="plus" /></button>
    </div>
  );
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
