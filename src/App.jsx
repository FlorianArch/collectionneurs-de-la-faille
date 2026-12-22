import { lazy, Suspense, useEffect, useState } from 'react';
import { majUi, useUi } from './donnees/ui.js';
import { PlancheIcones } from './composants/Icone.jsx';
import { Entete } from './composants/Entete.jsx';
import { BarreOnglets } from './composants/BarreOnglets.jsx';
import { Toast } from './composants/Toast.jsx';
import { FicheCarte } from './composants/FicheCarte.jsx';
import { NomFrancais } from './composants/NomFrancais.jsx';
import { Compte } from './composants/Compte.jsx';
import { Notifications } from './composants/Notifications.jsx';
import { FenetreEchange } from './composants/FenetreEchange.jsx';
import { Cartes } from './ecrans/Cartes.jsx';
import { Collection } from './ecrans/Collection.jsx';
import { Decks } from './ecrans/Decks.jsx';
import { Echanges } from './ecrans/Echanges.jsx';
import { Galerie } from './ecrans/Galerie.jsx';

// chargé seulement à l'ouverture du scanner
const Scanner = lazy(() => import('./composants/Scanner.jsx'));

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
  useEffect(() => {
    // les styles dépendent de l'écran affiché (body[data-v=…])
    document.body.dataset.v = vue;
    // changer d'onglet ferme la fiche ; l'ajout au deck et l'ajout rapide ne valent que dans Cartes
    const p = { fiche: null, nomFr: null, scanner: false };
    if (vue !== 'cartes') { p.saisie = false; p.ajoutDeck = false; }
    majUi(p);
  }, [vue]);
  return vue;
}

export default function App() {
  const vue = useVue();
  const Ecran = VUES[vue];
  const scanner = useUi(s => s.scanner);
  return (
    <>
      <PlancheIcones />
      <Entete vue={vue} />
      <main>
        <section className="view on" id={'v-' + vue}><Ecran /></section>
      </main>
      {vue !== 'collection' && vue !== 'echanges' && (
        <footer id="foot" style={{ maxWidth: 1240, margin: 'auto', padding: '0 var(--e4) var(--e6)', fontSize: 'var(--t-legende)', color: 'var(--texte-3)' }}>
          Cartes et visuels : Riot Games. Prix : Cardmarket.
        </footer>
      )}
      <BarreOnglets vue={vue} />
      <Toast />
      {scanner && <Suspense fallback={null}><Scanner /></Suspense>}
      <FicheCarte />
      <NomFrancais />
      <FenetreEchange />
      <Compte />
      <Notifications />
    </>
  );
}

