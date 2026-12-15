# Consignes pour toute modification de l'appli

1. **Avant de modifier quoi que ce soit, lire `docs/RETOURS.md`** (toutes les critiques de Florian). Avant de pousser, revérifier chaque point de ce fichier sur le résultat.
2. Toute nouvelle critique ou demande de Florian s'ajoute à `docs/RETOURS.md`, dans la bonne rubrique, avec la date.
3. Thème : `theme.css` est la seule source des couleurs, rayons et polices (choix expliqués dans `docs/decisions/0001-theme.md`). `tools/check-tokens.sh` doit passer.
4. Vérifier le rendu sur téléphone (320 à 430 px de large) et sur ordinateur avant de pousser.
5. Les règles Firestore (`firestore.rules`) ne se déploient pas toutes seules : si elles changent, prévenir Florian qu'il doit les recoller dans la console Firebase.
