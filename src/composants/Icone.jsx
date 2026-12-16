import sprite from './icones.svg?raw';

/** Planche d'icônes Fluent, à poser une seule fois dans la page. */
export function PlancheIcones() {
  return <div dangerouslySetInnerHTML={{ __html: sprite }} />;
}

/** Icône Fluent par son nom (ex. « bell », « plus ») ; voir icones.svg. */
export function Icone({ n, className = 'i' }) {
  return <svg className={className} aria-hidden="true"><use href={`#i-${n}`} /></svg>;
}
