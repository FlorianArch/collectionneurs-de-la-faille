# STYLE_UI.md — Charte de l'interface

> Résumé pour s'y retrouver vite. Les valeurs ne sont écrites qu'à un seul endroit, `theme.css` : ne pas les recopier ici ni ailleurs.

## Où trouver quoi

| Sujet | Fichier |
|---|---|
| Couleurs, rayons, polices, tailles de texte, espacements (valeurs) | `theme.css` |
| Pourquoi ces choix | `docs/decisions/0001-theme.md` |
| Critiques et règles de Florian (à relire avant toute modification) | `docs/RETOURS.md` |
| Tous les composants rendus avec le thème | page `#galerie` de l'appli |
| Vérification automatique (aucune valeur en dur hors de `theme.css`) | `npm run check` |

## L'essentiel

- **Sombre seulement**, fonds anthracite légèrement chauds ; pas de bleu nuit, pas de dégradés, pas de doré brillant.
- **Accent laiton terne**, réservé à ce qui est actionnable ou actif. Les visuels des cartes portent la couleur, l'interface reste en retrait.
- **Polices :** Cinzel Decorative pour le seul nom de l'appli dans l'en-tête ; Saira Semi Condensed 600 pour les titres et les boutons ; police système pour le reste. Cinq tailles de texte.
- **Formes :** rayon de 2 px partout, comme les cadres des cartes.
- **Icônes :** Fluent UI System Icons, à prendre **uniquement sur https://fluenticons.co** ; « regular » partout, « filled » pour l'onglet actif. Une icône dans les boutons quand c'est possible.
- **Aspect d'appli mobile native :** chaque écran tient sur la hauteur du téléphone, sinon pagination par glissement ; cibles tactiles de 44 px minimum ; barre d'onglets sans nombres.
- **Sobriété :** pas de texte d'explication, un titre court, des libellés, des états vides en une phrase.
- **Stabilité :** contrôles d'une même rangée alignés ; rien de coupé ; aucune image étirée ; rien ne clignote quand on appuie.

## Ajouter une icône

1. La chercher sur https://fluenticons.co (nom anglais : « bell », « delete »…), en taille **24** et en style **Regular**, plus **Filled** si c'est un onglet de la barre du bas.
2. Copier le SVG et n'en garder que le tracé (`<path d="…">`) dans `src/composants/icones.svg`, sous la forme `<symbol id="i-nom" viewBox="0 0 24 24">…</symbol>`. La version Filled prend le suffixe `-f` (`i-cards-f`).
3. Aucune couleur dans le SVG (ni `fill`, ni `stroke`) : la couleur vient du texte, donc de `theme.css`.
4. L'utiliser avec `<Icone n="nom" />`.
5. Si l'icône n'existe pas sur fluenticons.co, demander à Florian plutôt que d'en dessiner une ou de prendre un autre jeu.
