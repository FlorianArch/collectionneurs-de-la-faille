# 0001 : Thème de l'interface

Date : 2026-12-15 · Statut : accepté · Mise à jour 2026-12-15 : jeu d'icônes Fluent

## Contexte
Appli web de collection et de decks Riftbound, utilisée par un petit groupe d'amis : consulter sa collection, préparer un deck, trouver des échanges. Usage surtout sur téléphone (soirées de jeu, magasin), PC correct. Page web sans kit de composants. Pas de charte imposée : l'ambiance vient des visuels des cartes, l'interface reste en retrait. Usage souvent le soir.

## Décision
- Accent : laiton terne `#b49a63`. Clin d'œil à l'or des cadres Riftbound sans reprendre le doré brillant, devenu le réflexe des interfaces « fantasy » générées. Réservé à ce qui est actionnable ou actif.
- Fonds et gris : anthracite légèrement chaud (`#131315`, `#1a1a1d`, `#222226`), gris de texte teintés chaud. On évite le bleu nuit, trop associé aux thèmes générés.
- États : vert, orange, rouge et bleu désaturés, limités à des voyants et icônes.
- Police et échelle de texte : Saira Semi Condensed (600) pour les titres, Cinzel Decorative (700) pour le seul nom de l'appli dans l'en-tête (« Les collectionneurs » petit, espacé, gris ; « de la faille » grand, en laiton), police système pour le reste. 5 tailles : 12, 15, 17, 22, 28 px.
- Rayon et formes : 2 px partout, comme les cadres des cartes.
- Densité et espacement : moyenne. Grille de cartes serrée ; listes en lignes pour la collection, les decks et les échanges. Échelle 4 à 64 px.
- Clair / sombre : sombre seulement.
- Icônes : Fluent UI System Icons (Microsoft, licence MIT), prises sur https://fluenticons.co, en version « regular » ; version « filled » pour l'onglet actif de la barre du bas. Taille 20 px dans l'interface, 24 px dans la barre d'onglets. La puissance des cartes s'écrit en toutes lettres, Fluent n'ayant pas d'épée.

## Conséquences
- Les visuels des cartes portent la couleur ; l'interface ne colore que l'action et l'état.
- Pas de texte d'explication sur les écrans : un titre court, des libellés, des états vides en une phrase.
- Cibles tactiles de 44 px minimum, utilisable d'une main.
- Contraste vérifié : texte 14,5:1, texte secondaire 7:1, accent 6,8:1, bordures de champs 3,2:1 sur le fond.
- `tools/check-tokens.sh` bloque le déploiement si une couleur ou un rayon est écrit en dur hors de `theme.css`. Page de référence : `#galerie`.
