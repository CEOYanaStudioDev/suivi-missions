# Suivi des missions

Outil de pilotage d'une équipe opérationnelle de l'EPFA Guyane (EPFAG) : opérations, missions, tâches, échéances, blocages, points hebdomadaires et exports Excel. Le produit livré est un seul fichier HTML, ouvert dans Edge ou Chrome, sans installation.

Porteur du projet : Frantz, directeur opérationnel. Il teste l'outil avec ses trois chargés d'opérations et discute en parallèle avec la DSI d'un hébergement interne.

## Contraintes à ne jamais casser

- **Aucune installation sur les postes.** Les PC de l'établissement n'ont pas de droits administrateur. L'outil livré reste un fichier HTML autonome, utilisable sans connexion internet : bibliothèque Excel, police et images sont intégrées au build.
- **Aucune donnée réelle dans le dépôt.** Le fichier de données de l'équipe contient des prix, des noms de tiers et des positions de la direction. Il reste sur le réseau de l'établissement. Le dépôt ne contient que le jeu fictif généré par `scripts/demo-data.mjs`. Si Frantz colle des données réelles dans la conversation pour un diagnostic, ne les écris dans aucun fichier du dépôt.
- **Aucun hébergement externe pour les données.** L'option d'un serveur personnel a été écartée (RGPD, politique de sécurité). La cible est un serveur de l'établissement, après accord de la DSI.
- **Compatibilité des données.** Tout fichier de données produit par une version antérieure doit s'ouvrir. `normalize()` complète les champs manquants : toute évolution du modèle passe par là.
- **La fusion des sauvegardes est le cœur du mode partagé.** Ne modifie `src/js/sync.js` qu'avec les tests de `tests/fusion.test.mjs` au vert, et ajoute un test pour chaque nouveau cas.

## Commandes

```
npm install          # une fois
npm run build        # produit dist/Suivi_missions_DO.html
npm test             # build puis tests dans un navigateur
npm run demo         # régénère demo/donnees-demo.json
```

Les tests pilotent un Chrome ou un Edge déjà installé. Si la détection échoue : `CHROME_PATH=/chemin/vers/chrome npm test` ou `BROWSER_CHANNEL=msedge npm test`.

Lance `npm test` avant de dire qu'une modification est terminée. Un test qui échoue se corrige dans le code, pas en assouplissant le test.

## Architecture

- `src/index.html` : gabarit de la page, avec trois emplacements remplis au build.
- `src/styles/app.css` : toute la feuille de style.
- `src/js/` : le code, assemblé dans l'ordre listé dans `scripts/build.mjs`.
- `assets/` : logo officiel, bannière, piliers et police Bebas Neue.
- `scripts/build.mjs` : assemble tout dans `dist/`.
- `tests/` : tests de bout en bout (`node:test` et `playwright-core`).

Les fichiers JavaScript ne sont pas des modules. Ils sont concaténés dans une seule balise `<script>` et partagent la même portée globale. Conséquences : l'ordre de `JS_FILES` compte pour tout ce qui s'exécute au chargement, un nom déclaré deux fois casse la page, et un nouveau fichier doit être ajouté à la liste.

| Fichier | Rôle |
| --- | --- |
| `core.js` | constantes, utilitaires de date, `defaultDb()`, `normalize()` |
| `state.js` | état en mémoire (`db`, `route`, `ui`) |
| `storage.js`, `file.js` | accès au fichier de données (File System Access API), reconnexion, sauvegarde JSON |
| `user.js` | utilisateur courant, `isDO()`, `canDelete()` |
| `sync.js` | horodatage des modifications, `mergeDb()`, `persist()`, `writeFile()`, `pollFile()` |
| `domain.js` | calculs métier : alertes, compteurs, `allItems()` |
| `theme.js`, `icons.js`, `ui.js` | charte, icônes, composants d'affichage |
| `nav.js` | navigation, recherche globale, `render()` |
| `views/*.js` | un fichier par écran |
| `forms.js`, `events.js` | fenêtres de saisie, gestion centralisée des clics (`data-a`) |
| `excel.js` | exports Excel |

L'interface est rendue par des fonctions qui renvoient du HTML sous forme de chaîne. Toute valeur saisie par un utilisateur passe par `esc()` avant d'être insérée. Les actions sont portées par l'attribut `data-a` et traitées dans le `switch` de `events.js`.

## Modèle de données

Détail dans `docs/modele-de-donnees.md`. En résumé : une opération contient des missions, une mission contient des tâches et un journal de faits datés. S'y ajoutent les tâches ponctuelles hors opération, les comptes rendus des points hebdomadaires, les personnes et les paramètres.

Trois notions à ne pas confondre, parce qu'elles ont été mélangées lors des premiers essais :
- **Bloqué** : un obstacle à lever, à traiter en réunion.
- **Suspendu** (statut) : mise en pause décidée par la hiérarchie ou un partenaire. Sorti des alertes et des compteurs.
- **En attente de** : la suite dépend d'une autre personne ou d'un autre service. La valeur `DO` désigne le directeur opérationnel.

Un fait passé va dans le journal de la mission. Une tâche commence par un verbe d'action.

## Mode partagé

Plusieurs personnes ouvrent le même fichier JSON sur le réseau.
- Chaque entité porte `updatedAt` et `updatedBy`. `stampChanges()` les pose en comparant l'état courant à une empreinte prise au dernier enregistrement.
- Avant d'écrire, `writeFile()` relit le fichier et fusionne entité par entité. La version la plus récente de chaque entité l'emporte.
- Une suppression laisse une trace dans `db.deleted`, gardée 90 jours, pour qu'elle se propage aux autres postes.
- `pollFile()` relit le fichier toutes les 30 secondes.
- Chaque écriture pose `appVersion`. `checkFileVersion()` compare la version lue à celle du poste, à l'ouverture et à chaque relecture, et affiche un avertissement si le fichier vient d'une version plus récente, ou si un autre poste l'a réécrit avec une version plus ancienne.

Tout ce qui doit être partagé doit se trouver dans une entité que `flatten()` connaît : `mergeDb()` reconstruit le fichier à partir d'elles et perd le reste. C'est pour ça que les autorisations et le code du DO sont dans `settings`, et le code d'une personne dans sa fiche.

Limites connues : deux modifications de la même entité dans la même demi-minute, la dernière gagne. Un fichier remplacé à la main peut faire réapparaître des éléments supprimés.

## Rôles

L'utilisateur choisit son nom au premier lancement. Chaque profil peut avoir un code d'accès, demandé une fois par poste. Les droits et les codes sont appliqués par l'interface : ils évitent les erreurs, ils ne protègent pas contre une modification directe du fichier. Ne présente jamais ce contrôle comme une sécurité.

- **Directeur opérationnel** : tout, quels que soient les réglages.
- **Chargé d'opérations, stagiaire** : droits réglés par le DO dans Paramètres, une grille par rôle (`settings.permissions`). Les réglages par défaut reproduisent la version 4.1 : le chargé crée et modifie missions, tâches, tâches ponctuelles et faits du journal, supprime ce qu'il a créé, lit ses comptes rendus, n'a ni l'export global ni la main sur les opérations. Le stagiaire a les mêmes droits, sans suppression ni export.
- L'équipe et les paramètres restent réservés au DO.

Tous les contrôles passent par `user.js` : `canCreate()`, `canEdit()`, `canRemove()`, `canSeeMeetings()`, `canWriteMeeting()`, `canExportPerson()`, `canExportGlobal()`. Une vue masque le bouton, `events.js` refuse l'action, le formulaire revérifie à l'enregistrement. Les actions réservées au DO quels que soient les réglages sont dans `DO_ONLY` (`events.js`).

Niveau « les siennes » : opérations dont la personne est référente et leur contenu, missions et tâches dont elle est responsable. Pour un stagiaire, s'y ajoutent les opérations de son référent. Pour les tâches ponctuelles et le journal, ce qu'elle a créé compte aussi. Hors de ses opérations, elle crée seulement à son nom.

Un poste où personne n'a choisi son nom n'a aucun droit, sauf à la toute première installation (aucune personne, aucun code), pour que le DO puisse préparer l'outil.

## Charte graphique

Référence : `docs/charte/EPFA_Design_System_v1.1.md`. Règles appliquées dans l'outil :
- Couleur principale gris foncé `#2B2A29`, fonds blancs ou `#F0F1EB`.
- Les sept couleurs sectorielles identifient un domaine d'intervention. Elles ne signalent jamais un état (retard, succès).
- Le logo et les piliers s'utilisent tels que fournis dans `assets/`, sans recoloration ni recadrage. Un pilier seul est interdit.
- Titres en Bebas Neue, intégrée au build. DIN et Avenir sont sous licence : l'outil les utilise si elles sont installées sur le poste, sinon Segoe UI.
- Un état n'est jamais porté par la couleur seule : toujours une icône ou un libellé avec.
- Contrastes : 4,5:1 pour le texte, 3:1 pour le contour des champs.

## Textes de l'interface et échanges avec Frantz

Frantz veut des réponses franches, factuelles, sur un ton détendu, et il lit les textes de l'outil avec attention. Pour tout texte en français (interface, documentation, messages) :
- Pas de tiret long, pas de tournure « pas X, mais Y », pas d'énumération par trois pour faire joli.
- Pas de gras ni d'emoji décoratifs, pas de phrase de conclusion qui répète ce qui précède.
- Tutoiement dans l'interface, phrases courtes, le mot courant plutôt que le mot recherché.
- Dis ce qui a été testé et ce qui ne l'a pas été. Signale un défaut trouvé en cours de route, même s'il vient d'une version précédente.

## Versions

Le numéro de version est dans `package.json` et s'affiche en bas de la barre latérale. À chaque livraison : incrémente la version, ajoute une entrée à `CHANGELOG.md`. En mode partagé, tous les postes doivent ouvrir la même version : rappelle-le quand une livraison touche à la synchronisation ou au modèle de données.
