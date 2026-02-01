// admin/offres/en-cours/components/ProjectCard.jsx
import React from 'react';
import { Calendar, Clock, Tag, ChevronDown, ChevronUp, Users, DollarSign, FileText } from 'lucide-react';
import OfferCard from './OfferCard';

const ProjectCard = ({ project, isExpanded, onToggle, index }) => {
  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('fr-FR', {
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    });
  };

  const getDaysRemaining = (deadline) => {
    const today = new Date();
    const deadlineDate = new Date(deadline);
    const diffTime = deadlineDate - today;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays > 0 ? diffDays : 0;
  };

  const getStatusColor = (days) => {
    if (days <= 3) return 'bg-red-50 text-red-700 border-red-200';
    if (days <= 7) return 'bg-amber-50 text-amber-700 border-amber-200';
    return 'bg-emerald-50 text-emerald-700 border-emerald-200';
  };

  const daysRemaining = getDaysRemaining(project.submissionDeadline);
  const totalOffers = project.offers?.length || 0;

  return (
    <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden mb-6">
      {/* Project Header */}
      <div className="p-6 cursor-pointer hover:bg-gray-50/30 transition-colors" onClick={onToggle}>
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <div className="flex items-start gap-4">
              <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${
                index % 3 === 0 ? 'bg-blue-50 text-blue-600' :
                index % 3 === 1 ? 'bg-emerald-50 text-emerald-600' :
                'bg-violet-50 text-violet-600'
              }`}>
                <FileText className="w-6 h-6" />
              </div>
              
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-2">
                  <h3 className="text-lg font-semibold text-gray-900">{project.projectName}</h3>
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(daysRemaining)}`}>
                    {daysRemaining} jours restants
                  </span>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm text-gray-600">
                  <div className="flex items-center">
                    <Tag className="w-4 h-4 mr-2 flex-shrink-0" />
                    <span className="truncate">
                      Réf: <span className="font-medium">{project.reference}</span>
                    </span>
                  </div>
                  
                  <div className="flex items-center">
                    <DollarSign className="w-4 h-4 mr-2 flex-shrink-0" />
                    <span>Budget: <span className="font-medium">{project.totalBudget}</span></span>
                  </div>
                  
                  <div className="flex items-center">
                    <Users className="w-4 h-4 mr-2 flex-shrink-0" />
                    <span>
                      {totalOffers} offre{totalOffers > 1 ? 's' : ''} reçue{totalOffers > 1 ? 's' : ''}
                    </span>
                  </div>
                </div>
                
                <div className="flex items-center gap-6 mt-4 text-sm text-gray-600">
                  <div className="flex items-center">
                    <Calendar className="w-4 h-4 mr-2" />
                    <span>Publié: {formatDate(project.publicationDate)}</span>
                  </div>
                  
                  <div className="flex items-center">
                    <Clock className="w-4 h-4 mr-2" />
                    <span>Échéance: {formatDate(project.submissionDeadline)}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
          
          <button className="ml-4 p-2 hover:bg-gray-100 rounded-lg transition-colors">
            {isExpanded ? (
              <ChevronUp className="w-5 h-5 text-gray-500" />
            ) : (
              <ChevronDown className="w-5 h-5 text-gray-500" />
            )}
          </button>
        </div>
      </div>

      {/* Expanded Content */}
      {isExpanded && (
        <div className="border-t border-gray-200">
          {/* Project Lots */}
          <div className="p-6 border-b border-gray-200 bg-gray-50/30">
            <h4 className="text-sm font-semibold text-gray-900 uppercase tracking-wider mb-4">
              Lots de la consultation
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {project.lots.map((lot) => (
                <div key={lot.lotId} className="bg-white rounded-lg border border-gray-200 p-4 hover:shadow-sm transition-shadow">
                  <div className="flex items-center mb-2">
                    <div className={`w-3 h-3 rounded-full mr-2 ${
                      lot.lotId === 1 ? 'bg-blue-500' :
                      lot.lotId === 2 ? 'bg-emerald-500' :
                      'bg-violet-500'
                    }`} />
                    <span className="text-sm font-medium text-gray-900">
                      Lot {lot.lotId}: {lot.lotName}
                    </span>
                  </div>
                  {lot.description && (
                    <p className="text-sm text-gray-600 mt-1">{lot.description}</p>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Offers List */}
          <div className="p-6">
            <h4 className="text-sm font-semibold text-gray-900 uppercase tracking-wider mb-6">
              Offres reçues ({totalOffers})
            </h4>
            <div className="space-y-6">
              {project.offers.map((offer, offerIndex) => (
                <OfferCard 
                  key={offer.id} 
                  offer={offer} 
                  projectIndex={index}
                  offerIndex={offerIndex}
                />
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProjectCard;