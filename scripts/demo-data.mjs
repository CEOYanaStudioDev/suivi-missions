// Génère un jeu de données FICTIF pour les essais et les tests automatiques.
// Les dates sont calculées par rapport au jour de génération, pour que les alertes
// (retard, échéance proche) restent parlantes quel que soit le jour.
// Usage : node scripts/demo-data.mjs  ->  demo/donnees-demo.json
// Aucune donnée réelle ne doit entrer dans ce fichier : noms, opérations et prestataires sont inventés.
import { writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

export function makeDemo(now = new Date()) {
  const day = 864e5;
  const pad = n => String(n).padStart(2, '0');
  const iso = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  const inDays = n => iso(new Date(now.getTime() + n * day));
  let seq = 0;
  // Identifiant au format de l'outil : horodatage en base 36 suivi de 5 caractères.
  const id = (daysAgo = 10) => {
    seq++;
    const ts = now.getTime() - daysAgo * day - seq * 60000;
    return ts.toString(36) + ('0000' + seq.toString(36)).slice(-5);
  };
  const stamp = (daysAgo, by) => ({ updatedAt: new Date(now.getTime() - daysAgo * day).toISOString(), updatedBy: by });

  const camille = { id: id(40), name: 'Camille DURAND', role: 'charge', attachedTo: null, active: true };
  const theo = { id: id(40), name: 'Théo MARTIN', role: 'charge', attachedTo: null, active: true };
  const ines = { id: id(40), name: 'Inès BERNARD', role: 'charge', attachedTo: null, active: true };
  const noa = { id: id(12), name: 'Noa PETIT', role: 'stagiaire', attachedTo: camille.id, active: true };

  const task = (title, o = {}) => ({
    id: id(o.age ?? 8), title, ownerId: o.owner ?? '', due: o.due ?? '', status: o.status ?? 'À faire',
    blocked: !!o.blockReason, blockReason: o.blockReason ?? '', waitingFor: o.wait ?? '', notes: o.notes ?? '',
    ...(o.by ? { createdBy: o.by, ...stamp(o.touched ?? 1, o.by) } : {})
  });
  const mission = (title, category, owner, tasks, o = {}) => ({
    id: id(o.age ?? 15), title, ownerId: owner, due: o.due ?? '', status: o.status ?? 'En cours',
    blocked: !!o.blockReason, blockReason: o.blockReason ?? '', waitingFor: o.wait ?? '', notes: o.notes ?? '',
    category, tasks, journal: (o.journal ?? []).map(([d, text]) => ({ id: id(5), date: d, text }))
  });
  const op = (name, type, phase, owner, sector, missions, o = {}) => ({
    id: id(30), name, type, phase, ownerId: owner, sector, progress: o.progress ?? 0,
    budgetPrev: o.prev ?? '', budgetEng: o.eng ?? '', budgetPaye: o.paye ?? '', notes: o.notes ?? '', missions
  });

  const tLate = task('Relancer le bureau d\'études ALPHA pour le rendu de l\'AVP', { owner: camille.id, due: inDays(-3), notes: 'Rendu attendu depuis la dernière réunion' });
  const tSoon = task('Préparer l\'ordre de service de démarrage', { owner: camille.id, due: inDays(2) });
  const tWaitDO = task('Valider le DCE du marché de travaux', { owner: camille.id, due: inDays(4), wait: 'DO' });
  const tDone = task('Transmettre le dossier de consultation au pôle commande publique', { owner: camille.id, status: 'Terminé' });
  const tNoDate = task('Planifier la réunion de coordination avec la commune', { owner: camille.id });
  const tNoa = task('Mettre à jour le tableau des concessionnaires', { owner: noa.id, due: inDays(9), by: noa.id, touched: 0.1 });
  const tTheo1 = task('Répondre aux questions du géotechnicien BETA', { owner: theo.id, due: inDays(6), wait: 'Prestataire', by: theo.id, touched: 0.5 });
  const tTheo2 = task('Préparer la note de programmation', { owner: theo.id, due: inDays(12) });
  const tInes1 = task('Transmettre le projet de division parcellaire', { owner: ines.id, wait: 'DF' });
  const tInes2 = task('Mettre à jour le planning prévisionnel', { owner: ines.id, due: inDays(1), by: ines.id, touched: 2 });
  const tSusp = task('Lancer la consultation de maîtrise d\'œuvre', { owner: theo.id, status: 'Suspendu', wait: 'DG', notes: 'Mise en attente de l\'arbitrage sur le périmètre' });

  const operations = [
    op('ZAC DES PALMIERS TRANCHE 1', 'ZAC', 'Réalisation', camille.id, 'Aménagement urbain', [
      mission('Travaux de viabilisation', 'Travaux', camille.id, [tLate, tSoon, tWaitDO, tDone, tNoDate], {
        journal: [[inDays(-12), 'Notification du marché de travaux'], [inDays(-5), 'Réunion de préparation de chantier']]
      }),
      mission('Raccordements concessionnaires', 'Travaux', camille.id, [tNoa,
        task('Déposer la demande de raccordement électrique', { owner: camille.id, due: inDays(20) })
      ], { blockReason: 'Tracé du réseau à confirmer par le concessionnaire', due: inDays(10) })
    ], { progress: 45, prev: 4200000, eng: 1850000, paye: 920000 }),
    op('ZAC DES PALMIERS TRANCHE 2', 'ZAC', 'Études pré-opérationnelles', theo.id, 'Aménagement urbain', [
      mission('Études géotechniques', 'Études', theo.id, [tTheo1,
        task('Valider le programme des sondages', { owner: theo.id, status: 'Terminé' })
      ], { journal: [[inDays(-20), 'Autorisation de démarrage des investigations']] }),
      mission('Étude de programmation', 'Études', theo.id, [tTheo2]),
      mission('Maîtrise d\'œuvre des espaces publics', 'Études', theo.id, [tSusp], { status: 'Suspendu', wait: 'DG' })
    ], { progress: 20, prev: 650000, eng: 180000, paye: 60000 }),
    op('OIN 90 SAVANE DES ORCHIDÉES', 'OIN', 'Études préalables', ines.id, 'Habitat', [
      mission('Schéma directeur', 'Études', ines.id, [tInes2,
        task('Valider le cahier des charges actualisé', { owner: ines.id, due: inDays(7), wait: 'DO' })
      ]),
      mission('Lot équipement scolaire', 'Foncier et commercialisation', ines.id, [tInes1,
        task('Obtenir l\'avis de la direction sur le prix du lot', { owner: ines.id, wait: 'DG' })
      ], { journal: [[inDays(-9), 'Note d\'estimation du prix transmise à la direction']] })
    ], { progress: 10 }),
    op('OIN 91 PORTE DES AWARAS', 'OIN', 'Études pré-opérationnelles', ines.id, 'Développement économique', [
      mission('Demande de subvention', 'Financement', ines.id, [
        task('Déposer l\'appel de fonds', { owner: ines.id, due: inDays(45) })
      ])
    ]),
    op('LOTISSEMENT LES MANGUIERS', 'Permis d\'aménager', 'Clôture', camille.id, 'Action foncière', [
      mission('Rétrocession des espaces publics', 'Gouvernance et concertation', camille.id, [
        task('Suivre la délibération du conseil municipal', { owner: camille.id, wait: 'Commune' })
      ], { journal: [[inDays(-30), 'Procès-verbal de levée des réserves transmis à la commune']] })
    ], { progress: 95, prev: 1200000, eng: 1180000, paye: 1150000 })
  ];

  const adhoc = [
    { id: id(4), title: 'Préparer le support du comité de direction', ownerId: 'DO', due: inDays(5), status: 'En cours', blocked: false, blockReason: '', waitingFor: '', notes: '' },
    { id: id(3), title: 'Compléter le tableau de bord trimestriel', ownerId: theo.id, due: inDays(-1), status: 'À faire', blocked: false, blockReason: '', waitingFor: '', notes: 'Issue du point de la semaine dernière' }
  ];

  const meetings = [
    { id: id(7), personId: camille.id, date: inDays(-7), notes: 'Avancement des travaux de la tranche 1.', decisions: 'Priorité au démarrage du chantier', actions: '',
      nextAgenda: 'Raccordements concessionnaires\nClôture du lotissement Les Manguiers', linkedItems: [tLate.id, tSoon.id, tWaitDO.id] },
    { id: id(6), personId: theo.id, date: inDays(-6), notes: 'Point sur les études de la tranche 2.', decisions: '', actions: '',
      nextAgenda: 'Note de programmation', linkedItems: [tTheo1.id, tTheo2.id] }
  ];

  return {
    version: 3,
    savedAt: now.toISOString(),
    settings: {
      alertDays: 14, datePrefix: 'aaaa.mm.jj_', budgetInIndividual: false,
      appTitle: 'Suivi des missions', appSubtitle: 'Équipe de démonstration · données fictives',
      logo: '', themeColor: '#2B2A29', officialLogo: true, showBanner: true, showProgress: true, showBudget: true,
      categories: ['Études', 'Travaux', 'Foncier et commercialisation', 'Financement', 'Gouvernance et concertation', 'Autre'],
      interlocutors: ['DO', 'DG', 'DA', 'DF', 'MOE', 'Commune', 'Prestataire', 'Prospect'],
      types: ['ZAC', 'OIN', 'Permis d\'aménager', 'Autre'],
      phases: ['Études préalables', 'Études pré-opérationnelles', 'Études opérationnelles', 'Réalisation', 'Clôture']
    },
    people: [camille, theo, ines, noa],
    operations, adhoc, meetings, deleted: []
  };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const root = join(dirname(fileURLToPath(import.meta.url)), '..');
  mkdirSync(join(root, 'demo'), { recursive: true });
  writeFileSync(join(root, 'demo/donnees-demo.json'), JSON.stringify(makeDemo(), null, 2), 'utf8');
  console.log('demo/donnees-demo.json généré (données fictives).');
}
