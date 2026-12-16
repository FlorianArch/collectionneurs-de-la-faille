# Les collectionneurs de la faille

Base de toutes les cartes Riftbound, avec suivi de collection, construction de decks et cote Cardmarket.

- Site : construit avec Vite (`npm run build`) et mis en ligne sur Firebase Hosting à chaque push sur `main`. La branche `react` a sa propre prévisualisation (canal Firebase `react`), utile pour tester une grosse modification sur téléphone avant de la fusionner.
- Développement : `npm install`, puis `npm run dev`.
- Sauvegarde : Firebase (connexion Google, offre gratuite Spark). Sans connexion, tout reste dans le navigateur.
- Partage : chacun choisit de partager sa collection ; seuls les membres du groupe (code d'invitation) la voient. Onglet Échanges pour trouver les doubles.
- Mise en place : voir [SETUP.md](SETUP.md).

## Fichiers

| Fichier | Contenu |
| --- | --- |
| `src/` | L'appli React : `donnees/` (cartes, Firebase, sauvegarde locale, notifications), `composants/`, `ecrans/`, `styles/` |
| `src/donnees/config.js` | Configuration publique du projet Firebase et numéro de version |
| `index.html` | Point d'entrée de la page |
| `theme.css` | Couleurs, rayons et polices (seule source du thème) |
| `public/cards.json` | Les cartes : données de la galerie officielle Riot, liens et prix Cardmarket (relevés chaque lundi par `tools/maj-prix.mjs`) |
| `public/s/*.webp` | Les visuels des cartes, regroupés par planches de 100 |
| `public/notes.json` | Notes de version |
| `legacy/index.html` | Ancienne page d'avant React (plus mise en ligne), gardée comme référence |
| `firestore.rules` | Règles de sécurité de la base, à coller dans la console Firebase |
| `SETUP.md` | Mise en place de Firebase pas à pas |
| `CLAUDE.md` | Fiche du projet pour Claude Code : but, stack, commandes, architecture, règles de travail, interdits, décisions |
| `STACK_TECH.md` | Choix des technologies et leurs raisons |
| `STYLE_UI.md` | Résumé de la charte de l'interface et renvoi vers `theme.css` |
| `docs/` | Critiques de Florian (`RETOURS.md`), décisions, recette React, captures de référence |

Projet de fan non officiel. Riftbound et League of Legends sont des marques de Riot Games, Inc. Les visuels et textes des cartes appartiennent à Riot Games.
