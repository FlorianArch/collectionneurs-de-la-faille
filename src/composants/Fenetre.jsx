import { useEffect, useRef } from 'react';
import { Icone } from './Icone.jsx';

/* Fond bloqué tant qu'une fenêtre est ouverte (iOS compris), position de défilement rendue à la fermeture. */
let ouvertes = 0, yAvant = 0;
function bloquerFond(n) {
  const avant = ouvertes;
  ouvertes += n;
  if (avant === 0 && ouvertes > 0) {
    yAvant = scrollY;
    document.documentElement.classList.add('modal');
    document.body.style.cssText = `position:fixed;top:-${yAvant}px;left:0;right:0`;
  } else if (avant > 0 && ouvertes === 0) {
    document.documentElement.classList.remove('modal');
    document.body.style.cssText = '';
    scrollTo(0, yAvant);
  }
}

/**
 * Fenêtre modale : en-tête fixe avec la croix, contenu qui défile dessous, fond bloqué.
 * entete remplace le titre (ex. bouton retour + titre) ; actions : boutons posés avant la croix ;
 * largeur en px ; contenu : classe en plus sur la zone qui défile ; pied : barre fixe sous le contenu.
 */
export function Fenetre({ titre, entete, actions, onFermer, largeur, contenu, pied, children }) {
  const ref = useRef(null);
  useEffect(() => {
    const d = ref.current;
    if (!d.open) d.showModal();
    d.focus(); // focus sur la fenêtre, pas sur son premier bouton (pas de cadre à l'ouverture)
    bloquerFond(1);
    return () => bloquerFond(-1);
  }, []);
  return (
    <dialog ref={ref} tabIndex={-1} onCancel={e => { e.preventDefault(); onFermer(); }} style={largeur ? { width: `min(${largeur}px,96vw)` } : undefined}>
      <div className="ab">
        <div className="dh">
          {entete ?? <h2>{titre}</h2>}
          {actions ? <div className="dha">{actions}<button className="btn ter" aria-label="Fermer" onClick={onFermer}><Icone n="x" /></button></div>
            : <button className="btn ter" aria-label="Fermer" onClick={onFermer}><Icone n="x" /></button>}
        </div>
        <div className={'dsc' + (contenu ? ' ' + contenu : '')}>{children}</div>
        {pied && <div className="dpied">{pied}</div>}
      </div>
    </dialog>
  );
}
