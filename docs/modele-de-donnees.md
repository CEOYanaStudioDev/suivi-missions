# Modèle de données

Les données d'une équipe tiennent dans un fichier JSON. La fonction `normalize()` de `src/js/core.js` complète les champs absents à l'ouverture, ce qui permet de lire les fichiers produits par les versions précédentes.

## Structure générale

```
{
  version, appVersion, savedAt,
  settings: { ... },
  people: [ personne ],
  operations: [ opération { missions: [ mission { tasks: [ tâche ], journal: [ fait ] } ] } ],
  adhoc: [ tâche ponctuelle ],
  meetings: [ compte rendu ],
  deleted: [ trace de suppression ]
}
```

## Version

`appVersion` est la version de l'outil qui a écrit le fichier, posée à chaque enregistrement depuis la 4.3.0. Un fichier sans ce champ vient d'une version antérieure, ou a été réécrit par un poste resté sur une version antérieure, qui ne connaît pas le champ et le supprime. `version` est un ancien numéro de format, fixé à 3, qui n'est plus utilisé.

## Identifiants

Un identifiant est l'heure de création en millisecondes, écrite en base 36, suivie de cinq caractères aléatoires. `createdFromId()` en déduit la date de création des éléments saisis avant l'ajout du champ `createdAt`.

## Champs communs de traçabilité

Renseignés à partir de la version 4, au fil des créations et des modifications. `createdAt` ne concerne que les missions et les tâches.

| Champ | Contenu |
| --- | --- |
| `createdAt` | date et heure de création (ISO). Non modifiable dans l'interface. |
| `createdBy` | identifiant de la personne qui a créé l'élément, ou `DO` |
| `updatedAt` | date et heure de la dernière modification. Sert à la fusion. |
| `updatedBy` | identifiant de la dernière personne qui a modifié l'élément |

## Personne

| Champ | Contenu |
| --- | --- |
| `id`, `name` | identifiant et nom affiché |
| `role` | `charge` ou `stagiaire` |
| `attachedTo` | pour un stagiaire : identifiant du chargé référent, ou `DO` |
| `active` | `false` pour une personne archivée |
| `code` | facultatif, depuis la 4.2 : `{ salt, hash }`, empreinte PBKDF2 (SHA-256, 100 000 itérations) du code d'accès. Le code lui-même n'est jamais enregistré. |

Le directeur opérationnel n'est pas dans la liste. Il est désigné partout par la valeur `DO`.

## Opération

| Champ | Contenu |
| --- | --- |
| `name`, `type`, `phase` | nom, type et phase (listes réglables dans les paramètres) |
| `ownerId` | chargé référent |
| `sector` | secteur d'intervention de la charte, facultatif |
| `progress` | avancement déclaré, de 0 à 100 |
| `budgetPrev`, `budgetEng`, `budgetPaye` | montants en euros, facultatifs |
| `notes` | texte libre |
| `missions` | liste des missions |

## Mission, tâche et tâche ponctuelle

Les trois partagent les mêmes champs. Une mission porte en plus `category`, `tasks` et `journal`.

| Champ | Contenu |
| --- | --- |
| `title` | intitulé |
| `ownerId` | responsable. Vide sur une mission : le référent de l'opération. Vide sur une tâche : le responsable de la mission. |
| `due` | échéance au format `AAAA-MM-JJ`, ou vide |
| `status` | `À faire`, `En cours`, `En attente`, `Suspendu` ou `Terminé` |
| `blocked`, `blockReason` | point de blocage et nature de l'obstacle |
| `waitingFor` | interlocuteur dont dépend la suite. `DO` pour le directeur opérationnel. |
| `notes` | texte libre |

Une tâche dont la mission est suspendue est traitée comme suspendue.

## Fait du journal

`id`, `date` (peut être vide pour un fait ancien non daté), `text`.

## Compte rendu de point hebdomadaire

| Champ | Contenu |
| --- | --- |
| `personId` | personne concernée |
| `date` | date du point |
| `notes`, `decisions` | échanges et décisions, une décision par ligne |
| `linkedItems` | identifiants des tâches suivies pendant le point. Leur état courant est affiché à la lecture. |
| `actions` | nouvelles actions, une par ligne |
| `nextAgenda` | ordre du jour du prochain point, un sujet par ligne |

## Trace de suppression

`{ id, at, by }`. Gardée 90 jours. Elle évite qu'un élément supprimé sur un poste soit réintroduit par la sauvegarde d'un autre poste.

## Paramètres

| Champ | Contenu |
| --- | --- |
| `appTitle`, `appSubtitle` | titre et sous-titre de l'outil |
| `logo`, `officialLogo` | logo personnalisé (image encodée) ou logo officiel intégré |
| `themeColor`, `showBanner` | couleur principale, affichage de la bannière |
| `alertDays` | seuil en jours de l'alerte « échéance proche » |
| `datePrefix` | préfixe des fichiers exportés. Codes `aaaa`, `aa`, `mm`, `jj`. |
| `showProgress`, `showBudget`, `budgetInIndividual` | affichage de l'avancement et des budgets |
| `types`, `phases`, `categories`, `interlocutors` | listes de valeurs proposées à la saisie |
| `permissions` | depuis la 4.2 : autorisations par rôle, voir ci-dessous |
| `doCode` | depuis la 4.2 : `null`, ou `{ salt, hash, rsalt, rhash }`, empreintes du code d'accès du DO et de son code de secours |

## Autorisations

`settings.permissions` contient une entrée par rôle, `charge` et `stagiaire`, de même forme :

```
{
  grid: { op, mission, task, adhoc, journal : { create, edit, delete } },
  deleteOnlyCreated,   // suppression limitée à ce que la personne a créé
  meetings,            // 'none', 'read' ou 'write' : comptes rendus de ses propres points
  exportPerson,        // export Excel individuel
  exportGlobal         // export global de l'équipe
}
```

Chaque case de la grille vaut `none` (non), `own` (les siennes) ou `all` (toutes). Un fichier sans ce bloc, ou avec un bloc incomplet, est complété par `normalizePermissions()` avec les valeurs par défaut, qui reproduisent les droits de la version 4.1. Une valeur inconnue est remplacée par la valeur par défaut.

Le directeur opérationnel n'a pas d'entrée : il a tous les droits.

## Ce qui est stocké sur le poste

Dans le navigateur de chaque poste, hors du fichier partagé :
- une copie de secours des données (`localStorage`, clé `suiviDO_donnees`) ;
- le nom de l'utilisateur choisi (`localStorage`, clé `suiviDO_utilisateur`) ;
- l'empreinte des codes déjà saisis sur ce poste, par profil (`localStorage`, clé `suiviDO_acces`). Si le code change, il est redemandé ;
- le choix « Mes éléments » ou « Toute l'équipe », par profil (`localStorage`, clé `suiviDO_vue`) ;
- la référence du fichier de données ouvert (`IndexedDB`, base `suiviDO`).

## Données personnelles

Le fichier contient les noms des membres de l'équipe et l'historique de leurs saisies. Les textes libres peuvent contenir des noms de tiers : particuliers, prospects, prestataires. Ce point est à présenter au délégué à la protection des données avant tout déploiement élargi.
