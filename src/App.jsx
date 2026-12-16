import { useEffect, useState } from 'react';
import { PlancheIcones } from './composants/Icone.jsx';
import { Entete } from './composants/Entete.jsx';
import { BarreOnglets } from './composants/BarreOnglets.jsx';
import { Cartes, Collection, Decks, Echanges, Galerie } from './ecrans/Provisoires.jsx';

const VUES = { cartes: Cartes, collection: Collection, decks: Decks, echanges: Echanges, galerie: Galerie };

/** Onglet courant, lu dans l'ancre de l'adresse (#cartes, #collection…), comme l'ancienne page. */
function useVue() {
  const lireVue = () => { const v = (location.hash || '#cartes').slice(1); return VUES[v] ? v : 'cartes'; };
  const [vue, setVue] = useState(lireVue);
  useEffect(() => {
    const f = () => setVue(lireVue());
    addEventListener('hashchange', f);
    return () => removeEventListener('hashchange', f);
  }, []);
  // les styles dépendent de l'écran affiché (body[data-v=…])
  useEffect(() => { document.body.dataset.v = vue; }, [vue]);
  return vue;
}

export default function App() {
  const vue = useVue();
  const [saisie, setSaisie] = useState(false);
  useEffect(() => { if (vue !== 'cartes') setSaisie(false); }, [vue]);
  const Ecran = VUES[vue];

  return (
    <>
      <PlancheIcones />
      <Entete vue={vue} saisie={saisie} basculerSaisie={() => setSaisie(x => !x)} enAjoutDeck={false} />
      <main>
        <section className="view on" id={'v-' + vue}>
          <Ecran />
        </section>
      </main>
      <BarreOnglets vue={vue} />
    </>
  );
}
