import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '../theme.css';
import './styles/app.css';
import App from './App.jsx';
import { ecrire } from './donnees/store.js';
import { chargerCartes } from './donnees/cartes.js';
import { connecter } from './donnees/firebase.js';
import { chargerNotes, chargerVersionDD } from './donnees/notifications.js';

createRoot(document.getElementById('app')).render(<StrictMode><App /></StrictMode>);

chargerNotes();
chargerVersionDD();
chargerCartes(ko => ecrire({ progression: ko }))
  .then(({ cartes, parId }) => { ecrire({ cartes, parId, statut: 'conn' }); connecter(); })
  .catch(e => { console.error(e); ecrire({ statut: 'nocards' }); });
