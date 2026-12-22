import { useCallback, useDeferredValue, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useStore } from '../donnees/store.js';
import { LIBELLES, NBSP, compte, sansAccents } from '../donnees/cartes.js';
import { Icone } from './Icone.jsx';

/* L'état de chaque album (extension, filtre, recherche, page) survit aux changements d'onglet. */
const memoire = {};
const etatInitial = (id, set) => memoire[id] ??= { set: set || 'OGN', f: null, q: '', recherche: false, gauche: 0, sig: '' };
/** Extension affichée par un album (OGN la première fois). */
export const extensionDe = id => memoire[id]?.set || 'OGN';

/** Colonnes et lignes qui tiennent dans la hauteur de l'écran (pas de défilement vertical). */
function geometrie(pages, extra, no5) {
  const w = Math.min(innerWidth, 1240) - 24;
  const haut = pages.getBoundingClientRect().top + scrollY;
  const barre = document.querySelector('.tabbar')?.offsetHeight || 72;
  const dispo = innerHeight - haut - 64 - extra - barre;
  const lignes = cols => { const h = (w - (cols - 1) * 6) / cols * 1039 / 744; return Math.max(1, Math.floor((dispo + 6) / (h + 6))); };
  let cols = w < 520 ? 4 : w < 900 ? 6 : 8, rows = lignes(cols);
  if (rows < 3 && cols === 4 && !no5) { cols = 5; rows = lignes(5); }
  while (rows < 2 && cols < 14) { cols++; rows = lignes(cols); }
  return { cols, rows: Math.max(rows, 1) };
}

/**
 * Album paginé par extension : cartes manquantes grisées, pages qu'on fait glisser.
 * id : nom de l'album (sa mémoire) ; qte(id) : quantité pour la progression ;
 * filtres : [[clé, libellé, test(c)], …] ; vides : { clé: message } ; carte(c) : rendu d'une carte ;
 * total : texte à droite ; extra : hauteur réservée en bas ; setInitial : extension à ouvrir la première fois.
 */
export function Album({ id, qte, filtres, vides = {}, carte, total, extra = 0, no5, setInitial }) {
  const cartes = useStore(s => s.cartes);
  const [st, setSt] = useState(() => etatInitial(id, setInitial));
  const maj = p => setSt(s => (memoire[id] = { ...s, ...p }));
  useEffect(() => { if (setInitial && setInitial !== st.set) maj({ set: setInitial }); }, [setInitial]);

  const f = filtres.some(x => x[0] === st.f) ? st.f : filtres[0][0];
  const q = useDeferredValue(sansAccents(st.q));
  const test = filtres.find(x => x[0] === f)[2];
  const base = cartes.filter(c => c.set === st.set && !c.v);
  const possedees = base.filter(c => qte(c.i)).length;
  const pc = base.length ? Math.round(possedees / base.length * 100) : 0;
  const liste = q ? cartes.filter(c => test(c) && c._s.includes(q)) : cartes.filter(c => c.set === st.set && test(c));

  const pages = useRef(null);
  const [geo, setGeo] = useState({ cols: 4, rows: 4 });
  const mesurer = useCallback(() => { if (pages.current) setGeo(geometrie(pages.current, extra, no5)); }, [extra, no5]);
  useLayoutEffect(() => { mesurer(); }, [mesurer, cartes.length]);
  useEffect(() => {
    let h;
    const f = () => { clearTimeout(h); h = setTimeout(mesurer, 200); };
    addEventListener('resize', f);
    return () => { removeEventListener('resize', f); clearTimeout(h); };
  }, [mesurer]);

  const parPage = geo.cols * geo.rows, nbPages = Math.max(1, Math.ceil(liste.length / parPage));
  const sig = st.set + f + geo.cols + geo.rows + q;
  const [page, setPage] = useState(0);
  // même extension et même découpage : on revient à la page quittée ; sinon première page
  useLayoutEffect(() => {
    const el = pages.current;
    if (!el) return;
    el.scrollLeft = sig === memoire[id].sig ? memoire[id].gauche : 0;
    memoire[id].sig = sig;
    setPage(Math.round(el.scrollLeft / (el.clientWidth || 1)));
  }, [sig]);
  const auDefilement = () => {
    const el = pages.current;
    memoire[id].gauche = el.scrollLeft;
    setPage(Math.round(el.scrollLeft / (el.clientWidth || 1)));
  };
  const tourner = sens => pages.current.scrollBy({ left: sens * pages.current.clientWidth, behavior: 'smooth' });

  const champ = useRef(null);
  useEffect(() => { if (st.recherche) champ.current?.focus(); }, [st.recherche]);

  return (
    <>
      <div className="alb-h" data-s={st.recherche ? '1' : undefined}>
        <div className="asr">
          <Icone n="search" />
          <input ref={champ} type="search" placeholder="Rechercher une carte" aria-label="Rechercher une carte" autoComplete="off"
            value={st.q} onChange={e => maj({ q: e.target.value })} />
          <button className="ib" aria-label="Fermer la recherche" onClick={() => maj({ recherche: false, q: '' })}><Icone n="x" /></button>
        </div>
        <label className="setpick">
          <span>{LIBELLES.S[st.set]}</span><Icone n="left" />
          <select aria-label="Extension" value={st.set} onChange={e => maj({ set: e.target.value })}>
            {Object.entries(LIBELLES.S).map(([k, v]) => {
              const tout = cartes.filter(c => c.set === k && !c.v);
              return <option key={k} value={k}>{v} ({tout.filter(c => qte(c.i)).length}/{tout.length})</option>;
            })}
          </select>
        </label>
        <span className="num mut">{possedees}{NBSP}/{NBSP}{base.length} · {pc}{NBSP}%</span>
        <button className="ib asb" aria-label="Rechercher" onClick={() => maj({ recherche: true })}><Icone n="search" /></button>
      </div>
      <div className="alb-bar"><i style={{ width: pc + '%' }} /></div>
      <div className="alb-f">
        <div className="seg" role="group" aria-label="Afficher">
          {filtres.map(([k, l]) => <button key={k} aria-pressed={k === f} onClick={() => maj({ f: k })}>{l}</button>)}
        </div>
        <span className="num mut">{q ? compte(liste.length, 'carte trouvée', 'cartes trouvées') : total || ''}</span>
      </div>
      <div className="pages" ref={pages} onScroll={auDefilement} style={{ '--ac': geo.cols }}>
        {liste.length
          ? Array.from({ length: nbPages }, (_, i) => (
            <div className="page" key={i}>{liste.slice(i * parPage, (i + 1) * parPage).map(carte)}</div>
          ))
          : <div className="page" style={{ display: 'block' }}><div className="vide">{q ? 'Aucune carte ne correspond.' : vides[f] || 'Aucune carte.'}</div></div>}
      </div>
      <div className="alb-n">
        <button className="ib" aria-label="Page précédente" hidden={nbPages < 2} disabled={page <= 0} onClick={() => tourner(-1)}><Icone n="left" /></button>
        <span className="num mut">{nbPages > 1 ? `Page ${Math.min(page, nbPages - 1) + 1}${NBSP}/${NBSP}${nbPages}` : ''}</span>
        <button className="ib" aria-label="Page suivante" hidden={nbPages < 2} disabled={page >= nbPages - 1} onClick={() => tourner(1)}><svg className="i" style={{ transform: 'scaleX(-1)' }} aria-hidden="true"><use href="#i-left" /></svg></button>
      </div>
    </>
  );
}
