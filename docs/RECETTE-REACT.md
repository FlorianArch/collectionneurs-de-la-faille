# Grille de recette : passage à React

À cocher sur la prévisualisation avant de fusionner la branche `react` dans `main`.
Chaque écran se vérifie à 320, 360 et 430 px de large, puis sur ordinateur, et se compare aux captures de `docs/reference/` (version en ligne du 16/12/2026, sans connexion).
Pour refaire les captures de la nouvelle version : `powershell -File tools/capture-reference.ps1 -OutDir docs/reference-react -Url <adresse de prévisualisation>`.

Les règles viennent de [RETOURS.md](RETOURS.md) ; si ce fichier change pendant la migration, reporter ici le nouveau point.

## 1. Principes (tous les écrans)

- [ ] Aucun texte d'explication inutile ; titres courts, états vides en une phrase.
- [ ] Aspect d'appli mobile native, pas de page faite à la main.
- [ ] Chaque écran tient sur la hauteur du téléphone ; sinon pagination par glissement, pas de défilement.
- [ ] Contrôles d'une même rangée alignés : mêmes hauteurs, fonds et bordures.
- [ ] Rien de coupé ni de caché sous un bandeau.
- [ ] Aucune image étirée ou déformée.
- [ ] Rien ne clignote quand on appuie sur un bouton (ni images rechargées, ni liste qui saute).
- [ ] Couleurs, rayons et polices venant uniquement de `theme.css` ; `tools/check-tokens.sh` passe sur `index.html` et `src/`.
- [ ] Cibles tactiles de 44 px minimum.

## 2. En-tête, barre d'onglets, fenêtres

- [ ] Titre visible et jamais coupé : Cinzel Decorative, « Les collectionneurs » petit, espacé, gris ; « de la faille » grand, en laiton.
- [ ] Icônes + (ajout rapide), cloche et compte ; pas de bouton texte « Saisie » ni de pseudo encadré.
- [ ] Icône du compte : portrait du champion de la légende choisie ; initiale seulement si l'image ne charge pas.
- [ ] Barre d'onglets sans nombres ; icônes Fluent « filled » sur l'onglet actif.
- [ ] Boutons en Saira Semi Condensed 600, avec icônes Fluent.
- [ ] Fenêtres modales : en-tête fixe avec la croix, contenu qui défile dessous, fond bloqué.
- [ ] Toasts et bouton « Annuler » après une action.
- [ ] Adresses `#cartes`, `#collection`, `#decks`, `#echanges`, `#galerie` toujours valables, retour arrière du navigateur cohérent.

## 3. Cartes

- [ ] Recherche et filtres alignés (même hauteur, même style) ; ronds de domaine pas trop gros.
- [ ] Menu des extensions « Toutes les extensions » au-dessus de la grille.
- [ ] « Proving Grounds » : 24 exclusives puis les 45 cartes d'Origins marquées « Origins ».
- [ ] Variantes (alt-art, overnumbered, signées) affichées par défaut.
- [ ] Pas de filtre « Possédées uniquement ».
- [ ] Grille en 2 colonnes (nom, prix) ou 3, choix mémorisé.
- [ ] Chargement progressif de la grille sans saut ni clignotement.
- [ ] Mode saisie (+) : quantités modifiables directement.
- [ ] Fiche d'une carte : visuel, texte, prix et lien Cardmarket.
- [ ] Bandeau « Connecte-toi » quand on n'est pas connecté, refermable.

## 4. Collection

- [ ] Album paginé par extension, cartes manquantes grisées, pages qu'on fait glisser.
- [ ] Choix de l'extension par menu déroulant sur le titre, pas de pastilles.
- [ ] Progression « possédées / total · % » juste.
- [ ] Filtres Toutes / Possédées / Manquantes ; recherche dans l'album.
- [ ] Album adapté aux grands écrans.

## 5. Decks

- [ ] Liste en tuiles avec illustration de la légende, jamais étirée.
- [ ] Deck : bandeau illustré, onglets Cartes / Analyse / Achats, compteur fixé en bas.
- [ ] Règles officielles : champion avec le tag de champion de la légende et dans ses couleurs (vérifier Kennen, Ziggs, Nasus) ; autres champions de ces couleurs dans le deck principal.
- [ ] Analyse : courbe et contrôles de validité.
- [ ] Achats : cartes manquantes et coût.
- [ ] Export texte, copie, renommage, suppression.

## 6. Échanges

- [ ] Rubrique « En cours » : à valider, reçues, en attente, historique.
- [ ] Fiche de chaque pote : collection complète en album, filtres « Ses cartes / Nouvelles » uniquement.
- [ ] Proposition : choix parmi toutes ses cartes et toutes les miennes, filtres « Toutes / Choisies » uniquement.
- [ ] Contre-proposition, refus, annulation.
- [ ] Accepter ne modifie pas les collections ; chacun acquitte l'échange une fois fait en vrai, et sa collection est mise à jour seulement à ce moment-là.
- [ ] Test complet avec deux comptes, de la proposition à l'acquittement des deux côtés.

## 7. Compte, groupe, notifications

- [ ] Connexion Google, déconnexion, pseudo.
- [ ] Code de groupe : rejoindre, partager ; message Discord concis avec le code du groupe.
- [ ] Partage de la collection activable ou non.
- [ ] Import de la sauvegarde locale vers le compte à la première connexion.
- [ ] Cloche : contre-proposition, échange à valider, nouveau pote, nouvelles cartes, nouvelle version ; toucher une ligne ouvre directement la proposition.
- [ ] Notes de patch accessibles par un lien ; numéro de version inchangé si la refonte est invisible.

## 8. Données et compatibilité

- [ ] Mêmes chemins et champs Firestore ; `firestore.rules` inchangé.
- [ ] Collection, decks et échanges existants relus sans perte sur un compte réel.
- [ ] Sauvegarde hors connexion et réglages `localStorage` (`rb-lang`, `rb-cols`, `rb-ddv`, `rb-inv`…) relus à l'identique.
- [ ] Mises à jour visibles sans vider le cache ; visuels `s/*.webp` toujours mis en cache.
- [ ] Manifeste et icône de raccourci « La Faille » inchangés.
- [ ] Premier chargement sur téléphone pas plus lent qu'aujourd'hui.

## 9. Bascule

- [ ] Déploiement de `main` réussi (vérification du thème, construction, mise en ligne).
- [ ] Contrôle rapide en ligne sur téléphone et ordinateur.
- [ ] Version précédente repérée dans Firebase Hosting pour un retour arrière en un clic.
