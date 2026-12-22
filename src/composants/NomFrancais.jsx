import { useState } from 'react';
import { useStore, lire, enregistrerNom } from '../donnees/store.js';
import { useUi, majUi, toast } from '../donnees/ui.js';
import { NBSP } from '../donnees/cartes.js';
import { Fenetre } from './Fenetre.jsx';
import { Visuel } from './Visuel.jsx';
import { Icone } from './Icone.jsx';

const propre = t => t.replace(/\s+/g, ' ').replace(/'/g, '’').trim();

/** Nom français d'une carte : à valider au premier scan, ou à corriger depuis la fiche. */
export function NomFrancais() {
  const demande = useUi(s => s.nomFr);
  const carte = useStore(s => demande && s.parId[demande.id]);
  return carte ? <Formulaire key={demande.id} carte={carte} scan={demande.scan} /> : null;
}

function Formulaire({ carte: c, scan }) {
  const [n, setN] = useState(c.nf), [s, setS] = useState(c.sf);
  const finir = () => majUi(scan ? { nomFr: null, fiche: c.i } : { nomFr: null });
  const complet = propre(n) && (!c.s || propre(s));
  const valider = e => {
    e.preventDefault();
    if (!complet) return;
    if (!lire().pret) { toast('Tes données se chargent encore'); return; }
    enregistrerNom(c.i, { n: propre(n), s: c.s ? propre(s) : '' });
    toast('Nom français enregistré');
    finir();
  };
  return (
    <Fenetre titre="Nom français" onFermer={() => majUi({ nomFr: null })} largeur={420}>
      <form className="nomfr" onSubmit={valider}>
        <div className="nomfr-c">
          <Visuel carte={c} immediat />
          <div>{scan && <b>Est-ce le nom imprimé sur ta carte{NBSP}?</b>}<span className="en">{c.n}{c.s && ', ' + c.s}</span></div>
        </div>
        <label className="lbl">Nom<input value={n} maxLength={80} autoComplete="off" onChange={e => setN(e.target.value)} /></label>
        {c.s && <label className="lbl">Sous-titre<input value={s} maxLength={80} autoComplete="off" onChange={e => setS(e.target.value)} /></label>}
        <div className="dlf">
          <button className="btn pri" disabled={!complet}><Icone n="check" />Valider</button>
          {scan && <button type="button" className="btn ter" onClick={finir}>Ma carte est en anglais</button>}
        </div>
      </form>
    </Fenetre>
  );
}
