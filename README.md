# Suivi des missions

Outil de suivi des opérations, des missions et des tâches d'une équipe opérationnelle de l'EPFA Guyane. Il tient dans un seul fichier HTML qui s'ouvre dans Edge ou Chrome. Rien n'est installé sur le poste et aucune connexion internet n'est nécessaire.

## Ce que fait l'outil

- Tableau de bord : retards, échéances proches, blocages, éléments en attente d'une décision.
- Fiches opération avec leurs missions, leurs tâches et un journal de faits datés.
- Préparation et comptes rendus des points hebdomadaires individuels.
- Exports Excel : un fichier par personne et un fichier global pour la direction.
- Travail à plusieurs sur un même fichier de données placé sur le réseau partagé.

## Utiliser l'outil

1. Copier `dist/Suivi_missions_DO.html` dans un dossier du réseau partagé.
2. L'ouvrir dans Edge ou Chrome par double-clic.
3. Le directeur opérationnel crée le fichier de données dans le même dossier. Les autres membres de l'équipe cliquent sur « Ouvrir un fichier » et choisissent ce fichier.
4. Chacun choisit son nom à la première ouverture.

À chaque nouvelle ouverture, le navigateur demande un clic sur « Reconnecter ». C'est une sécurité du navigateur.

Quand une nouvelle version est déposée, les anciennes copies doivent être supprimées. Deux versions différentes ouvertes sur le même fichier de données peuvent perdre des modifications. Le numéro de version s'affiche en bas de la barre latérale.

## Construire l'outil

Il faut Node.js 22 ou plus récent, sur un poste de développement.

```
npm install
npm run build
```

Le résultat est `dist/Suivi_missions_DO.html`.

## Tester

```
npm test
```

Les tests ouvrent l'outil dans Chrome ou Edge, avec un jeu de données fictif, et vérifient les écrans, la saisie, les droits, la fusion des sauvegardes et les exports Excel. Si le navigateur n'est pas trouvé : `CHROME_PATH=/chemin/vers/chrome npm test` ou `BROWSER_CHANNEL=msedge npm test`.

Pour essayer l'outil à la main avec des données fictives : `npm run demo`, puis dans l'outil, Exports, « Importer une sauvegarde », et choisir `demo/donnees-demo.json`.

## Données et confidentialité

- L'outil n'envoie rien sur internet. Les données sont enregistrées dans un fichier JSON choisi par l'utilisateur, avec une copie de secours dans le navigateur du poste.
- Le fichier de données contient des informations professionnelles de l'établissement, dont des noms de tiers. Il ne doit jamais être ajouté à ce dépôt. Le fichier `.gitignore` écarte les noms de fichiers habituels, mais la vigilance reste nécessaire.
- Chaque profil peut avoir un code d'accès, et le directeur opérationnel règle les droits des chargés et des stagiaires dans Paramètres. Codes et droits évitent les erreurs de manipulation, ils ne protègent pas les données : toute personne qui a accès en écriture au dossier peut modifier le fichier de données. La protection réelle vient des droits du dossier réseau.
- La structure du fichier est décrite dans `docs/modele-de-donnees.md`.

## Contenu du dépôt

| Dossier | Contenu |
| --- | --- |
| `src/` | code source : gabarit HTML, styles, JavaScript |
| `assets/` | logo, bannière, piliers de la charte, police Bebas Neue (licence OFL) |
| `scripts/` | construction de l'outil et génération des données fictives |
| `tests/` | tests automatiques |
| `demo/` | jeu de données fictif |
| `docs/` | modèle de données, charte graphique |

Le logo, la bannière et les piliers appartiennent à l'EPFA Guyane. Le dépôt doit rester privé.

Voir aussi `ROADMAP.md` pour la suite prévue et `CHANGELOG.md` pour l'historique.
