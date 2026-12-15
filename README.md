# Les collectionneurs de la faille

Base de toutes les cartes Riftbound, avec suivi de collection, construction de decks et cote Cardmarket.

- Site : publié avec GitHub Pages depuis la branche `main`.
- Sauvegarde : Firebase (connexion Google, offre gratuite Spark). Tant que `firebase-config.js` n'est pas rempli, tout reste dans le navigateur.
- Partage : chacun choisit de partager sa collection ; seuls les membres du groupe (code d'invitation) la voient. Onglet Échanges pour trouver les doubles.
- Mise en place : voir [SETUP.md](SETUP.md).

## Fichiers

| Fichier | Contenu |
| --- | --- |
| `index.html` | L'appli (interface, styles, logique) |
| `cards.json` | Les cartes : données de la galerie officielle Riot, liens et prix Cardmarket (relevé du 12/12/2026) |
| `s/*.webp` | Les visuels des cartes, regroupés par planches de 100 |
| `firebase-config.js` | Configuration publique du projet Firebase |
| `firestore.rules` | Règles de sécurité de la base, à coller dans la console Firebase |
| `SETUP.md` | Mise en place de Firebase pas à pas |

Projet de fan non officiel. Riftbound et League of Legends sont des marques de Riot Games, Inc. Les visuels et textes des cartes appartiennent à Riot Games.
