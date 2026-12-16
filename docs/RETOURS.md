# Retours de Florian : règles à respecter

Ce fichier recense toutes les critiques et demandes de Florian sur l'appli.
**À relire avant chaque modification, et à vérifier point par point avant chaque mise en ligne.**
Les nouvelles critiques ne s'ajoutent ici qu'après accord de Florian (on lui demande à chaque fois), dans la bonne rubrique, avec la date.

## Principes généraux

- **Pas d'aspect « vibecodé ».** Pas de textes d'explication inutiles à l'écran, pas de charte générique d'IA (dégradés, doré brillant, bleu nuit). Un titre court, des libellés, des états vides en une phrase. *(1re version, déc. 2026)*
- **Doit ressembler à une vraie appli mobile native**, pas à une page faite à la main. *(15/12/2026)*
- **Éviter au maximum le défilement.** Chaque écran doit tenir sur la hauteur du téléphone, sinon on pagine (glissement horizontal) plutôt que de faire défiler. *(15/12/2026)*
- **Disposition naturelle.** Les éléments doivent être alignés et harmonieux (mêmes hauteurs, mêmes fonds, mêmes bordures pour les contrôles d'une même rangée). *(15/12/2026)*
- **Rien ne doit être coupé ni dépasser** : ni texte tronqué, ni élément qui passe sous un bandeau. *(15/12/2026)*
- **Les images ne doivent jamais être étirées ou déformées.** *(15/12/2026)*
- **Rien ne doit clignoter quand on appuie sur un bouton.** *(15/12/2026)*
- Entièrement gratuit (offre Firebase Spark), en français, nom de Florian absent de l'adresse. Style de référence : `STYLE_UI.md` du projet (valeurs dans `theme.css`), aux couleurs de Riftbound. *(déc. 2026, mis à jour le 16/12/2026)*
- Vérifier sur téléphone (320 à 430 px de large) **et** sur ordinateur avant de livrer.

## En-tête

- Le titre de l'appli doit être visible en haut, **jamais coupé**. *(15/12/2026)*
- Police du titre : **Cinzel Decorative**. « Les collectionneurs » en petit, espacé, gris ; « de la faille » en grand, en laiton. *(15/12/2026)*
- Pas de bouton texte « Saisie » ni de pseudo dans un cadre : des icônes (+ ajout rapide, cloche, icône du compte). *(15/12/2026)*
- Icône du compte : **portrait officiel du champion d'une légende**, choisi par l'utilisateur (l'initiale ne sert que si l'image ne charge pas). *(15/12/2026)*

## Boutons, onglets, barre du bas

- Les textes des boutons doivent être soignés : police des titres (Saira Semi Condensed 600), pas la police système. *(15/12/2026)*
- Mettre des icônes dans les boutons quand c'est possible, prises dans le jeu d'icônes Fluent UI, sur https://fluenticons.co uniquement. *(15/12/2026, lien noté le 16/12/2026)*
- **Pas de nombres dans la barre d'onglets du bas.** *(15/12/2026)*

## Onglets Cartes et Collection

- **Rôles séparés, sans filtre en double** : Cartes = la base pour chercher, saisir et construire ; Collection = le classeur pour la progression et les manquantes. Pas de « Possédées uniquement » dans Cartes. *(15/12/2026)*

### Cartes

- Bien tel quel. Les ronds de couleur (domaines) ne doivent pas être trop gros. *(15/12/2026)*
- La recherche et les filtres doivent être alignés et harmonieux (même hauteur, même style). *(15/12/2026)*

### Collection

- Album à pages par extension (cartes manquantes grisées, pages qu'on fait glisser). *(15/12/2026)*
- Choix de l'extension par un **menu déroulant sur le titre**, pas des pastilles qui dépassent. *(15/12/2026)*

## Onglet Decks

- Liste en tuiles avec illustration de la légende ; dans un deck, bandeau illustré + onglets Cartes / Analyse / Achats, compteur fixé en bas. *(15/12/2026)*
- Illustrations jolies pour chaque légende, **jamais étirées**. *(15/12/2026)*
- La construction de deck suit les **règles officielles** : le champion choisi porte le même tag de champion que la légende, dans ses couleurs ; les autres champions de ces couleurs vont dans le deck principal. *(15/12/2026)*

## Onglet Échanges

- Accès à la **collection complète** de chaque pote. *(15/12/2026)*
- Pour chaque pote : sa collection + un onglet pour **faire une demande d'échange**, en choisissant parmi **toutes ses cartes et toutes les miennes**. *(15/12/2026)*
- Une proposition reçue s'annonce par une **notification sur une cloche en haut à droite** ; toucher la ligne de la notification ouvre **directement la proposition**. *(15/12/2026)*
- **Pas de filtres inutiles** : seulement « Ses cartes / Nouvelles » dans sa collection, « Toutes / Choisies » dans Échanger. *(15/12/2026)*
- Les échanges en cours doivent se **voir et se valider ailleurs que dans la cloche** (rubrique « En cours »). *(15/12/2026)*
- **L'échange se fait en vrai : accepter ne modifie pas les collections.** Une fois accepté, chacun **acquitte** l'échange quand les cartes ont réellement été échangées, et c'est seulement là que sa collection est mise à jour. *(15/12/2026)*

## Versions

- Versionnage **X.Y.Z**, en bêta tant que X = 0. À chaque nouvelle version : une **notification** dans l'appli et une **note de patch** accessible par un lien. *(15/12/2026)*
- **Ne pas spammer les potes de notifications** : changer de version avec parcimonie, en regroupant les modifications. *(15/12/2026)*

## Messages et partage

- Message de partage Discord : concis, et **ne pas oublier le code du groupe**. *(15/12/2026)*
