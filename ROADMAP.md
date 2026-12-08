# Feuille de route

Objectif : un outil réutilisable par plusieurs équipes de l'établissement, hébergé à terme sur un serveur de l'EPFA Guyane. D'ici là, il fonctionne en local et sur le réseau partagé, sans intervention de la DSI à chaque version.

L'ordre des étapes est une proposition. À valider avec Frantz au début de chaque étape.

## Étape 1 : stabiliser le mode partagé

L'équipe de Frantz teste la version 4 sur le réseau. Cette étape corrige ce que les essais feront remonter.

- Recueillir les retours des trois chargés d'opérations après une ou deux semaines d'usage.
- Avertir quand le fichier de données a été écrit par une version plus récente de l'outil que celle ouverte (enregistrer la version dans le fichier).
- Signaler un conflit quand deux personnes ont modifié le même élément, au lieu de garder en silence la dernière sauvegarde.
- Date de dernière modification visible sur les tâches, pour repérer celles qui n'ont pas bougé depuis longtemps.
- Rubrique « sans échéance » en gris neutre. Frantz a précisé que l'absence de date est normale tant qu'aucun objectif n'est fixé.
- Échéance indicative au mois ou au trimestre, pour les tâches dont on connaît seulement l'horizon.

## Étape 2 : autorisations réglables

Demandé par Frantz. Un tableau dans Paramètres, visible du seul directeur opérationnel.

- Lignes : opérations, missions, tâches des missions, tâches ponctuelles, faits du journal.
- Colonnes : créer, modifier, supprimer. Trois niveaux : non, sur ses propres opérations, tout.
- Réglages complémentaires à confirmer : suppression limitée à ce qu'on a créé, visibilité des comptes rendus, visibilité de toute l'équipe ou de ses seules opérations, accès à l'export global, droits réduits pour les stagiaires.
- Code d'accès au profil de directeur opérationnel, pour éviter les connexions par erreur. Prévoir sa réinitialisation.

À dire clairement dans l'interface : tant que les données sont dans un fichier partagé, ces réglages cadrent l'usage et ne constituent pas une sécurité.

## Étape 3 : plusieurs équipes

- Notion d'équipe : un responsable, des membres, un fichier de données par équipe.
- Rôles configurables. Aujourd'hui le code connaît « chargé » et « stagiaire ». L'équipe habitat et commercialisation a des techniciens et des assistants techniques.
- Vocabulaire réglable par équipe : « opération », « mission », « chargé d'opérations » et « directeur opérationnel » sont écrits en dur dans l'interface et dans les exports.
- Listes par défaut adaptées à chaque équipe : types, phases, catégories, interlocuteurs.
- Nom du fichier produit neutre (aujourd'hui `Suivi_missions_DO.html`) et titre par défaut sans mention d'une direction.
- Avant de coder : rencontrer un autre directeur opérationnel et l'équipe habitat pour vérifier que le découpage opération, mission, tâche leur convient.

## Étape 4 : stockage interchangeable

Préparer le passage à un serveur sans réécrire l'interface.

- Isoler le stockage derrière une interface unique : charger, enregistrer, écouter les changements. Aujourd'hui `sync.js` et `file.js` sont appelés directement par l'interface.
- Garder le fichier partagé comme premier mode de stockage.
- Écrire un second mode pour un serveur, quand la DSI aura indiqué ce qu'elle peut héberger. Pistes à lui soumettre : une petite application avec base de données sur un serveur interne, ou une liste SharePoint avec une application déclarée dans Microsoft 365.
- Avec un serveur : comptes individuels, droits vérifiés côté serveur, historique complet des modifications.

## Dossier pour la DSI et la direction générale

À préparer quand l'usage sera confirmé.

- Note de présentation : besoin, usage constaté, bénéfices observés.
- Description des données traitées et des personnes concernées, pour le délégué à la protection des données.
- Notice d'installation et besoins d'hébergement.
- Démonstration avec le jeu de données fictif.

## Dette technique connue

- Les fichiers JavaScript partagent une portée globale. Un passage aux modules ES simplifierait les tests unitaires, à condition que le build produise toujours un seul fichier.
- L'audit Hallmark du 24/11/2026 laisse des alertes ouvertes : couleurs écrites en dur hors variables, espacements hors grille de 4 px, petites capitales espacées sur certains libellés. Les choix qui suivent la charte (fond blanc pur, bandes de couleur porteuses d'un état) sont assumés.
- `mergeDb()` n'a que des tests de bout en bout. Des tests unitaires sur des cas limites seraient utiles : horloges décalées entre postes, mission supprimée d'un côté et tâche ajoutée de l'autre.
- La synchronisation compare des heures locales à chaque poste. Un poste dont l'horloge est fausse peut faire gagner une modification plus ancienne.
- Le fichier de données est réécrit en entier à chaque sauvegarde. Sans gêne avec quelques centaines d'éléments, à surveiller au-delà.
- L'entrée du journal se modifie par une fenêtre `prompt()` du navigateur, à remplacer par une fenêtre de l'outil.
- Pas de test automatique sur le rendu des impressions.

## Idées écartées

- Hébergement sur un serveur personnel : écarté pour des raisons de confidentialité et de conformité.
- Mot de passe par utilisateur dans la version fichier : il ne protégerait rien, le fichier restant lisible et modifiable hors de l'outil.
- Microsoft Lists comme outil principal : écarté par Frantz, qui préfère l'interface sur mesure. Reste une piste de stockage pour l'étape 4.
