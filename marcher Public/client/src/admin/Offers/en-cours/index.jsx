// admin/offres/en-cours/index.jsx
import React, { useState, useEffect } from 'react';
import Layout from '../../components/Layout.jsx';
import { mockProjectsData } from './data/mockData';
import ProjectCard from './components/ProjectCard';
import StatsBar from './components/StatsBar';
import FiltersBar from './components/FiltersBar';
import { FileText, AlertCircle } from 'lucide-react';

const OffresEnCoursPage = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState('deadline');
  const [expandedProjects, setExpandedProjects] = useState(new Set(['project-1']));
  const [filteredProjects, setFilteredProjects] = useState([]);

  useEffect(() => {
    // Filter projects
    const filtered = mockProjectsData
      .filter(project => {
        const matchesSearch = 
          project.projectName.toLowerCase().includes(searchTerm.toLowerCase()) ||
          project.reference.toLowerCase().includes(searchTerm.toLowerCase()) ||
          project.offers.some(offer => 
            offer.fournisseurName.toLowerCase().includes(searchTerm.toLowerCase())
          );
        
        const hasOffers = project.offers && project.offers.length > 0;
        const isActive = new Date(project.submissionDeadline) > new Date();
        
        return matchesSearch && hasOffers && isActive;
      })
      .sort((a, b) => {
        switch (sortBy) {
          case 'deadline':
            return new Date(a.submissionDeadline) - new Date(b.submissionDeadline);
          case 'deadline-desc':
            return new Date(b.submissionDeadline) - new Date(a.submissionDeadline);
          case 'offers':
            return (b.offers?.length || 0) - (a.offers?.length || 0);
          case 'name':
            return a.projectName.localeCompare(b.projectName);
          default:
            return 0;
        }
      });
    
    setFilteredProjects(filtered);
  }, [searchTerm, sortBy]);

  const toggleProjectExpansion = (projectId) => {
    const newExpanded = new Set(expandedProjects);
    if (newExpanded.has(projectId)) {
      newExpanded.delete(projectId);
    } else {
      newExpanded.add(projectId);
    }
    setExpandedProjects(newExpanded);
  };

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
                  Consultation des offres reçues pour les projets actifs
                </p>
              </div>
              
              <div className="mt-4 lg:mt-0">
                <div className="flex items-center text-sm text-gray-600 bg-blue-50 px-4 py-2 rounded-lg">
                  <AlertCircle className="w-4 h-4 text-blue-600 mr-2" />
                  <span>Les prix ne sont pas visibles lors de la phase de soumission</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="max-w-7xl mx-auto px-8 py-8">
          {/* Statistics */}
          <StatsBar projects={filteredProjects} />
          
          {/* Filters */}
          <FiltersBar 
            searchTerm={searchTerm}
            setSearchTerm={setSearchTerm}
            sortBy={sortBy}
            setSortBy={setSortBy}
          />

          {/* Projects List */}
          <div>
            {filteredProjects.length === 0 ? (
              <div className="bg-white rounded-2xl border border-gray-200 p-12 text-center">
                <div className="inline-flex items-center justify-center w-20 h-20 bg-gray-50 rounded-full mb-6">
                  <FileText className="w-10 h-10 text-gray-400" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  Aucune offre correspondante
                </h3>
                <p className="text-gray-600 mb-6 max-w-md mx-auto">
                  Aucun projet actif ne correspond à votre recherche. 
                  Vérifiez les filtres ou revenez plus tard.
                </p>
              </div>
            ) : (
              <div>
                {filteredProjects.map((project, index) => (
                  <ProjectCard
                    key={project.id}
                    project={project}
                    isExpanded={expandedProjects.has(project.id)}
                    onToggle={() => toggleProjectExpansion(project.id)}
                    index={index}
                  />
                ))}
              </div>
            )}
          </div>

          {/* Information Footer */}
          <div className="mt-12 bg-white rounded-xl border border-gray-200 p-6">
            <div className="flex items-start">
              <div className="p-2 bg-gray-100 rounded-lg mr-4">
                <AlertCircle className="w-5 h-5 text-gray-600" />
              </div>
              <div>
                <h4 className="font-medium text-gray-900 mb-2">Informations importantes</h4>
                <ul className="text-sm text-gray-600 space-y-2">
                  <li className="flex items-start">
                    <span className="text-gray-400 mr-2">•</span>
                    Les prix des offres ne sont pas visibles pendant la phase de soumission pour garantir l'impartialité
                  </li>
                  <li className="flex items-start">
                    <span className="text-gray-400 mr-2">•</span>
                    Les offres peuvent être retirées par le fournisseur jusqu'à la date d'échéance
                  </li>
                  <li className="flex items-start">
                    <span className="text-gray-400 mr-2">•</span>
                    L'ouverture des offres se fera automatiquement à la date prévue
                  </li>
                  <li className="flex items-start">
                    <span className="text-gray-400 mr-2">•</span>
                    Contactez l'équipe d'achat pour toute question concernant les offres reçues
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