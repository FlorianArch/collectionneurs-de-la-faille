import { Icone } from './Icone.jsx';

const ONGLETS = [
  ['cartes', 'Cartes', 'cards'],
  ['collection', 'Collection', 'lib'],
  ['decks', 'Decks', 'stack'],
  ['echanges', 'Échanges', 'swap'],
];

/** Barre du bas : icône « regular », « filled » sur l'onglet actif ; jamais de nombres. */
export function BarreOnglets({ vue }) {
  return (
    <nav className="tabbar" aria-label="Navigation">
      <div>
        {ONGLETS.map(([v, libelle, icone]) => (
          <a key={v} href={'#' + v} className={vue === v ? 'on' : undefined} aria-current={vue === v ? 'page' : undefined}>
            <Icone n={icone} className="r" />
            <Icone n={icone + '-f'} className="f" />
            <span>{libelle}</span>
          </a>
        ))}
      </div>
    </nav>
  );
}
