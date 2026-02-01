// admin/offres/en-cours/data/mockData.js
export const mockProjectsData = [
  {
    id: 'project-1',
    projectName: 'Laboratoire Équipement Scientifique',
    reference: 'PROJ-SCI-2024-001',
    type: 'consultation',
    status: 'published',
    publicationDate: '2024-01-15',
    submissionDeadline: '2024-03-20',
    offersOpeningDate: '2024-03-25',
    totalBudget: '45,800,000 DA',
    lots: [
      {
        lotId: 1,
        lotName: 'Microscopes & Imagerie',
        description: 'Équipement de microscopie avancée'
      },
      {
        lotId: 2,
        lotName: 'Instruments Chimie',
        description: 'Équipement d\'analyse chimique'
      },
      {
        lotId: 3,
        lotName: 'Sécurité Laboratoire',
        description: 'Équipement de sécurité'
      }
    ],
    offers: [
      {
        id: 'offer-1',
        fournisseurId: 'fourn-1',
        fournisseurName: 'Tech Solutions SARL',
        fournisseurEmail: 'contact@techsolutions.dz',
        fournisseurPhone: '+213 550 123 456',
        fournisseurAddress: '123 Rue Didouche Mourad, Alger',
        registrationDate: '2022-05-15',
        submissionDate: '2024-02-10',
        status: 'submitted',
        documents: [
          { name: 'Offre_Technique.pdf', type: 'technical', size: '2.4 MB' },
          { name: 'Offre_Financière.pdf', type: 'financial', size: '1.8 MB' },
          { name: 'Certificat_Qualité.pdf', type: 'certificate', size: '1.2 MB' }
        ],
        lots: [
          {
            lotId: 1,
            lotName: 'Microscopes & Imagerie',
            selected: true,
            note: 'Complète conformité technique'
          },
          {
            lotId: 2,
            lotName: 'Instruments Chimie',
            selected: true,
            note: 'Échantillons fournis'
          },
          {
            lotId: 3,
            lotName: 'Sécurité Laboratoire',
            selected: false
          }
        ]
      },
      {
        id: 'offer-2',
        fournisseurId: 'fourn-2',
        fournisseurName: 'Lab Instruments Group',
        fournisseurEmail: 'info@labinstruments.dz',
        fournisseurPhone: '+213 551 987 654',
        fournisseurAddress: '456 Avenue des Frères Bouadou, Oran',
        registrationDate: '2021-08-22',
        submissionDate: '2024-02-12',
        status: 'submitted',
        documents: [
          { name: 'Proposition_Technique.pdf', type: 'technical', size: '3.1 MB' },
          { name: 'Certificat_ISO.pdf', type: 'certificate', size: '0.9 MB' }
        ],
        lots: [
          {
            lotId: 1,
            lotName: 'Microscopes & Imagerie',
            selected: true,
            note: 'Délai livraison: 30 jours'
          },
          {
            lotId: 2,
            lotName: 'Instruments Chimie',
            selected: false
          },
          {
            lotId: 3,
            lotName: 'Sécurité Laboratoire',
            selected: true,
            note: 'Garantie 3 ans'
          }
        ]
      },
      {
        id: 'offer-3',
        fournisseurId: 'fourn-3',
        fournisseurName: 'Science Equipment Ltd',
        fournisseurEmail: 'sales@science-equipment.dz',
        fournisseurPhone: '+213 552 456 789',
        fournisseurAddress: '789 Rue Khelifa Boukhalfa, Constantine',
        registrationDate: '2023-02-10',
        submissionDate: '2024-02-15',
        status: 'pending',
        documents: [
          { name: 'Offre_Complete.pdf', type: 'technical', size: '4.2 MB' }
        ],
        lots: [
          {
            lotId: 1,
            lotName: 'Microscopes & Imagerie',
            selected: true
          },
          {
            lotId: 2,
            lotName: 'Instruments Chimie',
            selected: false
          },
          {
            lotId: 3,
            lotName: 'Sécurité Laboratoire',
            selected: false
          }
        ]
      }
    ]
  },
  {
    id: 'project-2',
    projectName: 'Infrastructure Informatique Université',
    reference: 'PROJ-IT-2024-002',
    type: 'consultation',
    status: 'published',
    publicationDate: '2024-01-20',
    submissionDeadline: '2024-04-10',
    offersOpeningDate: '2024-04-15',
    totalBudget: '28,500,000 DA',
    lots: [
      {
        lotId: 1,
        lotName: 'Serveurs & Stockage',
        description: 'Matériel serveur et solutions de stockage'
      },
      {
        lotId: 2,
        lotName: 'Équipement Réseau',
        description: 'Switches, routeurs et infrastructure réseau'
      }
    ],
    offers: [
      {
        id: 'offer-4',
        fournisseurId: 'fourn-4',
        fournisseurName: 'Digital Systems Co.',
        fournisseurEmail: 'sales@digitalsystems.dz',
        fournisseurPhone: '+213 553 333 444',
        fournisseurAddress: '101 Boulevard Zighoud Youcef, Alger',
        registrationDate: '2020-11-05',
        submissionDate: '2024-02-18',
        status: 'submitted',
        documents: [
          { name: 'Projet_Technique.pdf', type: 'technical', size: '5.1 MB' },
          { name: 'Devis_Detaille.pdf', type: 'financial', size: '2.3 MB' },
          { name: 'Certificats.pdf', type: 'certificate', size: '1.5 MB' }
        ],
        lots: [
          {
            lotId: 1,
            lotName: 'Serveurs & Stockage',
            selected: true,
            note: 'Solution haute disponibilité'
          },
          {
            lotId: 2,
            lotName: 'Équipement Réseau',
            selected: true,
            note: 'Support technique 24/7'
          }
        ]
      }
    ]
  }
];