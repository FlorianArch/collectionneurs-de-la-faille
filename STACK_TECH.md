# STACK_TECH.md — Choix des technologies

> Fichier de référence à placer à la racine de chaque nouveau projet.
> **Consigne pour Claude :** avant d'écrire la moindre ligne de code, de créer une arborescence ou de proposer une stack, lis ce fichier et pose-moi les questions ci-dessous. Ne choisis **aucune** techno par défaut sans mes réponses.
>
> **Pour ce projet :** la stack est déjà choisie et en ligne (section 8, remplie après coup à partir des décisions prises). Les blocs 1 à 6 servent de nouveau seulement si une grosse évolution remet un choix en cause (nouveau type d'appli, serveur, autre hébergeur…).

---

## 1. Règles de conduite

- **Pose les questions par blocs** (un bloc à la fois, 3 à 6 questions max), dans l'ordre des sections ci-dessous. Attends mes réponses avant de passer au bloc suivant.
- **Saute les questions dont la réponse est évidente** d'après ce que je t'ai déjà dit ou d'après le code existant. Dis-moi simplement ce que tu as déduit.
- **Propose des choix fermés** quand c'est possible (A / B / C), avec une recommandation marquée ⭐ et une phrase de justification.
- **Pas de techno « parce que c'est à la mode ».** Chaque choix doit se justifier par un besoin du projet ou par mes compétences.
- **Privilégie la simplicité** : la stack la plus légère qui répond au besoin. Je peux toujours monter en gamme plus tard.
- **Mes compétences :** débutant dans tous les langages et outils. Pour toute techno, explique-la brièvement.
- À la fin, **remplis la section 8 « Décisions »** de ce fichier et fais-la-moi valider avant de coder.

---

## 2. Bloc 1 — Le projet

1. En une phrase : **à quoi sert l'application** et quel problème elle résout ?
2. **Pour qui ?** Moi seul / quelques amis / mes collègues / un client / le public.
3. **Combien d'utilisateurs** simultanés au maximum, à peu près ? (1, 10, 100, 1000+)
4. C'est un **prototype / outil perso** ou un **produit qui doit durer** et être maintenu ?
5. Y a-t-il une **échéance** ? (un week-end, quelques semaines, pas de date)
6. Est-ce que **quelqu'un d'autre** devra reprendre ou modifier le code ?

## 3. Bloc 2 — Type d'application et plateforme

1. Quel **type d'appli** ?
   - A. Site web / appli web (navigateur)
   - B. Appli desktop (Windows, Mac, Linux)
   - C. Appli mobile (iOS / Android)
   - D. Bot (Discord, Slack…) avec ou sans site compagnon
   - E. Outil en ligne de commande / script / service en tâche de fond
   - F. Plusieurs de ces options
2. Doit-elle **marcher hors ligne** ?
3. Doit-elle tourner dans un **environnement contraint** (PC verrouillé, réseau d'entreprise, pas d'internet, machine peu puissante) ?
4. **Mobile** : utilisée surtout sur téléphone, sur ordinateur, ou les deux ?

## 4. Bloc 3 — Front-end (ce que voit l'utilisateur)

1. **Niveau d'interactivité** :
   - A. Surtout de l'affichage (pages, tableaux, formulaires simples) → du HTML rendu par le serveur peut suffire
   - B. Très interactif (mises à jour en direct, glisser-déposer, tableaux de bord) → un framework front est justifié
2. Faut-il du **temps réel** (données qui se mettent à jour sans recharger la page) ?
3. Y a-t-il des **graphiques, courbes ou tableaux de bord** à afficher ?
4. **Style UI** : y a-t-il un `STYLE_UI.md` ou une charte graphique à appliquer ?
5. Préférence de **langage côté front** : rester dans un langage que je connais, ou OK pour apprendre JavaScript / TypeScript ?

## 5. Bloc 4 — Back-end et données

1. Y a-t-il besoin d'un **serveur** ou tout peut tourner en local / dans le navigateur ?
2. **Quelles données** stocke-t-on, et en quelle quantité ? (quelques réglages, des milliers de lignes, des fichiers, des historiques…)
3. Les données sont-elles **structurées** (tableaux, relations) ou plutôt **libres** (documents, JSON) ?
4. **Authentification** nécessaire ? Si oui : comptes maison, Discord, Google, Microsoft / annuaire d'entreprise ?
5. Des **rôles / droits** différents selon les utilisateurs ? (utilisateur, modérateur, admin…)
6. Langage côté serveur : une **préférence** ou ouvert à la proposition ?

## 6. Bloc 5 — Intégrations

1. L'appli doit-elle **communiquer avec d'autres systèmes** ?
   - API externes (REST, webhooks)
   - Matériel (USB, série, Bluetooth, machines ou automates)
   - Services (Discord, Google Sheets, Notion, Jira, e-mail…)
   - Fichiers (CSV, Excel, PDF)
2. Faut-il **importer / exporter** des données ? Dans quel format ?
3. Des **notifications** à envoyer ? (mail, Discord, push mobile)

## 7. Bloc 6 — Hébergement, déploiement, maintenance

1. **Où ça tourne ?**
   - A. Sur mon ordinateur
   - B. Sur un serveur perso (Raspberry Pi, NAS, VPS) avec nom de domaine (DuckDNS…)
   - C. Sur un hébergeur cloud (Vercel, Render, Azure…)
   - D. Sur le réseau d'une entreprise
2. **Budget** d'hébergement : gratuit uniquement, quelques euros par mois, pas de limite ?
3. Comment je **mets à jour** l'appli ? (copier un exécutable, Docker, déploiement automatique depuis Git)
4. Le code sera-t-il sur **Git** ? Lequel (GitHub, GitLab, Gitea…) ?
5. Besoin de **tests automatisés**, de **logs**, de **sauvegardes** des données ?
6. Y a-t-il des **contraintes de sécurité** ou de confidentialité (données personnelles, données client) ?

---

## 8. Décisions (à remplir par Claude, à valider par moi)

| Composante | Choix retenu | Pourquoi |
|---|---|---|
| Type d'appli | Appli web, pensée d'abord pour le téléphone, installable sur l'écran d'accueil | Utilisée en soirée de jeu ou en magasin, par moins de 10 potes ; rien à installer |
| Front-end | React 19 + Vite 8, en JavaScript, état central Zustand | Écrans très interactifs et données en temps réel ; l'ancienne page unique faisait clignoter l'interface et devenait risquée à modifier (`docs/decisions/0002-react.md`) |
| Style UI | Thème sombre maison : `theme.css`, résumé dans `STYLE_UI.md` | Ambiance portée par les visuels des cartes ; règles de Florian dans `docs/RETOURS.md` (`docs/decisions/0001-theme.md`) |
| Back-end | Aucun serveur : tout tourne dans le navigateur | Les règles Firestore suffisent à protéger les données ; rien à maintenir ni à payer |
| Base de données | Firestore (documents) + sauvegarde locale du navigateur sans connexion | Synchronisation en temps réel entre téléphones et potes ; gratuit à cette échelle |
| Authentification | Connexion Google (Firebase Auth) + code de groupe dans Firestore | Tout le monde a un compte Google ; le code limite l'accès aux potes |
| Intégrations | Données des cartes et visuels de la galerie Riot (figés dans `public/`), Data Dragon pour les portraits, liens et prix Cardmarket (grille de prix publique, relevée chaque lundi par GitHub Actions), export texte des decks | Pas d'API publique Riftbound fiable : on fige les données des cartes ; seuls les prix sont relevés automatiquement |
| Hébergement | Firebase Hosting, offre gratuite Spark | Même projet que la base et l'authentification ; gratuit, sans carte bancaire |
| Déploiement | GitHub Actions : push sur `main` → vérification du thème, construction, mise en ligne ; branche `react` → prévisualisation | Aucune manipulation à la main ; retour arrière en un clic dans Firebase |
| Gestion de version | Git sur GitHub (`FlorianArch/collectionneurs-de-la-faille`), version X.Y.Z de l'appli avec notes de version | Historique, déploiement automatique, notification des potes à chaque version |

**Alternatives écartées :**
- Page HTML unique sans outil de construction (version d'origine) : plus assez fiable quand l'appli a grandi.
- TypeScript : une couche de plus à apprendre pour un débutant, sans gain suffisant à cette taille.
- Routeur React : les adresses par ancre (`#cartes`…) suffisent.
- Serveur maison (Node, Python) : inutile, et payant ou à maintenir.
- GitHub Pages : remplacé par Firebase Hosting pour tout garder dans un seul projet.

**Points à revoir plus tard :**
- ~~Prix Cardmarket figés~~ : relevés automatiquement chaque lundi depuis le 16/12/2026 (`tools/maj-prix.mjs`).
- Aucun test automatisé : à ajouter si l'appli grossit encore (règles de deck, échanges).
- Offre gratuite Spark : à surveiller si le groupe dépasse quelques dizaines de personnes.

**Validé le :** 16 / 12 / 2026 (thème le 15/12, passage à React le 16/12 ; tableau rempli après coup)

---

## 9. Repères de choix (pour guider les recommandations)

| Situation | Stack conseillée par défaut |
|---|---|
| Outil desktop Windows | C# + WPF ou WinUI 3, SQLite si besoin de stocker |
| Outil desktop multiplateforme | Python + PySide / Tkinter, ou Electron / Tauri si interface web |
| Appli web simple, peu d'interactivité | Python (Flask / FastAPI) ou ASP.NET Core (Razor Pages) + HTML rendu serveur |
| Appli web très interactive | React ou Vue (via Vite) + API Node, Python ou ASP.NET Core |
| Appli web interactive en restant en C# | ASP.NET Core + Blazor |
| Appli mobile | React Native / Expo, Flutter, ou .NET MAUI |
| Bot Discord + site compagnon | Python (discord.py) ou Node (discord.js) + petit serveur web |
| Script / automatisation | Python |
| Base de données légère, un seul utilisateur | SQLite |
| Base de données multi-utilisateurs / serveur | PostgreSQL |
| Hébergement perso gratuit | Docker sur Raspberry Pi / NAS + DuckDNS + reverse proxy HTTPS (Caddy) |

> Ces repères sont des **points de départ**, pas des règles : mes réponses aux questions priment toujours.
