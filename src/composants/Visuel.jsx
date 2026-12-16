import { useEffect, useRef, useState } from 'react';
import { fondCarte } from '../donnees/cartes.js';

/* Un seul observateur pour toutes les cartes : le visuel n'est chargé qu'à l'approche de l'écran,
   puis il reste chargé (la carte garde son état tant qu'elle est affichée : rien ne clignote). */
const rappels = new WeakMap();
let obs = null;
function observer(el, f) {
  obs ??= new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { rappels.get(e.target)?.(); obs.unobserve(e.target); rappels.delete(e.target); }
  }), { rootMargin: '400px' });
  rappels.set(el, f);
  obs.observe(el);
  return () => { obs.unobserve(el); rappels.delete(el); };
}

/**
 * Visuel d'une carte (planche de 100 visuels). Bouton si onClick, sinon simple bloc.
 * immediat : pas d'attente (fiche de carte, petites grilles).
 */
export function Visuel({ carte, onClick, label, immediat, children, as, ...reste }) {
  const ref = useRef(null);
  const [vu, setVu] = useState(!!immediat);
  useEffect(() => { if (!vu && ref.current) return observer(ref.current, () => setVu(true)); }, [vu]);
  const style = vu ? { background: fondCarte(carte), backgroundSize: '1000% 1000%' } : undefined;
  const Balise = as || (onClick ? 'button' : 'div');
  return (
    <Balise ref={ref} className="vis" style={style} onClick={onClick} aria-label={label}
      role={Balise === 'div' || Balise === 'i' ? (label ? 'img' : undefined) : undefined} {...reste}>
      {children}
    </Balise>
  );
}
