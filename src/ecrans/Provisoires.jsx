// Écrans provisoires de la phase 1 : ils montrent seulement que les données arrivent.
// Chacun sera remplacé par son vrai écran en phase 2 (voir docs/decisions/0002-react.md).
import { useStore } from '../donnees/store.js';
import { compte } from '../donnees/cartes.js';

const Vide = ({ children }) => <div className="vide">{children}</div>;

export function Cartes() {
  const n = useStore(s => s.cartes.length), statut = useStore(s => s.statut);
  if (statut === 'nocards') return <Vide>Les cartes n’ont pas pu être chargées. Vérifie ta connexion puis recharge la page.</Vide>;
  return <Vide>{n ? compte(n, 'carte', 'cartes') : 'Chargement des cartes'}</Vide>;
}

export function Collection() {
  const coll = useStore(s => s.coll), pret = useStore(s => s.pret);
  const total = Object.values(coll).reduce((a, b) => a + b, 0);
  if (!pret) return <Vide>Chargement</Vide>;
  if (!total) return <Vide>Ta collection est vide.</Vide>;
  return <Vide>{compte(Object.keys(coll).length, 'carte différente', 'cartes différentes')}, {compte(total, 'exemplaire', 'exemplaires')}</Vide>;
}

export function Decks() {
  const n = useStore(s => Object.keys(s.decks).length), pret = useStore(s => s.pret);
  return <Vide>{pret ? (n ? compte(n, 'deck', 'decks') : 'Tu n’as pas encore de deck.') : 'Chargement'}</Vide>;
}

export function Echanges() {
  const user = useStore(s => s.user), membre = useStore(s => s.membre);
  const potes = useStore(s => Object.keys(s.potes).length), echanges = useStore(s => Object.keys(s.echanges).length);
  if (!user) return <Vide>Connecte-toi pour voir les collections du groupe.</Vide>;
  if (!membre) return <Vide>Rejoins le groupe avec son code pour échanger.</Vide>;
  return <Vide>{compte(potes, 'pote', 'potes')} · {compte(echanges, 'échange', 'échanges')}</Vide>;
}

export function Galerie() {
  return <Vide>Galerie des composants</Vide>;
}
