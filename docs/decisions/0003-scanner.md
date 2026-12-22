# 0003 : Scanner de cartes dans le navigateur

Date : 2026-12-22 · Statut : accepté, en test chez les potes (0.4.0)

## Contexte
Florian veut scanner une carte avec le téléphone pour ouvrir sa fiche (collection, lien Cardmarket). Contraintes : gratuit, pas de serveur, pas de nouvelle dépendance, aucune photo envoyée.

## Décision
- **Reconnaissance par l'image**, dans l'appareil : chaque visuel devient une empreinte de 16 × 22 points (`public/empreintes.bin`, environ 1,5 Mo, chargé à l'ouverture du scanner). L'image du cadre est comparée à toutes, sur plusieurs positions et tailles (`src/donnees/empreinte.js`), dans un fil à part (`scanner.worker.js`).
- On compare les contrastes locaux, et la zone de texte compte peu : cela résiste mieux à la lumière et aux cartes en français.
- Une carte n'est acceptée qu'après plusieurs images d'accord, avec un écart suffisant sur la suivante.
- Versions presque identiques (rééditions, signatures) : l'appli demande laquelle.

## Écarté
- Lecture du texte ou du numéro (OCR) : bibliothèque lourde, numéro trop petit pour la caméra.
- Service de reconnaissance en ligne : payant, et les photos sortiraient du téléphone.

## Limites
- Mesuré sur des photos simulées seulement : 99 % de bons noms (photo moyenne), 93 % (texte différent), 85 % (mauvaise photo). À confirmer avec de vraies cartes.
- Le scanner ne sait pas si une carte est foil.
- Nouvelles cartes ou nouveaux visuels : relancer `npm run empreintes`.
