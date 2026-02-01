import React, { useState, useEffect } from 'react';
import Layout from '../../components/Layout.jsx';
import axios from 'axios';
import { FileText, AlertCircle, Clock, Loader, Search, Filter } from 'lucide-react';

const OffresEnCoursPage = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState('deadline');
  const [expandedProjects, setExpandedProjects] = useState(new Set());
  const [projects, setProjects] = useState([]);
  const [filteredProjects, setFilteredProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    console.log('Testing API endpoints...');
    
    axios.get('http://localhost:5000/api/projects')
      .then(response => {
        console.log(' GET /api/projects works:', response.data);
      })
      .catch(err => {
        console.error(' GET /api/projects failed:', err.response?.status, err.message);
      });
    
    axios.get('http://localhost:5000/api/projects/active')
      .then(response => {
        console.log(' GET /api/projects/active works:', response.data);
      })
      .catch(err => {
        console.error(' GET /api/projects/active failed:', err.response?.status, err.message);
        console.log('Full error:', err);
      });
  }, []);

  useEffect(() => {
    const fetchActiveProjects = async () => {
      try {
        setLoading(true);
        setError(null);
        console.log('Attempting to fetch from: http://localhost:5000/api/projects/active');
        
        const response = await axios.get('http://localhost:5000/api/projects/active', {
          timeout: 5000 
        });
        
        console.log(' API Response:', response.data);
        
        if (response.data.status === 'success') {
          const apiProjects = response.data.data.projects || [];
          console.log(` Found ${apiProjects.length} projects`);
          setProjects(apiProjects);
          setFilteredProjects(apiProjects);
        } else {
          throw new Error(response.data.message || 'Failed to fetch projects');
        }
      } catch (err) {
        console.error(' Error details:', {
          message: err.message,
          code: err.code,
          status: err.response?.status,
          statusText: err.response?.statusText,
          url: err.config?.url
        });
        
        console.log('Trying fallback to /api/projects...');
        try {
          const fallbackResponse = await axios.get('http://localhost:5000/api/projects');
          const allProjects = fallbackResponse.data.data.projects || [];
          const today = new Date();
          const activeProjects = allProjects.filter(project => 
            project.status === 'published' && 
            project.submissionDeadline && 
            new Date(project.submissionDeadline) > today
          );
          console.log(` Found ${activeProjects.length} active projects via fallback`);
          setProjects(activeProjects);
          setFilteredProjects(activeProjects);
          setError(null);
        } catch (fallbackErr) {
          console.error(' Fallback also failed:', fallbackErr);
          setError(`Impossible de se connecter au serveur. Vérifiez que le serveur backend est en cours d'exécution sur le port 5000.`);
          setProjects([]);
          setFilteredProjects([]);
        }
      } finally {
        setLoading(false);
      }
    };

    fetchActiveProjects();
  }, []);


  useEffect(() => {
    if (!projects.length) return;
    
    let filtered = [...projects];
    
    if (searchTerm) {
      filtered = filtered.filter(project => {
        const matchesSearch = 
          project.projectName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          project.reference?.toLowerCase().includes(searchTerm.toLowerCase());
        return matchesSearch;
      });
    }
    
    filtered.sort((a, b) => {
      switch (sortBy) {
        case 'deadline':
          return new Date(a.submissionDeadline) - new Date(b.submissionDeadline);
        case 'deadline-desc':
          return new Date(b.submissionDeadline) - new Date(a.submissionDeadline);
        case 'name':
          return a.projectName?.localeCompare(b.projectName);
        default:
          return 0;
      }
    });
    
    setFilteredProjects(filtered);
  }, [searchTerm, sortBy, projects]);

  const toggleProjectExpansion = (projectId) => {
    const newExpanded = new Set(expandedProjects);
    if (newExpanded.has(projectId)) {
      newExpanded.delete(projectId);
    } else {
      newExpanded.add(projectId);
    }
    setExpandedProjects(newExpanded);
  };

  const calculateTimeRemaining = (deadline) => {
    if (!deadline) return null;
    
    const now = new Date();
    const deadlineDate = new Date(deadline);
    const diffTime = deadlineDate - now;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays < 0) return 'Expiré';
    if (diffDays === 0) return "Aujourd'hui";
    if (diffDays === 1) return '1 jour';
    return `${diffDays} jours`;
  };

  if (loading) {
    return (
      <Layout>
        <div className="min-h-screen bg-gray-50/50 flex items-center justify-center">
          <div className="text-center">
            <Loader className="w-12 h-12 text-blue-600 animate-spin mx-auto mb-4" />
            <p className="text-gray-600">Chargement des offres en cours...</p>
          </div>
        </div>
      </Layout>
    );
  }

  if (error) {
    return (
      <Layout>
        <div className="min-h-screen bg-gray-50/50">
          <div className="bg-white border-b border-gray-200">
            <div className="max-w-7xl mx-auto px-8 py-6">
              <div className="flex items-center justify-between">
                <div>
                  <h1 className="text-2xl font-bold text-gray-900 mb-2">Offres en Cours</h1>
                </div>
              </div>
            </div>
          </div>
          
          <div className="max-w-7xl mx-auto px-8 py-12">
            <div className="bg-red-50 border border-red-200 rounded-xl p-8 text-center">
              <AlertCircle className="w-12 h-12 text-red-600 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Erreur de connexion</h3>
              <p className="text-gray-600 mb-4">{error}</p>
              <p className="text-sm text-gray-500">
                Vérifiez que votre serveur backend est en cours d'exécution sur le port 5000
              </p>
              <button 
                onClick={() => window.location.reload()}
                className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
              >
                Réessayer
              </button>
            </div>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="min-h-screen bg-gray-50/50">
        {/* Header */}
        <div className="bg-white border-b border-gray-200">
          <div className="max-w-7xl mx-auto px-8 py-6">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between mb-6">
              <div>
                <h1 className="text-2xl font-bold text-gray-900 mb-2">Offres en Cours</h1>
                <p className="text-gray-600">
                  Projets publiés avec soumissions actives - Échéance non expirée
                </p>
              </div>
              
              <div className="mt-4 lg:mt-0">
                <div className="flex items-center text-sm text-gray-600 bg-blue-50 px-4 py-2 rounded-lg">
                  <Clock className="w-4 h-4 text-blue-600 mr-2" />
                  <span>
                    Affichage des projets publiés dont l'échéance de soumission n'est pas encore passée
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-8 py-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            <div className="bg-white rounded-xl border border-gray-200 p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Projets Actifs</p>
                  <p className="text-2xl font-bold text-gray-900 mt-2">
                    {filteredProjects.length}
                  </p>
                </div>
                <div className="p-3 rounded-lg bg-blue-50">
                  <Clock className="w-6 h-6 text-blue-600" />
                </div>
              </div>
            </div>
            
            <div className="bg-white rounded-xl border border-gray-200 p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Total des Lots</p>
                  <p className="text-2xl font-bold text-gray-900 mt-2">
                    {filteredProjects.reduce((total, project) => total + (project.lots?.length || 0), 0)}
                  </p>
                </div>
                <div className="p-3 rounded-lg bg-green-50">
                  <FileText className="w-6 h-6 text-green-600" />
                </div>
              </div>
            </div>
            
            <div className="bg-white rounded-xl border border-gray-200 p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Prochain échéance</p>
                  <p className="text-lg font-bold text-gray-900 mt-2">
                    {filteredProjects.length > 0 
                      ? new Date(Math.min(...filteredProjects.map(p => new Date(p.submissionDeadline))))
                          .toLocaleDateString('fr-FR')
                      : 'Aucune'}
                  </p>
                </div>
                <div className="p-3 rounded-lg bg-yellow-50">
                  <AlertCircle className="w-6 h-6 text-yellow-600" />
                </div>
              </div>
            </div>
            
            <div className="bg-white rounded-xl border border-gray-200 p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Dernière publication</p>
                  <p className="text-lg font-bold text-gray-900 mt-2">
                    {filteredProjects.length > 0 
                      ? new Date(Math.max(...filteredProjects.map(p => new Date(p.publicationDate))))
                          .toLocaleDateString('fr-FR')
                      : 'Aucune'}
                  </p>
                </div>
                <div className="p-3 rounded-lg bg-purple-50">
                  <FileText className="w-6 h-6 text-purple-600" />
                </div>
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-xl border border-gray-200 p-6 mb-8">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div className="flex-1">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                  <input
                    type="text"
                    placeholder="Rechercher par projet ou référence..."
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
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                  >
                    <option value="deadline">Échéance ↑</option>
                    <option value="deadline-desc">Échéance ↓</option>
                    <option value="name">Nom du projet</option>
                  </select>
                </div>
              </div>
            </div>
          </div>

          <div>
            {filteredProjects.length === 0 ? (
              <div className="bg-white rounded-2xl border border-gray-200 p-12 text-center">
                <div className="inline-flex items-center justify-center w-20 h-20 bg-gray-50 rounded-full mb-6">
                  <Clock className="w-10 h-10 text-gray-400" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  Aucune offre en cours
                </h3>
                <p className="text-gray-600 mb-6 max-w-md mx-auto">
                  {projects.length === 0 
                    ? "Aucun projet publié avec échéance future n'a été trouvé. Publiez d'abord un projet."
                    : "Aucun projet ne correspond à votre recherche. Essayez avec d'autres termes."}
                </p>
              </div>
            ) : (
              <div>
                {filteredProjects.map((project, index) => (
                  <div key={project._id || project.id} className="bg-white rounded-xl border border-gray-200 overflow-hidden mb-6">
                    <div className="p-6 border-b border-gray-100">
                      <div className="flex flex-col lg:flex-row lg:items-center justify-between mb-4">
                        <div>
                          <div className="flex items-center mb-2">
                            <h3 className="text-xl font-bold text-gray-900 mr-3">
                              {project.projectName}
                            </h3>
                            <span className="px-3 py-1 bg-green-100 text-green-800 rounded-full text-xs font-semibold">
                              {project.type === 'consultation' ? 'Consultation' : 'Bon de commande'}
                            </span>
                            <span className="ml-2 px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-xs font-semibold">
                              Publié
                            </span>
                          </div>
                          <div className="flex flex-wrap items-center text-sm text-gray-600 gap-3">
                            <span className="bg-gray-100 px-3 py-1 rounded">
                              Réf: {project.reference || 'N/A'}
                            </span>
                            <span className="flex items-center">
                              <Clock className="w-4 h-4 mr-1" />
                              Publication: {project.publicationDate ? new Date(project.publicationDate).toLocaleDateString('fr-FR') : 'N/A'}
                            </span>
                            <span className="flex items-center">
                              <AlertCircle className="w-4 h-4 mr-1" />
                              Échéance: {project.submissionDeadline ? new Date(project.submissionDeadline).toLocaleDateString('fr-FR') : 'N/A'}
                            </span>
                            <span className="px-2 py-1 bg-blue-50 text-blue-700 rounded text-xs font-medium">
                              {calculateTimeRemaining(project.submissionDeadline)} restant(s)
                            </span>
                          </div>
                        </div>
                        
                        <button
                          onClick={() => toggleProjectExpansion(project._id || project.id)}
                          className="mt-4 lg:mt-0 flex items-center text-blue-600 hover:text-blue-800 font-medium"
                        >
                          {expandedProjects.has(project._id || project.id) ? 'Masquer' : 'Voir'} les détails
                          {expandedProjects.has(project._id || project.id) ? ' ▲' : ' ▼'}
                        </button>
                      </div>
                    </div>
                    
                    {expandedProjects.has(project._id || project.id) && (
                      <div className="p-6 bg-gray-50">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                          <div>
                            <h4 className="text-sm font-semibold text-gray-900 mb-3 uppercase tracking-wide">
                              Dates importantes
                            </h4>
                            <div className="space-y-2">
                              <div className="flex justify-between">
                                <span className="text-gray-600">Date de publication:</span>
                                <span className="font-medium">{project.publicationDate ? new Date(project.publicationDate).toLocaleDateString('fr-FR') : 'N/A'}</span>
                              </div>
                              <div className="flex justify-between">
                                <span className="text-gray-600">Échéance de soumission:</span>
                                <span className="font-medium">{project.submissionDeadline ? new Date(project.submissionDeadline).toLocaleDateString('fr-FR') : 'N/A'}</span>
                              </div>
                              <div className="flex justify-between">
                                <span className="text-gray-600">Ouverture des offres:</span>
                                <span className="font-medium">{project.offersOpeningDate ? new Date(project.offersOpeningDate).toLocaleDateString('fr-FR') : 'N/A'}</span>
                              </div>
                            </div>
                          </div>
                          
                          <div>
                            <h4 className="text-sm font-semibold text-gray-900 mb-3 uppercase tracking-wide">
                              Informations du projet
                            </h4>
                            <div className="space-y-2">
                              <div className="flex justify-between">
                                <span className="text-gray-600">Type:</span>
                                <span className="font-medium">{project.type === 'consultation' ? 'Consultation' : 'Bon de commande'}</span>
                              </div>
                              <div className="flex justify-between">
                                <span className="text-gray-600">Nombre de lots:</span>
                                <span className="font-medium">{project.lots?.length || 0}</span>
                              </div>
                              <div className="flex justify-between">
                                <span className="text-gray-600">Statut:</span>
                                <span className="font-medium">{project.status || 'N/A'}</span>
                              </div>
                            </div>
                          </div>
                        </div>
                        
                        {project.lots && project.lots.length > 0 && (
                          <div className="mt-6">
                            <h4 className="text-sm font-semibold text-gray-900 mb-3 uppercase tracking-wide">
                              Lots ({project.lots.length})
                            </h4>
                            <div className="space-y-3">
                              {project.lots.map((lot, lotIndex) => (
                                <div key={lotIndex} className="bg-white rounded-lg border border-gray-200 p-4">
                                  <h5 className="font-medium text-gray-900 mb-2">
                                    Lot {lot.lotId}: {lot.lotName}
                                  </h5>
                                  {lot.items && lot.items.length > 0 && (
                                    <div className="mt-2">
                                      <div className="text-sm text-gray-600 mb-2">Articles ({lot.items.length}):</div>
                                      <div className="overflow-x-auto">
                                        <table className="min-w-full divide-y divide-gray-200">
                                          <thead className="bg-gray-50">
                                            <tr>
                                              <th className="px-3 py-2 text-left text-xs font-medium text-gray-500">Num</th>
                                              <th className="px-3 py-2 text-left text-xs font-medium text-gray-500">Désignation</th>
                                              <th className="px-3 py-2 text-left text-xs font-medium text-gray-500">Qté</th>
                                              <th className="px-3 py-2 text-left text-xs font-medium text-gray-500">Prix</th>
                                              <th className="px-3 py-2 text-left text-xs font-medium text-gray-500">Montant</th>
                                            </tr>
                                          </thead>
                                          <tbody className="divide-y divide-gray-200">
                                            {lot.items.map((item, itemIndex) => (
                                              <tr key={itemIndex}>
                                                <td className="px-3 py-2 text-sm">{item.numLot}</td>
                                                <td className="px-3 py-2 text-sm">{item.designation}</td>
                                                <td className="px-3 py-2 text-sm">{item.quantity}</td>
                                                <td className="px-3 py-2 text-sm">{item.price?.toLocaleString()} DA</td>
                                                <td className="px-3 py-2 text-sm font-medium">{item.montant?.toLocaleString()} DA</td>
                                              </tr>
                                            ))}
                                          </tbody>
                                        </table>
                                      </div>
                                    </div>
                                  )}
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                        
                        <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                          <div className="flex items-start">
                            <AlertCircle className="w-5 h-5 text-blue-600 mr-3 mt-0.5" />
                            <div>
                              <p className="text-sm text-blue-800">
                                Les offres pour ce projet peuvent être soumises jusqu'au {project.submissionDeadline ? new Date(project.submissionDeadline).toLocaleDateString('fr-FR') : 'N/A'}. 
                                Les prix ne seront visibles qu'après l'ouverture des offres.
                              </p>
                            </div>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="mt-12 bg-white rounded-xl border border-gray-200 p-6">
            <div className="flex items-start">
              <div className="p-2 bg-gray-100 rounded-lg mr-4">
                <AlertCircle className="w-5 h-5 text-gray-600" />
              </div>
              <div>
                <h4 className="font-medium text-gray-900 mb-2">Critères d'affichage des offres en cours</h4>
                <ul className="text-sm text-gray-600 space-y-2">
                  <li className="flex items-start">
                    <span className="text-gray-400 mr-2">•</span>
                    Seuls les projets avec statut <span className="font-semibold">"published"</span> sont affichés
                  </li>
                  <li className="flex items-start">
                    <span className="text-gray-400 mr-2">•</span>
                    L'échéance de soumission doit être <span className="font-semibold">dans le futur</span>
                  </li>
                  <li className="flex items-start">
                    <span className="text-gray-400 mr-2">•</span>
                    Les projets en statut "draft", "closed" ou "archived" n'apparaissent pas ici
                  </li>
                  <li className="flex items-start">
                    <span className="text-gray-400 mr-2">•</span>
                    Les projets apparaissent automatiquement après publication et disparaissent après échéance
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default OffresEnCoursPage;