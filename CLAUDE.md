# Consignes pour toute modification de l'appli

1. **Avant de modifier quoi que ce soit, lire `docs/RETOURS.md`** (toutes les critiques de Florian). Avant de pousser, revérifier chaque point de ce fichier sur le résultat.
2. Quand Florian fait de nouvelles critiques ou demandes, **lui demander s'il faut les ajouter à `docs/RETOURS.md`** (en lui listant les points proposés). N'ajouter que ce qu'il valide, dans la bonne rubrique, avec la date.
3. **Versionnage (X.Y.Z, bêta tant que X = 0).** À chaque push, proposer à Florian de changer de version ou non, avec le niveau conseillé :
   - Z (correctif) : bug corrigé, retouche visuelle ;
   - Y (évolution) : nouvelle fonction ou changement visible d'un écran ;
   - X : sortie de bêta ou refonte.
   Si la version change : mettre à jour `APP_VERSION` dans `src/donnees/config.js` et ajouter en tête de `public/notes.json` la note de patch (date, liste courte en français, sans jargon). Les utilisateurs reçoivent alors une notification avec un lien vers la note.
4. Thème : `theme.css` est la seule source des couleurs, rayons et polices (choix expliqués dans `docs/decisions/0001-theme.md`). `tools/check-tokens.sh` doit passer.
5. Vérifier le rendu sur téléphone (320 à 430 px de large) et sur ordinateur avant de pousser.
6. Les règles Firestore (`firestore.rules`) ne se déploient pas toutes seules : si elles changent, prévenir Florian qu'il doit les recoller dans la console Firebase.
7. **Migration React en cours (branche `react`)** : suivre `docs/decisions/0002-react.md` et cocher `docs/RECETTE-REACT.md`. Travailler avec `npm install` puis `npm run dev` ; `npm run build` doit passer. L'ancienne page reste dans `legacy/index.html` comme référence à porter, elle n'est plus mise en ligne.
