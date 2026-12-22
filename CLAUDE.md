# CLAUDE.md — Les collectionneurs de la faille

> Fiche de tête du projet, lue automatiquement par Claude Code à chaque session.
> Garder ce fichier **court** : tout ce qui est ici est relu à chaque fois. Les détails vivent dans les fichiers cités.

---

## 1. Le projet

- **But :** consulter toutes les cartes Riftbound, suivre sa collection, construire des decks et échanger des cartes entre potes, avec la cote Cardmarket.
- **Utilisateurs :** Florian et un petit groupe d'amis (moins de 10), qui rejoignent le groupe avec un code. Surtout sur téléphone, parfois sur ordinateur.
- **Statut :** en production, bêta (version 0.x) : https://collectionneurs-de-la-faille.web.app
- **Langue :** interface, code, noms de variables et commentaires en **français** (déjà le cas partout : `donnees/`, `ecrans/`, `fixerQuantite`…).
- **Florian débute en code** : expliquer brièvement toute techno ou notion nouvelle.

## 2. Stack (validée le 16/12/2026)

| Composante | Choix |
|---|---|
| Front-end | React 19 + Vite 8, en JavaScript ; état central Zustand |
| Back-end | Aucun serveur : Firebase côté navigateur |
| Base de données | Firestore (offre gratuite Spark) ; sauvegarde locale dans le navigateur sans connexion |
| Authentification | Connexion Google (Firebase Auth) + code de groupe |
| Hébergement | Firebase Hosting, déployé par GitHub Actions |

Détail et justifications : `STACK_TECH.md` (section « Décisions »), `docs/decisions/0002-react.md`.

## 3. Commandes utiles

```bash
npm install          # installer les dépendances (Node est nécessaire)
npm run dev          # lancer en développement (http://localhost:5173)
npm run check        # vérifier le thème (aucune couleur ni rayon en dur hors de theme.css) et les noms français manquants
npm run build        # construire dans dist/ ; doit passer avant chaque push
# Pas de tests automatisés : vérifier à la main (section 5) et sur la page #galerie.
# Déploiement : push sur main -> GitHub Actions -> site en ligne.
# Scanner : npm run empreintes, à relancer quand des cartes ou des visuels sont ajoutés (fabrique public/empreintes.bin, avec Edge).
# Prix : relevés chaque lundi par GitHub Actions (ou à la main : npm run prix).
# Prévisualisation : push sur la branche react -> canal Firebase « react ».
# Captures d'écran de comparaison : powershell -File tools/capture-reference.ps1 -OutDir <dossier> -Url <adresse>
```

## 4. Architecture

```
index.html            point d'entrée (charge src/main.jsx)
theme.css             seule source des couleurs, rayons et polices
src/main.jsx          démarrage : cartes, puis Firebase
src/App.jsx           coque : en-tête, onglets (#cartes, #collection, #decks, #echanges, #galerie), fenêtres
src/donnees/          logique : cartes, noms (français/anglais), store (état central), firebase, local (sauvegarde), decks, echanges, filtres, notifications, ui, config (version)
src/composants/       briques réutilisables : en-tête, album, fiche de carte, fenêtres, toast, icônes Fluent…
src/ecrans/           un fichier par onglet : Cartes, Collection, Decks, Echanges, Galerie
src/styles/app.css    styles de l'appli
public/               cards.json, visuels s/*.webp, icônes, manifeste, notes.json (notes de version), empreintes.bin (scanner), noms-fr.json (traductions des noms), textes-fr.json (effets, généré)
legacy/index.html     ancienne page d'avant React, gardée comme référence (plus en ligne)
firestore.rules       règles de la base, à coller à la main dans la console Firebase
tools/                check-tokens.sh (thème), capture-reference.ps1 (captures), maj-prix.mjs (prix Cardmarket), maj-decks.mjs (decks), maj-empreintes.mjs (scanner), verifier-noms.mjs (traductions), textes-fr.mjs (effets : `npm run textes`), lier-cardmarket.mjs (liens : `npm run liens`)
docs/                 RETOURS.md (critiques de Florian), decisions/, RECETTE-REACT.md, reference/ (captures)
```

- Les appels externes sont tous dans `src/donnees/firebase.js` (Firestore, Auth) et `src/donnees/cartes.js` (Data Dragon de Riot pour les portraits et illustrations).

---

## 5. Règles de travail

### Avant de coder
- **Lire `docs/RETOURS.md`** (toutes les critiques de Florian) avant de modifier quoi que ce soit.
- Pour toute modification importante (nouvelle fonctionnalité, refonte, changement de structure) : **proposer d'abord un plan court** et attendre l'accord. Pour un correctif simple ou localisé : y aller directement.
- Si une demande est ambiguë, poser **une** question plutôt que de deviner.

### Pendant
- Respecter le style et la structure du code existant.
- **Pas de nouvelle dépendance** npm sans demander, en expliquant pourquoi.
- Fonctions courtes, noms explicites, pas de code mort ni de code commenté laissé en place.
- Ne pas toucher aux fichiers hors du périmètre de la demande.
- Thème : `theme.css` est la seule source des couleurs, rayons et polices (choix expliqués dans `docs/decisions/0001-theme.md`, résumé dans `STYLE_UI.md`). `npm run check` doit passer.
- **Icônes : uniquement Fluent UI System Icons, prises sur https://fluenticons.co** (24 px, Regular ; Filled pour l'onglet actif), ajoutées dans `src/composants/icones.svg` selon `STYLE_UI.md`. Aucun autre jeu d'icônes ; si une icône manque, demander à Florian.

### Après
- `npm run build` doit passer ; corriger ce qui a été cassé.
- **Vérifier le rendu sur téléphone (320 à 430 px de large) et sur ordinateur** avant de pousser.
- **Revérifier chaque point de `docs/RETOURS.md`** sur le résultat avant de pousser.
- Résumer en quelques lignes ce qui a changé et ce qui reste à faire.
- Si une décision d'architecture a été prise, l'ajouter en section 8 (et dans `docs/decisions/` si elle est importante).
- Quand Florian fait de nouvelles critiques ou demandes, **lui demander s'il faut les ajouter à `docs/RETOURS.md`** (en listant les points proposés). N'ajouter que ce qu'il valide, dans la bonne rubrique, avec la date.

### Versionnage (X.Y.Z, bêta tant que X = 0)
À chaque push, proposer à Florian de changer de version ou non, avec le niveau conseillé :
- Z (correctif) : bug corrigé, retouche visuelle ;
- Y (évolution) : nouvelle fonction ou changement visible d'un écran ;
- X : sortie de bêta ou refonte.

Si la version change : mettre à jour `APP_VERSION` dans `src/donnees/config.js` et ajouter en tête de `public/notes.json` la note de patch (date, liste courte en français, sans jargon). Les utilisateurs reçoivent alors une notification avec un lien vers la note. Changer de version avec parcimonie : ne pas spammer les potes.

**À chaque nouvelle version, demander à Florian s'il faut mettre à jour la méta** (onglet Decks › Méta, données dans `public/decks.json`). Si oui : relire la méta à la main sur une source qui le permet (Riftools), citer la source et la date. Jamais de relevé automatique de la méta sans l'accord écrit du site.

### Git
- Petites modifications : commit sur `main`. Grosse refonte : branche dédiée (ex. `react`) avec sa prévisualisation, puis fusion dans `main` après accord.
- **Un push sur `main` met le site en ligne.**
- Messages de commit en français, du type « Écran : ce qui change ».
- **Ne commit / push que si Florian le demande.**

---

## 6. Interdits ⛔

- Ne jamais écrire de **secrets** dans le code ni dans Git (`.env` ignoré par Git). La configuration web Firebase de `src/donnees/config.js` n'est pas un secret ; le code du groupe vit seulement dans Firestore (`secret/group`), jamais dans le dépôt.
- Ne jamais supprimer de données, de fichiers ou de décisions sans confirmation.
- Ne pas changer les **chemins et champs Firestore** ni les **clés `localStorage`** (`rbdb-v1`, `rb-cols`, `rb-inv`, `rb-ddv`, `rb-seenv`, `rb-lang`…) sans plan de migration validé : les collections existantes doivent être relues sans perte.
- Si `firestore.rules` change, **prévenir Florian** : les règles ne se déploient pas toutes seules, il doit les recoller dans la console Firebase.
- Rester **entièrement gratuit** (offre Firebase Spark, aucun service payant).

## 7. Environnement et contraintes

- **Machine de travail :** PC Windows de Florian ; Node installé ; les push passent par son terminal (Git Credential Manager).
- **Cible :** navigateurs de téléphone (320 à 430 px) et d'ordinateur ; ajout possible à l'écran d'accueil (« La Faille »).
- **Services externes :** Firebase (Auth, Firestore, Hosting), Data Dragon de Riot (portraits et illustrations), Google Fonts, liens Cardmarket. Les prix de `public/cards.json` viennent de la grille de prix publique de Cardmarket, relevée chaque lundi par GitHub Actions (`tools/maj-prix.mjs`, commit du robot « Prix : relevé… », sans changement de version).
- **Données de test :** sans connexion, l'appli marche entièrement avec la sauvegarde locale du navigateur ; `#galerie` montre tous les composants. Les parcours à plusieurs (potes, échanges) ne se testent qu'avec de vrais comptes Google, donc par Florian.

## 8. Décisions et pièges connus

> Une ligne par décision ou piège, avec la date. Les grosses décisions ont leur fiche dans `docs/decisions/`.

- [2026-12-15] Thème sombre laiton terne, rayon 2 px, icônes Fluent → `docs/decisions/0001-theme.md`.
- [2026-12-16] Passage d'une page HTML unique à React + Vite, Firestore inchangé → `docs/decisions/0002-react.md` (recette : `docs/RECETTE-REACT.md`).
- [2026-12-16] Workflows GitHub : une commande `run:` contenant « : » casse le YAML sans message clair (zéro job lancé) → toujours écrire `run: |` sur plusieurs lignes.
- [2026-12-16] Nouveau domaine (prévisualisation…) : l'ajouter dans Firebase › Authentication › Domaines autorisés, sinon la connexion Google échoue.
- [2026-12-16] Windows : `git config core.longpaths true`, sinon « Filename too long » sur l'historique.
- [2026-12-16] Captures en Edge sans fenêtre : la largeur téléphone n'est respectée qu'avec l'émulation CDP (`tools/capture-reference.ps1`).
- [2026-12-16] Règles de deck : le champion doit porter le tag de champion de la légende (Kennen et Ziggs sont des légendes « Yordle ») ; le menu des légendes affiche ce premier tag, comme l'ancienne page.
- [2026-12-16] Retour arrière en ligne : Firebase › Hosting › Historique des versions › ⋮ › Rétablir (annulé par le push suivant sur `main`).
- [2026-12-16] Prix relevés chaque lundi par GitHub Actions (grille publique Cardmarket, jeu n° 22) : pas de nouvelle version ni de notification. Le robot pousse un commit sur `main` → **faire `git pull` avant tout travail**. Sans tendance, la tendance prend le prix le plus bas (règle du relevé d'origine).
- [2026-12-16] GitHub peut suspendre une tâche planifiée après 60 jours sans activité sur le dépôt : un mail prévient, la réactiver dans Actions.
- [2026-12-16] Foils (0.2.0) : champ `f` dans `players/{uid}/coll/{carte}`, compris dans `q` (absent = 0). Liste de souhaits : `players/{uid}/wish/{carte}` `{ q, at }`, q = exemplaires possédés au moment du souhait ; la carte sort de la liste dès qu'un exemplaire est ajouté ensuite. Hors connexion : entrées `foils` et `wish` dans `rbdb-v1`. Aucune migration, `firestore.rules` inchangé.
- [2026-12-16] Méta : aucun site ne permet un relevé automatique (ExBurst, riftbound.zone, Piltover Archive l'interdisent ; TCG Contender refuse les robots ; Riftools ne l'autorise pas explicitement). Donc méta mise à jour à la main, à la demande de Florian, à chaque version. Captures d'écran : même interdiction, pas de contournement.
- [2026-12-16] Base de cartes : 16 cartes de Radiance avaient une couleur, un type ou des tags faux ou absents (corrigés d’après les fiches de riftwatch.gg). Indice d’erreur : les numéros d’une extension suivent l’ordre des couleurs (Fureur, Calme, Esprit, Corps, Chaos, Ordre). Decks officiels et méta : `donnees-decks/*.txt` puis `npm run decks`.
- [2026-12-22] Scanner (0.4.0) : reconnaissance par l'image dans le téléphone, sans dépendance ni envoi de photo → `docs/decisions/0003-scanner.md`. Nouvelles cartes ou nouveaux visuels → `npm run empreintes`, sinon le scanner ne les connaît pas.
- [2026-12-22] Champs de bataille : 60 visuels sont droits avec des bandes grises, 17 sont déjà couchés dans les planches ; tout traitement d'image doit gérer les deux.
- [2026-12-22] Noms français (0.5.0) : la galerie officielle de Riot garde les noms anglais, donc traductions provisoires dans `public/noms-fr.json`, remplacées par les noms validés au scan ou dans la fiche (`players/{uid}/names/{carte}` `{ n, s }`, champ d'origine, règles inchangées). Priorité : mon nom, puis le plus fréquent chez les potes, puis la traduction. **`c.n` / `c.s` restent en anglais** (clés, decks, Cardmarket) : afficher avec `nomDe` / `nomAffiche`. Nouvelles cartes → compléter `noms-fr.json`.
- [2026-12-22] Effets français (0.6.0) : Riot ne publie pas les effets en français, donc nos traductions avec le vocabulaire des règles officielles françaises. Source `tools/textes-fr.source.json` (une traduction par phrase anglaise, `{M}` puissance, `{E}` épuiser, `{A}` rune au choix) → `npm run textes` génère `public/textes-fr.json`. **`c.x` reste en anglais**, `c.xf` = français, afficher `c.effet`. Texte anglais modifié = clé différente = anglais affiché ; `npm run check` signale les phrases à traduire.
- [2026-12-22] Liens Cardmarket : 198 cartes pointaient vers une promo ou une autre extension (lien et prix faux). `npm run liens` contrôle, `npm run liens -- --corriger` puis `npm run prix` corrige. À lancer à chaque nouvelle extension (ajouter son numéro dans `tools/lier-cardmarket.mjs`). Les adresses « -V2- » ne sont plus utilisées : lien par numéro de produit.

## 9. Liens

- Dépôt : https://github.com/FlorianArch/collectionneurs-de-la-faille
- Critiques et règles de Florian : `docs/RETOURS.md`
- Choix des technos : `STACK_TECH.md`
- Style UI : `STYLE_UI.md`
- Icônes : https://fluenticons.co
- Mise en place Firebase : `SETUP.md`
