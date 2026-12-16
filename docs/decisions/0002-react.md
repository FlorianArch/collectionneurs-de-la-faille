# 0002 : Passage à React + Vite

Date : 2026-12-16 · Statut : accepté, fait (en ligne depuis le 16/12/2026)

## Contexte
L'appli tient dans un seul `index.html` de 144 Ko : environ 640 lignes de JavaScript très compactes, une trentaine de variables globales (`coll`, `decks`, `friends`, `TRADES`…) et une dizaine de fonctions `render*` qui réécrivent des blocs entiers avec `innerHTML`. Neuf écouteurs Firestore déclenchent ces fonctions selon l'onglet affiché.
Ce fonctionnement a suffi pour la bêta, mais :
- tout réécrire fait recharger les images et sauter les listes, ce qui va contre la règle « rien ne doit clignoter » ;
- chaque nouvelle donnée en temps réel doit penser à rafraîchir les bons écrans, et les oublis donnent des écrans pas à jour ;
- un seul fichier dense rend chaque modification risquée.

## Décision
- Réécrire l'interface en **React**, construite avec **Vite**, en JavaScript.
- **Un état central** (bibliothèque Zustand) alimenté par Firebase et la sauvegarde locale ; les écrans se mettent à jour seuls.
- Organisation : `src/donnees/` (cartes, Firebase, sauvegarde locale), `src/ecrans/` (Cartes, Collection, Decks, Échanges, Galerie), `src/composants/` (en-tête, barre d'onglets, fenêtre modale, toast, icône, tuile de carte) ; `public/` pour `cards.json`, `s/*.webp`, icônes, manifeste et `notes.json`.
- Firebase installé par npm. **Modèle de données Firestore et `firestore.rules` inchangés.**
- Adresses par ancre conservées (`#cartes`, `#collection`, `#decks`, `#echanges`, `#galerie`), sans routeur.
- `theme.css` reste la seule source du thème (décision 0001) ; `tools/check-tokens.sh` couvre aussi `src/`.
- Déploiement : construction dans `dist/` par GitHub Actions ; fichiers construits mis en cache longtemps, `index.html` en `no-cache` ; un canal de prévisualisation Firebase pour tester la branche sur téléphone.

## Déroulement
1. Préparation : branche `react`, captures de référence (`docs/reference/`, script `tools/capture-reference.ps1`), grille de recette (`docs/RECETTE-REACT.md`), cette décision.
2. Socle : Vite, état central, Firebase, thème, icônes, déploiement et prévisualisation.
3. Écrans un par un, comparés aux captures : coque (en-tête, onglets, fenêtres, toasts), Cartes, Collection, Decks, Échanges, compte et notifications.
4. Recette complète, fusion dans `main`, contrôle en ligne.

Pendant la migration, `main` ne reçoit que des correctifs ; chacun est reporté dans la branche `react`.

## Avancement
- 16/12/2026 : phase 1 faite. Socle Vite + React, état central, Firebase (chargé à part après les cartes), sauvegarde locale relue avec les mêmes clés, en-tête et barre d'onglets ; écrans provisoires qui montrent seulement les données (`src/ecrans/Provisoires.jsx`). Les styles de l'ancienne page sont repris tels quels dans `src/styles/app.css`, à découper par écran en phase 2. L'appli passe en français seulement : la bascule de langue de l'ancienne page était déjà désactivée. Prévisualisation : workflow `.github/workflows/preview.yml`.
- 16/12/2026 : phase 2 écrite. Tous les écrans sont portés : Cartes (recherche, filtres, ajout rapide, ajout au deck, chargement par lots de 48), Collection (album paginé), Decks (liste, deck avec onglets Cartes / Analyse / Achats, règles officielles, export), Échanges (En cours, collection d'un pote, préparation et contre-proposition), compte, cloche et notes de version, fiche de carte, galerie. Vérifié en local sans connexion : captures identiques à la référence à quelques pixels près, parcours deck complet, quantités, album, notifications. Reste à vérifier sur la prévisualisation avec de vrais comptes (synchro, potes, échanges à deux), puis la phase 3.
- 16/12/2026 : phase 3. Recette cochée (`docs/RECETTE-REACT.md`) : rien à corriger. Branche `react` fusionnée dans `main`, mise en ligne par le workflow habituel. Reste le test d'échange complet entre deux comptes sur le site en ligne. Version inchangée (0.1.0) : la refonte est invisible.

## Conséquences
- Une étape de construction (`npm run build`) avant chaque mise en ligne ; Node est nécessaire pour travailler sur l'appli.
- Refonte invisible pour les utilisateurs : pas de changement de version ni de notification, sauf si elle est livrée avec une nouveauté.
- Le domaine de prévisualisation doit être ajouté par Florian dans Firebase › Authentication › Domaines autorisés pour que la connexion Google y fonctionne.
- Retour arrière possible en un clic vers la version précédente dans Firebase Hosting.
