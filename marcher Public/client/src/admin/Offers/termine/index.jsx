import React, { useState, useEffect } from 'react';
import Layout from '../../components/Layout.jsx';
import { CheckCircle, FileText, Eye, Download, Search, Filter, Calendar, Award, Package, Truck, Shield, Users, Clock } from 'lucide-react';

const mockTermineData = [
  {
    id: 'termine-1',
    projectName: 'Construction du Bâtiment des Sciences - Université d\'Alger',
    reference: 'ALG-UNIV-2024-001',
    type: 'consultation',
    submissionDate: '2024-03-15',
    openingDate: '2024-03-25',
    contractSigned: true,
    status: 'attribue',
    startDate: '2024-04-01',
    endDate: '2025-03-31',
    budgetAllocated: '850000000', 
    
    lots: [
      {
        lotId: 1,
        lotName: 'Lot 1 - Gros Œuvre & Fondations',
        description: 'Travaux de terrassement, fondations et structure principale',
        winningSupplier: {
          name: 'Groupe Cevital BTP',
          address: 'Zone Industrielle, Rouiba, Alger',
          phone: '+213 23 45 67 89',
          email: 'btp@cevital.dz'
        },
        contractAmount: '450000000',
        deliveryDate: '2024-10-15',
        warrantyPeriod: 60, 
        score: 94,
        otherSuppliers: [
          { name: 'Cosider BTP', amount: '480000000', score: 88 },
          { name: 'GTM Algérie', amount: '465000000', score: 92 },
          { name: 'Sapta Construction', amount: '490000000', score: 85 }
        ]
      },
      {
        lotId: 2,
        lotName: 'Lot 2 - Équipements Scientifiques',
        description: 'Fourniture et installation d\'équipements de laboratoire',
        winningSupplier: {
          name: 'Technologie & Innovation SARL',
          address: 'Cité des Sciences, Oran',
          phone: '+213 41 23 45 67',
          email: 'contact@tech-innovation.dz'
        },
        contractAmount: '185000000', 
        deliveryDate: '2024-12-01',
        warrantyPeriod: 36, // months
        score: 96,
        otherSuppliers: [
          { name: 'LabTech Solutions', amount: '195000000', score: 91 },
          { name: 'Scientific Instruments', amount: '200000000', score: 89 }
        ]
      },
      {
        lotId: 3,
        lotName: 'Lot 3 - Aménagement Intérieur & Mobilier',
        description: 'Fourniture et installation de mobilier académique',
        winningSupplier: {
          name: 'Mobilier Universitaire Algérien',
          address: 'Sidi Bel Abbès',
          phone: '+213 48 76 54 32',
          email: 'info@mobilier-univ.dz'
        },
        contractAmount: '75000000', 
        deliveryDate: '2025-01-15',
        warrantyPeriod: 24, 
        score: 90,
        otherSuppliers: [
          { name: 'Espace Bureau SARL', amount: '80000000', score: 87 },
          { name: 'Office Plus', amount: '78000000', score: 85 }
        ]
      }
    ],
    commission: {
      president: 'Pr. Ahmed Benali',
      members: ['Dr. Fatima Zohra', 'Dr. Karim Boudiaf', 'Pr. Samira Mekki'],
      reportUrl: '/reports/ALG-UNIV-2024-001.pdf'
    },
    notes: 'Projet financé par le Ministère de l\'Enseignement Supérieur et de la Recherche Scientifique'
  },
  {
    id: 'termine-2',
    projectName: 'Fourniture de Matériel Informatique - Université de Constantine',
    reference: 'CONST-UNIV-2024-002',
    type: 'consultation',
    submissionDate: '2024-02-10',
    openingDate: '2024-02-20',
    contractSigned: true,
    status: 'attribue',
    startDate: '2024-03-01',
    endDate: '2024-08-31',
    budgetAllocated: '120000000', 
    
    lots: [
      {
        lotId: 1,
        lotName: 'Lot 1 - Serveurs & Infrastructure',
        description: 'Serveurs, stockage et équipements réseau',
        winningSupplier: {
          name: 'Dell Technologies Algérie',
          address: 'Parc Technologique, Sidi Abdellah, Alger',
          phone: '+213 21 34 56 78',
          email: 'education@dell.dz'
        },
        contractAmount: '65000000', 
        deliveryDate: '2024-04-15',
        warrantyPeriod: 36,
        score: 95,
        otherSuppliers: [
          { name: 'HP Algérie', amount: '68000000', score: 92 },
          { name: 'Lenovo Algérie', amount: '70000000', score: 90 }
        ]
      },
      {
        lotId: 2,
        lotName: 'Lot 2 - Ordinateurs Portables',
        description: '500 ordinateurs portables pour salles informatiques',
        winningSupplier: {
          name: 'HP Algérie',
          address: 'Bureau 34, Tour A, Hydra, Alger',
          phone: '+213 21 45 67 89',
          email: 'public@hp-algerie.dz'
        },
        contractAmount: '55000000', 
        deliveryDate: '2024-05-30',
        warrantyPeriod: 24,
        score: 93,
        otherSuppliers: [
          { name: 'Dell Technologies Algérie', amount: '58000000', score: 91 },
          { name: 'Asus Algérie', amount: '52000000', score: 89 }
        ]
      }
    ],
    commission: {
      president: 'Pr. Mohamed Larbi',
      members: ['Dr. Salima Boukhatem', 'Dr. Nabil Chikhi'],
      reportUrl: '/reports/CONST-UNIV-2024-002.pdf'
    },
    notes: 'Projet dans le cadre du programme "Université Numérique 2030"'
  },
  {
    id: 'termine-3',
    projectName: 'Service de Nettoyage & Maintenance - Université d\'Oran',
    reference: 'ORAN-UNIV-2024-003',
    type: 'consultation',
    submissionDate: '2024-01-20',
    openingDate: '2024-01-30',
    contractSigned: true,
    status: 'attribue',
    startDate: '2024-02-15',
    endDate: '2027-02-14', 
    budgetAllocated: '36000000', 
    
    lots: [
      {
        lotId: 1,
        lotName: 'Service de Nettoyage Mensuel',
        description: 'Nettoyage quotidien des bâtiments administratifs et pédagogiques',
        winningSupplier: {
          name: 'Propreté Plus Services',
          address: 'Zone Industrielle, Oran',
          phone: '+213 41 34 56 78',
          email: 'contact@propreteplus.dz'
        },
        contractAmount: '12000000',
        deliveryDate: 'Service continu',
        warrantyPeriod: 12, 
        score: 88,
        otherSuppliers: [
          { name: 'Clean Algeria', amount: '13500000', score: 82 },
          { name: 'Hygiene Services Oran', amount: '14000000', score: 80 }
        ]
      }
    ],
    commission: {
      president: 'Dr. Leila Mansouri',
      members: ['Pr. Abdelkader Taleb', 'Dr. Yasmina Khellaf'],
      reportUrl: '/reports/ORAN-UNIV-2024-003.pdf'
    }
  },
  {
    id: 'termine-4',
    projectName: 'Aménagement Espaces Verts - Université de Béjaïa',
    reference: 'BEJAIA-UNIV-2024-004',
    type: 'consultation',
    submissionDate: '2024-04-05',
    openingDate: '2024-04-15',
    contractSigned: false,
    status: 'non-attribue',
    budgetAllocated: '25000000', 
    
    lots: [
      {
        lotId: 1,
        lotName: 'Aménagement Paysager Campus Central',
        description: 'Plantation d\'arbres, création de zones vertes, système d\'irrigation',
        winningSupplier: null,
        contractAmount: null,
        score: null,
        otherSuppliers: [
          { name: 'Green Space Design', amount: '28000000', score: 65 },
          { name: 'Jardins du Djurdjura', amount: '30000000', score: 58 }
        ]
      }
    ],
    commission: {
      president: 'Pr. Farid Boukharouba',
      members: ['Dr. Souad Aït Mendil', 'Dr. Rachid Amara'],
      reportUrl: null
    },
    notes: 'Aucune offre n\'a atteint le score minimum de 70/100. Le projet sera relancé avec un budget révisé.'
  }
];

const formatCurrency = (amount) => {
  if (!amount) return '0 DA';
  return new Intl.NumberFormat('fr-DZ', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
    useGrouping: true
  }).format(amount) + ' DA';
};

const formatLargeCurrency = (amount) => {
  if (!amount) return '0 DA';
  
  if (amount >= 1000000000) {
    return (amount / 1000000000).toFixed(2) + ' milliard DA';
  } else if (amount >= 1000000) {
    return (amount / 1000000).toFixed(2) + ' million DA';
  } else if (amount >= 1000) {
    return (amount / 1000).toFixed(2) + ' mille DA';
  }
  
  return formatCurrency(amount);
};

const StatusBadge = ({ status }) => {
  const config = {
    attribue: { 
      label: 'Attribué', 
      color: 'bg-green-100 text-green-800',
      icon: <CheckCircle className="w-4 h-4" />
    },
    'non-attribue': { 
      label: 'Non Attribué', 
      color: 'bg-yellow-100 text-yellow-800',
      icon: <FileText className="w-4 h-4" />
    },
    annule: { 
      label: 'Annulé', 
      color: 'bg-red-100 text-red-800',
      icon: <FileText className="w-4 h-4" />
    }
  };
  
  const { label, color, icon } = config[status] || { 
    label: 'Inconnu', 
    color: 'bg-gray-100 text-gray-800',
    icon: <FileText className="w-4 h-4" />
  };
  
  return (
    <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold ${color}`}>
      {icon}
      <span className="ml-1.5">{label}</span>
    </span>
  );
};

const LotCard = ({ lot, projectStatus }) => {
  const hasWinner = lot.winningSupplier && projectStatus === 'attribue';
  
  return (
    <div className={`rounded-xl border ${hasWinner ? 'border-green-200 bg-green-50/30' : 'border-gray-200 bg-white'} overflow-hidden`}>
      <div className="p-5">
        <div className="flex flex-col lg:flex-row lg:items-start justify-between mb-4">
          <div className="mb-4 lg:mb-0">
            <div className="flex items-center mb-2">
              <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center mr-3">
                <Package className="w-4 h-4 text-blue-600" />
              </div>
              <div>
                <h4 className="font-bold text-gray-900">
                  Lot {lot.lotId}: {lot.lotName}
                </h4>
                <p className="text-sm text-gray-600 mt-1">{lot.description}</p>
              </div>
            </div>
          </div>
          
          {hasWinner ? (
            <div className="flex items-center px-3 py-1.5 bg-green-100 text-green-800 rounded-lg">
              <Award className="w-4 h-4 mr-2" />
              <span className="font-medium">Lauréat: {lot.winningSupplier.name}</span>
            </div>
          ) : (
            <div className="flex items-center px-3 py-1.5 bg-yellow-100 text-yellow-800 rounded-lg">
              <FileText className="w-4 h-4 mr-2" />
              <span className="font-medium">Non attribué</span>
            </div>
          )}
        </div>

        {hasWinner && (
          <div className="mb-6 p-4 bg-white rounded-lg border border-green-100">
            <h5 className="font-semibold text-gray-900 mb-3 flex items-center">
              <Users className="w-4 h-4 mr-2 text-green-600" />
              Fournisseur Lauréat
            </h5>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <p className="text-sm text-gray-600 mb-1">Nom</p>
                <p className="font-medium">{lot.winningSupplier.name}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600 mb-1">Adresse</p>
                <p className="font-medium">{lot.winningSupplier.address}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600 mb-1">Contact</p>
                <p className="font-medium">{lot.winningSupplier.phone}</p>
                <p className="text-sm text-gray-600">{lot.winningSupplier.email}</p>
              </div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
              <div>
                <p className="text-sm text-gray-600 mb-1">Montant du contrat</p>
                <p className="text-lg font-bold text-green-700">{formatCurrency(lot.contractAmount)}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600 mb-1">Score technique</p>
                <div className="flex items-center">
                  <div className="w-24 bg-gray-200 rounded-full h-2 mr-3">
                    <div 
                      className="bg-green-600 h-2 rounded-full" 
                      style={{ width: `${lot.score}%` }}
                    ></div>
                  </div>
                  <span className="font-bold">{lot.score}/100</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {lot.otherSuppliers && lot.otherSuppliers.length > 0 && (
          <div className="mb-4">
            <h5 className="font-semibold text-gray-900 mb-3">
              Autres soumissionnaires ({lot.otherSuppliers.length})
            </h5>
            <div className="space-y-3">
              {lot.otherSuppliers.map((supplier, index) => (
                <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div>
                    <p className="font-medium text-gray-900">{supplier.name}</p>
                    <div className="flex items-center mt-1">
                      <div className="w-20 bg-gray-200 rounded-full h-1.5 mr-3">
                        <div 
                          className="bg-blue-600 h-1.5 rounded-full" 
                          style={{ width: `${supplier.score}%` }}
                        ></div>
                      </div>
                      <span className="text-sm text-gray-600">Score: {supplier.score}/100</span>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-gray-900">{formatCurrency(supplier.amount)}</p>
                    <p className="text-sm text-gray-600">Offre</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4 border-t border-gray-200">
          <div className="text-center p-3 bg-blue-50 rounded-lg">
            <Truck className="w-5 h-5 text-blue-600 mx-auto mb-2" />
            <p className="text-sm text-gray-600">Date de livraison</p>
            <p className="font-semibold">
              {lot.deliveryDate === 'Service continu' 
                ? 'Service continu' 
                : new Date(lot.deliveryDate).toLocaleDateString('fr-FR')}
            </p>
          </div>
          
          <div className="text-center p-3 bg-green-50 rounded-lg">
            <Shield className="w-5 h-5 text-green-600 mx-auto mb-2" />
            <p className="text-sm text-gray-600">Période de garantie</p>
            <p className="font-semibold">{lot.warrantyPeriod} mois</p>
          </div>
          
          <div className="text-center p-3 bg-purple-50 rounded-lg">
            <Award className="w-5 h-5 text-purple-600 mx-auto mb-2" />
            <p className="text-sm text-gray-600">Score final</p>
            <p className="font-semibold">{lot.score || 'N/A'}/100</p>
          </div>
        </div>
      </div>
    </div>
  );
};

const ProjectCard = ({ project }) => {
  const [expanded, setExpanded] = useState(false);
  
  const totalLots = project.lots?.length || 0;
  const totalContractValue = project.lots?.reduce((sum, lot) => 
    sum + (parseInt(lot.contractAmount) || 0), 0
  ) || 0;
  const winningSuppliers = new Set(
    project.lots
      ?.filter(lot => lot.winningSupplier)
      .map(lot => lot.winningSupplier.name)
  );

  return (
    <div className="bg-white rounded-xl border border-gray-200 overflow-hidden mb-8 shadow-sm hover:shadow-md transition-shadow">
      <div className="p-6">
        <div className="flex flex-col lg:flex-row lg:items-start justify-between mb-6">
          <div className="mb-4 lg:mb-0">
            <div className="flex items-center mb-3">
              <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center mr-3">
                <FileText className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-gray-900">{project.projectName}</h3>
                <div className="flex items-center mt-2">
                  <StatusBadge status={project.status} />
                  <span className="ml-3 px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-xs font-semibold">
                    {project.type === 'consultation' ? 'Consultation' : 'Bon de commande'}
                  </span>
                </div>
              </div>
            </div>
            
            <div className="flex flex-wrap items-center gap-3 mt-4">
              <div className="flex items-center text-sm text-gray-600 bg-gray-100 px-3 py-1.5 rounded-lg">
                <span className="font-medium mr-2">Réf:</span>
                {project.reference}
              </div>
              
              <div className="flex items-center text-sm text-gray-600">
                <Calendar className="w-4 h-4 mr-1.5" />
                Soumission: {new Date(project.submissionDate).toLocaleDateString('fr-FR')}
              </div>
              
              <div className="flex items-center text-sm text-gray-600">
                <Clock className="w-4 h-4 mr-1.5" />
                Ouverture: {new Date(project.openingDate).toLocaleDateString('fr-FR')}
              </div>
              
              <div className="flex items-center text-sm text-gray-600">
                <CheckCircle className="w-4 h-4 mr-1.5 text-green-600" />
                Contrat: {project.contractSigned ? 'Signé' : 'Non signé'}
              </div>
            </div>
          </div>
          
          <div className="flex flex-col items-end">
            <div className="text-right mb-4">
              <p className="text-sm text-gray-600">Budget alloué</p>
              <p className="text-2xl font-bold text-blue-700">{formatLargeCurrency(project.budgetAllocated)}</p>
            </div>
            
            <div className="flex space-x-3">
              <button className="flex items-center px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors">
                <Eye className="w-4 h-4 mr-2" />
                Voir DCA
              </button>
              <button className="flex items-center px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors">
                <Download className="w-4 h-4 mr-2" />
                Rapport final
              </button>
            </div>
          </div>
        </div>

        <div className="mb-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div>
              <p className="text-sm text-gray-600 mb-1">Nombre de lots</p>
              <p className="text-lg font-semibold text-gray-900">{totalLots}</p>
            </div>
            
            <div>
              <p className="text-sm text-gray-600 mb-1">Valeur totale</p>
              <p className="text-lg font-semibold text-blue-700">{formatLargeCurrency(totalContractValue)}</p>
            </div>
            
            <div>
              <p className="text-sm text-gray-600 mb-1">Fournisseurs lauréats</p>
              <p className="text-lg font-semibold text-gray-900">{winningSuppliers.size}</p>
            </div>
            
            <div>
              <p className="text-sm text-gray-600 mb-1">Période d'exécution</p>
              <p className="text-sm font-semibold text-gray-900">
                {project.startDate ? new Date(project.startDate).toLocaleDateString('fr-FR') : 'N/A'}
                {project.endDate && ` - ${new Date(project.endDate).toLocaleDateString('fr-FR')}`}
              </p>
            </div>
          </div>
        </div>

        <div className="text-center mb-6">
          <button
            onClick={() => setExpanded(!expanded)}
            className="inline-flex items-center text-blue-600 hover:text-blue-800 font-medium"
          >
            {expanded ? 'Masquer les détails' : 'Voir les détails des lots'}
            {expanded ? ' ▲' : ' ▼'}
          </button>
        </div>

        {expanded && (
          <div className="space-y-6">
            <div className="bg-gray-50 p-5 rounded-xl">
              <h4 className="font-semibold text-gray-900 mb-4 flex items-center">
                <Users className="w-5 h-5 mr-2 text-blue-600" />
                Commission d'Ouverture des Plis
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <p className="text-sm text-gray-600 mb-1">Président</p>
                  <p className="font-medium">{project.commission.president}</p>
                </div>
                <div className="md:col-span-2">
                  <p className="text-sm text-gray-600 mb-1">Membres</p>
                  <div className="flex flex-wrap gap-2">
                    {project.commission.members.map((member, index) => (
                      <span key={index} className="px-3 py-1 bg-white border border-gray-200 rounded-lg text-sm">
                        {member}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <div>
              <h4 className="font-semibold text-gray-900 mb-4">Détails des Lots ({totalLots})</h4>
              <div className="space-y-4">
                {project.lots?.map((lot, index) => (
                  <LotCard key={index} lot={lot} projectStatus={project.status} />
                ))}
              </div>
            </div>

            <div className="bg-gradient-to-r from-blue-50 to-indigo-50 p-5 rounded-xl">
              <h4 className="font-semibold text-gray-900 mb-4">Calendrier du Projet</h4>
              <div className="flex flex-col md:flex-row justify-between items-center">
                <div className="text-center mb-4 md:mb-0">
                  <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-2">
                    <Calendar className="w-8 h-8 text-blue-600" />
                  </div>
                  <p className="text-sm text-gray-600">Publication</p>
                  <p className="font-bold">{new Date(project.submissionDate).toLocaleDateString('fr-FR')}</p>
                </div>
                
                <div className="hidden md:block w-24 h-1 bg-blue-200 mx-4"></div>
                
                <div className="text-center mb-4 md:mb-0">
                  <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-2">
                    <Clock className="w-8 h-8 text-green-600" />
                  </div>
                  <p className="text-sm text-gray-600">Ouverture</p>
                  <p className="font-bold">{new Date(project.openingDate).toLocaleDateString('fr-FR')}</p>
                </div>
                
                <div className="hidden md:block w-24 h-1 bg-green-200 mx-4"></div>
                
                <div className="text-center mb-4 md:mb-0">
                  <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-2">
                    <CheckCircle className="w-8 h-8 text-purple-600" />
                  </div>
                  <p className="text-sm text-gray-600">Début d'exécution</p>
                  <p className="font-bold">
                    {project.startDate ? new Date(project.startDate).toLocaleDateString('fr-FR') : 'N/A'}
                  </p>
                </div>
                
                {project.endDate && (
                  <>
                    <div className="hidden md:block w-24 h-1 bg-purple-200 mx-4"></div>
                    <div className="text-center">
                      <div className="w-16 h-16 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-2">
                        <Award className="w-8 h-8 text-orange-600" />
                      </div>
                      <p className="text-sm text-gray-600">Fin d'exécution</p>
                      <p className="font-bold">{new Date(project.endDate).toLocaleDateString('fr-FR')}</p>
                    </div>
                  </>
                )}
              </div>
            </div>

            {project.notes && (
              <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-5">
                <h5 className="font-semibold text-yellow-900 mb-2">Notes importantes</h5>
                <p className="text-yellow-800">{project.notes}</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

const StatsCard = ({ title, value, icon, color, description }) => (
  <div className="bg-white rounded-xl border border-gray-200 p-6">
    <div className="flex items-start justify-between">
      <div>
        <p className="text-sm font-medium text-gray-600">{title}</p>
        <p className="text-2xl font-bold text-gray-900 mt-2">{value}</p>
        {description && (
          <p className="text-xs text-gray-500 mt-1">{description}</p>
        )}
      </div>
      <div className={`p-3 rounded-lg ${color}`}>
        {icon}
      </div>
    </div>
  </div>
);

const OffresTerminePage = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [filteredProjects, setFilteredProjects] = useState(mockTermineData);

  useEffect(() => {
    let filtered = mockTermineData;
    
    // Filter by search term
    if (searchTerm) {
      filtered = filtered.filter(project =>
        project.projectName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        project.reference.toLowerCase().includes(searchTerm.toLowerCase()) ||
        project.lots?.some(lot => 
          lot.winningSupplier?.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          lot.otherSuppliers?.some(supplier => 
            supplier.name.toLowerCase().includes(searchTerm.toLowerCase())
          )
        )
      );
    }
    
    if (filterStatus !== 'all') {
      filtered = filtered.filter(project => project.status === filterStatus);
    }
    
    setFilteredProjects(filtered);
  }, [searchTerm, filterStatus]);

  const stats = {
    total: mockTermineData.length,
    attribue: mockTermineData.filter(p => p.status === 'attribue').length,
    nonAttribue: mockTermineData.filter(p => p.status === 'non-attribue').length,
    totalValue: mockTermineData.reduce((sum, project) => {
      return sum + (project.lots?.reduce((lotSum, lot) => 
        lotSum + (parseInt(lot.contractAmount) || 0), 0) || 0);
    }, 0),
    totalLots: mockTermineData.reduce((sum, project) => 
      sum + (project.lots?.length || 0), 0
    )
  };

  return (
    <Layout>
      <div className="min-h-screen bg-gray-50/50">
        <div className="bg-white border-b border-gray-200">
          <div className="max-w-7xl mx-auto px-8 py-6">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between mb-6">
              <div>
                <h1 className="text-2xl font-bold text-gray-900 mb-2">Offres Terminées</h1>
                <p className="text-gray-600">
                  Archives des projets de consultation - Résultats publiés et attributions finalisées
                </p>
              </div>
              
              <div className="mt-4 lg:mt-0">
                <div className="flex items-center text-sm text-gray-600 bg-green-50 px-4 py-2 rounded-lg">
                  <Shield className="w-4 h-4 text-green-600 mr-2" />
                  <span>Système de gestion des marchés publics universitaires - Algérie</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="max-w-7xl mx-auto px-8 py-8">
          {/* Statistics */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <StatsCard
              title="Projets Archivés"
              value={stats.total}
              description={`${stats.attribue} attribués, ${stats.nonAttribue} non attribués`}
              icon={<FileText className="w-6 h-6 text-blue-600" />}
              color="bg-blue-50"
            />
            <StatsCard
              title="Valeur Totale"
              value={formatLargeCurrency(stats.totalValue)}
              description="Montant total des contrats attribués"
              icon={<Award className="w-6 h-6 text-green-600" />}
              color="bg-green-50"
            />
            <StatsCard
              title="Total des Lots"
              value={stats.totalLots}
              description="Lots traités depuis le début de l'année"
              icon={<Package className="w-6 h-6 text-purple-600" />}
              color="bg-purple-50"
            />
            <StatsCard
              title="Taux d'Attribution"
              value={`${Math.round((stats.attribue / stats.total) * 100)}%`}
              description={`${stats.attribue} sur ${stats.total} projets`}
              icon={<CheckCircle className="w-6 h-6 text-orange-600" />}
              color="bg-orange-50"
            />
          </div>

          <div className="bg-white rounded-xl border border-gray-200 p-6 mb-8">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div className="flex-1">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                  <input
                    type="text"
                    placeholder="Rechercher par projet, référence, fournisseur ou université..."
                    className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>
              </div>
              
              <div className="flex items-center space-x-4">
                <div className="flex items-center">
                  <Filter className="w-5 h-5 text-gray-400 mr-2" />
                  <select
                    className="border border-gray-300 rounded-lg px-4 py-3 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    value={filterStatus}
                    onChange={(e) => setFilterStatus(e.target.value)}
                  >
                    <option value="all">Tous les statuts</option>
                    <option value="attribue">Attribué ✓</option>
                    <option value="non-attribue">Non Attribué</option>
                  </select>
                </div>
              </div>
            </div>
          </div>

          {/* Projects List */}
          <div>
            {filteredProjects.length === 0 ? (
              <div className="bg-white rounded-2xl border border-gray-200 p-12 text-center">
                <div className="inline-flex items-center justify-center w-20 h-20 bg-gray-50 rounded-full mb-6">
                  <FileText className="w-10 h-10 text-gray-400" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  Aucun projet correspondant
                </h3>
                <p className="text-gray-600 mb-6 max-w-md mx-auto">
                  Aucun projet terminé ne correspond à votre recherche. 
                  Vérifiez les filtres ou essayez une autre recherche.
                </p>
              </div>
            ) : (
              <div>
                {filteredProjects.map((project) => (
                  <ProjectCard key={project.id} project={project} />
                ))}
              </div>
            )}
          </div>

          {/* Information Footer */}
          <div className="mt-12 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl border border-blue-200 p-6">
            <div className="flex items-start">
              <div className="p-3 bg-white rounded-lg mr-4 shadow-sm">
                <Shield className="w-6 h-6 text-blue-600" />
              </div>
              <div>
                <h4 className="font-semibold text-gray-900 mb-3">Conformité Réglementaire - Marchés Publics Universitaires Algériens</h4>
                <ul className="text-sm text-gray-700 space-y-2">
                  <li className="flex items-start">
                    <CheckCircle className="w-4 h-4 text-green-600 mr-2 mt-0.5 flex-shrink-0" />
                    <span>Tous les marchés sont conformes au <strong>Code des Marchés Publics Algérien</strong> et aux directives du <strong>Ministère de l'Enseignement Supérieur</strong></span>
                  </li>
                  <li className="flex items-start">
                    <CheckCircle className="w-4 h-4 text-green-600 mr-2 mt-0.5 flex-shrink-0" />
                    <span>Les délais de livraison incluent les formalités douanières pour les équipements importés</span>
                  </li>
                  <li className="flex items-start">
                    <CheckCircle className="w-4 h-4 text-green-600 mr-2 mt-0.5 flex-shrink-0" />
                    <span>Les périodes de garantie respectent les normes techniques algériennes (IANOR)</span>
                  </li>
                  <li className="flex items-start">
                    <CheckCircle className="w-4 h-4 text-green-600 mr-2 mt-0.5 flex-shrink-0" />
                    <span>Tous les fournisseurs sont inscrits au <strong>Registre National des Fournisseurs de l'État</strong></span>
                  </li>
                </ul>
                <div className="mt-4 pt-4 border-t border-blue-200">
                  <p className="text-xs text-gray-600">
                    <strong>Note:</strong> Les montants sont exprimés en <strong>Dinars Algériens (DA)</strong> selon le cours officiel de la Banque d'Algérie.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default OffresTerminePage;