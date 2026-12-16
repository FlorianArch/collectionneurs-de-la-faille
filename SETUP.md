# Mise en place de Firebase

Environ 15 minutes, une seule fois. L'offre gratuite « Spark » suffit et ne demande aucune carte bancaire.

## 1. Créer le projet

1. Va sur https://console.firebase.google.com avec ton compte Google.
2. **Créer un projet**, nom : `collectionneurs-de-la-faille`.
3. Google Analytics : désactive-le, il ne sert à rien ici.
4. **Créer le projet**.

## 2. Activer la connexion Google

1. Menu de gauche : **Créer** (Build), puis **Authentication**, puis **Commencer**.
2. Onglet **Méthode de connexion** : choisis **Google**, active-le, renseigne ton e-mail d'assistance, **Enregistrer**.
3. Onglet **Paramètres**, rubrique **Domaines autorisés** : **Ajouter un domaine**, saisis `florianarch.github.io`.

## 3. Créer la base de données

1. Menu de gauche : **Créer**, puis **Firestore Database**, puis **Créer une base de données**.
2. Édition : **Standard**. Emplacement : une région européenne (par exemple `europe-west9`, Paris). Ce choix est définitif.
3. Démarre en **mode production**.
4. Onglet **Règles** : remplace tout le contenu par celui du fichier `firestore.rules` de ce dépôt, puis **Publier**.

## 4. Choisir le code du groupe

Toujours dans Firestore, onglet **Données** :

1. **Commencer une collection**, identifiant : `secret`.
2. ID du document : `group`.
3. Champ `code`, type `string`, valeur : le code que tu donneras à tes potes (par exemple une phrase courte).
4. **Enregistrer**.

Pour changer le code plus tard, modifie ce champ. Les personnes déjà membres le restent.

## 5. Récupérer la configuration de l'appli

1. Roue crantée en haut à gauche, puis **Paramètres du projet**.
2. Rubrique **Vos applications** : clique sur l'icône **Web** (`</>`).
3. Surnom : `site`. Ne coche pas Firebase Hosting. **Enregistrer l'application**.
4. Firebase affiche un bloc `firebaseConfig` avec `apiKey`, `authDomain`, `projectId`, etc.
5. Recopie ces valeurs dans `src/donnees/config.js` (ou envoie-les à Claude). Elles ne sont pas secrètes : c'est normal qu'elles soient visibles dans le dépôt public, la sécurité vient des règles.

## 6. Premier lancement

1. Ouvre https://florianarch.github.io/collectionneurs-de-la-faille/ et clique sur **Se connecter**.
2. Dans **Mon compte** : choisis ton pseudo, coche le partage, saisis le code du groupe.
3. Si tu avais déjà noté des cartes dans ce navigateur, le bouton **Importer les données de cet appareil** les envoie dans ton compte.
4. Donne le lien et le code à tes potes : ils font la même chose.
