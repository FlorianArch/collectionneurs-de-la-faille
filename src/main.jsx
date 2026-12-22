import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '../theme.css';
import './styles/app.css';
import App from './App.jsx';
import { ecrire } from './donnees/store.js';
import { chargerCartes } from './donnees/cartes.js';
import { connecter } from './donnees/firebase.js';
import { chargerTraductions, suivreNoms } from './donnees/noms.js';
import { chargerNotes, chargerVersionDD } from './donnees/notifications.js';

createRoot(document.getElementById('app')).render(<StrictMode><App /></StrictMode>);

chargerNotes();
chargerVersionDD();
suivreNoms();
Promise.all([chargerCartes(ko => ecrire({ progression: ko })), chargerTraductions()])
  .then(([{ cartes, parId }]) => { ecrire({ cartes, parId, statut: 'conn' }); connecter(); })
  .catch(e => { console.error(e); ecrire({ statut: 'nocards' }); });
