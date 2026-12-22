// Configuration Firebase de l'appli (console Firebase, Paramètres du projet, Vos applications).
// Ces valeurs ne sont pas secrètes : la sécurité vient des règles (firestore.rules).
export const FIREBASE_CONFIG = {
  apiKey: 'AIzaSyDIHsIquvqk7OnfggQYI05pdckvpYjGeus',
  // Sur Firebase Hosting, la connexion passe par le même domaine que le site (plus fiable sur Safari).
  authDomain: /\.(web\.app|firebaseapp\.com)$/.test(location.hostname) ? location.hostname : 'collectionneurs-de-la-faille.firebaseapp.com',
  projectId: 'collectionneurs-de-la-faille',
  storageBucket: 'collectionneurs-de-la-faille.firebasestorage.app',
  messagingSenderId: '808216483031',
  appId: '1:808216483031:web:1175a88a305c19e3120c92',
};

// Version affichée et notes de patch (public/notes.json). Voir CLAUDE.md pour le versionnage.
export const APP_VERSION = '0.5.0';
