# Historique des versions

## 4.3.0 (09/12/2026)

- Le fichier de données enregistre la version de l'outil qui l'a écrit (champ `appVersion`).
- Avertissement quand le fichier a été enregistré par une version plus récente que celle ouverte sur le poste : il faut récupérer la nouvelle version avant de continuer.
- Avertissement quand, après l'ouverture, un autre poste enregistre le fichier avec une version plus ancienne. Ce poste n'a pas été mis à jour. Le message se masque d'un clic et revient au prochain enregistrement de ce poste.
- La version de l'outil et celle du dernier enregistrement lu s'affichent dans Paramètres, rubrique Fichier de données.
- Tests : le remplissage du poste fictif ne passe plus par un script d'initialisation. Ce script faisait perdre à Chrome, de temps en temps, ce que la page écrivait avant un rechargement, et rendait deux tests de la 4.2.0 instables. L'outil n'était pas en cause.

## 4.2.0 (08/12/2026)

Tous les postes doivent passer à cette version en même temps. Une version 4.1 ouverte sur le même fichier ignore les autorisations et les codes, sans rien signaler.

- Autorisations réglables par le directeur opérationnel dans Paramètres, une grille par rôle : créer, modifier, supprimer, pour les opérations, missions, tâches, tâches ponctuelles et faits du journal. Réglages complémentaires : suppression limitée à ce qu'on a créé, accès aux comptes rendus, exports. Les réglages par défaut reproduisent la version 4.1, sauf pour les stagiaires, qui n'ont plus ni suppression ni export individuel.
- Un chargé peut être autorisé à rédiger les comptes rendus de ses propres points.
- Code d'accès par personne, demandé une fois sur chaque poste. Code de secours pour le directeur opérationnel. Le directeur opérationnel efface depuis l'écran Équipe le code d'un chargé qui l'a oublié.
- Le choix « Mes éléments » ou « Toute l'équipe » existe aussi sur les écrans En attente, Opérations et Tâches ponctuelles, et il est mémorisé sur le poste. Par défaut, tout le monde voit toute l'équipe. Avant, un chargé voyait seulement ses éléments sur le tableau de bord.
- Correction : un poste où personne n'avait encore choisi son nom avait les droits du directeur opérationnel, Paramètres compris.
- Correction : sur un navigateur sans accès direct aux fichiers, « Ouvrir un fichier » permettait à un chargé d'importer une sauvegarde, action réservée au directeur opérationnel.
- Ajout d'un `.gitignore` qui écarte les fichiers de données du dépôt.

## 4.1.0 (26/11/2026)

Première version issue du dépôt. Code découpé en fichiers, build et tests automatiques.

- Correction : un poste qui n'avait jamais ouvert l'outil pouvait ajouter trois personnes en double dans le fichier partagé à sa première connexion. Les noms de l'équipe ne sont plus préchargés, et une personne présente seulement sur un poste, jamais modifiée, n'entre plus dans le fichier.
- Correction : le bouton « Ajouter » du journal d'une mission ne faisait rien depuis la version 3.0. Seule la touche Entrée fonctionnait.
- Le choix de l'utilisateur se fait après l'ouverture du fichier partagé, sans nom présélectionné.
- Le numéro de version s'affiche en bas de la barre latérale.
- Dans les listes étroites, les pastilles passent sous l'intitulé au lieu de l'écraser.

## 4.0 (25/11/2026)

- Travail à plusieurs sur un même fichier de données : identification, fusion des sauvegardes, relecture toutes les 30 secondes.
- Droits des chargés d'opérations : missions, tâches et faits du journal.
- Traçabilité : auteur et date de la création et de la dernière modification.
- Activité récente de l'équipe sur le tableau de bord, bascule « Mes éléments / Toute l'équipe ».

## 3.4 (25/11/2026)

- Date de création et ancienneté sur chaque mission et tâche, à l'écran et dans les exports. Déduite de l'identifiant pour les éléments déjà saisis.

## 3.3 (25/11/2026)

- Responsable présélectionné à la création d'une mission ou d'une tâche, d'après le référent de l'opération.

## 3.2 (24/11/2026)

- Corrections issues de l'audit Hallmark : contrastes, défilement horizontal sur téléphone, états des boutons, animations.

## 3.0 et 3.1 (24/11/2026)

- Interface refaite selon la charte EPFA Guyane : barre latérale, logo officiel, bannière, piliers, titres en Bebas Neue.
- Recherche globale, menu « Nouveau », raccourcis, fiches par personne, cartes d'opération avec frise des phases.
- Champ « Secteur » sur les opérations.

## 2.0 (24/11/2026)

- Statut « Suspendu », champ « En attente de », journal par mission, ordre du jour du prochain point, tâches suivies dans les comptes rendus, catégories de mission.
- Masquage de l'avancement et des budgets.

## 1.0 et 1.1 (18 et 24/11/2026)

- Première version : opérations, missions, tâches, alertes, points hebdomadaires, exports Excel datés.
- Titre, sous-titre, logo et couleur principale réglables.
