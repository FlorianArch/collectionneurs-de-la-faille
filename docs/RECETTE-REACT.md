# Grille de recette : passage à React

Cochée le 16/12/2026 : vérifications en local (320, 360, 430 px et ordinateur, sans connexion) et par Florian sur la prévisualisation avec son compte. Le test d'échange complet à deux comptes reste à faire en ligne.
Chaque écran se vérifie à 320, 360 et 430 px de large, puis sur ordinateur, et se compare aux captures de `docs/reference/` (version en ligne du 16/12/2026, sans connexion).
Pour refaire les captures de la nouvelle version : `powershell -File tools/capture-reference.ps1 -OutDir docs/reference-react -Url <adresse de prévisualisation>`.

Les règles viennent de [RETOURS.md](RETOURS.md) ; si ce fichier change pendant la migration, reporter ici le nouveau point.

## 1. Principes (tous les écrans)

- [x] Aucun texte d'explication inutile ; titres courts, états vides en une phrase.
- [x] Aspect d'appli mobile native, pas de page faite à la main.
- [x] Chaque écran tient sur la hauteur du téléphone ; sinon pagination par glissement, pas de défilement.
- [x] Contrôles d'une même rangée alignés : mêmes hauteurs, fonds et bordures.
- [x] Rien de coupé ni de caché sous un bandeau.
- [x] Aucune image étirée ou déformée.
- [x] Rien ne clignote quand on appuie sur un bouton (ni images rechargées, ni liste qui saute).
- [x] Couleurs, rayons et polices venant uniquement de `theme.css` ; `tools/check-tokens.sh` passe sur `index.html` et `src/`.
- [x] Cibles tactiles de 44 px minimum.

## 2. En-tête, barre d'onglets, fenêtres

- [x] Titre visible et jamais coupé : Cinzel Decorative, « Les collectionneurs » petit, espacé, gris ; « de la faille » grand, en laiton.
- [x] Icônes + (ajout rapide), cloche et compte ; pas de bouton texte « Saisie » ni de pseudo encadré.
- [x] Icône du compte : portrait du champion de la légende choisie ; initiale seulement si l'image ne charge pas.
- [x] Barre d'onglets sans nombres ; icônes Fluent « filled » sur l'onglet actif.
- [x] Boutons en Saira Semi Condensed 600, avec icônes Fluent.
- [x] Fenêtres modales : en-tête fixe avec la croix, contenu qui défile dessous, fond bloqué.
- [x] Toasts et bouton « Annuler » après une action.
- [x] Adresses `#cartes`, `#collection`, `#decks`, `#echanges`, `#galerie` toujours valables, retour arrière du navigateur cohérent.

## 3. Cartes

- [x] Recherche et filtres alignés (même hauteur, même style) ; ronds de domaine pas trop gros.
- [x] Menu des extensions « Toutes les extensions » au-dessus de la grille.
- [x] « Proving Grounds » : 24 exclusives puis les 45 cartes d'Origins marquées « Origins ».
- [x] Variantes (alt-art, overnumbered, signées) affichées par défaut.
- [x] Pas de filtre « Possédées uniquement ».
- [x] Grille en 2 colonnes (nom, prix) ou 3, choix mémorisé.
- [x] Chargement progressif de la grille sans saut ni clignotement.
- [x] Mode saisie (+) : quantités modifiables directement.
- [x] Fiche d'une carte : visuel, texte, prix et lien Cardmarket.
- [x] Bandeau « Connecte-toi » quand on n'est pas connecté, refermable.

## 4. Collection

- [x] Album paginé par extension, cartes manquantes grisées, pages qu'on fait glisser.
- [x] Choix de l'extension par menu déroulant sur le titre, pas de pastilles.
- [x] Progression « possédées / total · % » juste.
- [x] Filtres Toutes / Possédées / Manquantes ; recherche dans l'album.
- [x] Album adapté aux grands écrans.

## 5. Decks

- [x] Liste en tuiles avec illustration de la légende, jamais étirée.
- [x] Deck : bandeau illustré, onglets Cartes / Analyse / Achats, compteur fixé en bas.
- [x] Règles officielles : champion avec le tag de champion de la légende et dans ses couleurs (vérifier Kennen, Ziggs, Nasus) ; autres champions de ces couleurs dans le deck principal.
- [x] Analyse : courbe et contrôles de validité.
- [x] Achats : cartes manquantes et coût.
- [x] Export texte, copie, renommage, suppression.

## 6. Échanges

- [x] Rubrique « En cours » : à valider, reçues, en attente, historique.
- [x] Fiche de chaque pote : collection complète en album, filtres « Ses cartes / Nouvelles » uniquement.
- [x] Proposition : choix parmi toutes ses cartes et toutes les miennes, filtres « Toutes / Choisies » uniquement.
- [x] Contre-proposition, refus, annulation.
- [x] Accepter ne modifie pas les collections ; chacun acquitte l'échange une fois fait en vrai, et sa collection est mise à jour seulement à ce moment-là.
- [ ] Test complet avec deux comptes, de la proposition à l'acquittement des deux côtés.

## 7. Compte, groupe, notifications

- [x] Connexion Google, déconnexion, pseudo.
- [x] Code de groupe : rejoindre, partager ; message Discord concis avec le code du groupe.
- [x] Partage de la collection activable ou non.
- [x] Import de la sauvegarde locale vers le compte à la première connexion.
- [x] Cloche : contre-proposition, échange à valider, nouveau pote, nouvelles cartes, nouvelle version ; toucher une ligne ouvre directement la proposition.
- [x] Notes de patch accessibles par un lien ; numéro de version inchangé si la refonte est invisible.

## 8. Données et compatibilité

- [x] Mêmes chemins et champs Firestore ; `firestore.rules` inchangé.
- [x] Collection, decks et échanges existants relus sans perte sur un compte réel.
- [x] Sauvegarde hors connexion et réglages `localStorage` (`rb-lang`, `rb-cols`, `rb-ddv`, `rb-inv`…) relus à l'identique.
- [x] Mises à jour visibles sans vider le cache ; visuels `s/*.webp` toujours mis en cache.
- [x] Manifeste et icône de raccourci « La Faille » inchangés.
- [x] Premier chargement sur téléphone pas plus lent qu'aujourd'hui.

## 9. Bascule

- [ ] Déploiement de `main` réussi (vérification du thème, construction, mise en ligne).
- [ ] Contrôle rapide en ligne sur téléphone et ordinateur.
- [ ] Version précédente repérée dans Firebase Hosting pour un retour arrière en un clic.
