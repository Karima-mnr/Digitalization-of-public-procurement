// admin/offres/en-cours/components/OfferCard.jsx
import React from 'react';
import { Mail, Phone, MapPin, Clock, FileText, Download, CheckCircle, XCircle, AlertCircle } from 'lucide-react';

const OfferCard = ({ offer }) => {
  const getStatusIcon = (status) => {
    switch (status) {
      case 'submitted':
        return <CheckCircle className="w-4 h-4 text-emerald-500" />;
      case 'pending':
        return <AlertCircle className="w-4 h-4 text-amber-500" />;
      default:
        return <XCircle className="w-4 h-4 text-gray-500" />;
    }
  };

  const getStatusText = (status) => {
    switch (status) {
      case 'submitted':
        return 'Soumise';
      case 'pending':
        return 'En attente';
      default:
        return 'Non soumise';
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('fr-FR', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="bg-white border border-gray-200 rounded-xl overflow-hidden hover:shadow-sm transition-shadow">
      {/* Fournisseur Header */}
      <div className="bg-gray-50 px-6 py-4 border-b border-gray-200">
        <div className="flex items-center justify-between">
          <div className="flex items-center">
            <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-blue-600 rounded-lg flex items-center justify-center mr-4">
              <span className="text-white font-bold text-sm">
                {offer.fournisseurName.charAt(0)}
              </span>
            </div>
            <div>
              <h4 className="font-semibold text-gray-900">{offer.fournisseurName}</h4>
              <div className="flex items-center text-sm text-gray-600 mt-1">
                <span className="mr-3">Inscrit le {formatDate(offer.registrationDate)}</span>
              </div>
            </div>
          </div>
          
          <div className="flex items-center space-x-3">
            <div className={`px-3 py-1.5 rounded-full text-xs font-medium flex items-center ${
              offer.status === 'submitted' ? 'bg-emerald-50 text-emerald-700' :
              offer.status === 'pending' ? 'bg-amber-50 text-amber-700' :
              'bg-gray-100 text-gray-700'
            }`}>
              {getStatusIcon(offer.status)}
              <span className="ml-1.5">{getStatusText(offer.status)}</span>
            </div>
            
            <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors" title="Télécharger documents">
              <Download className="w-4 h-4 text-gray-600" />
            </button>
          </div>
        </div>
      </div>

      {/* Contact Info */}
      <div className="px-6 py-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
          <div className="flex items-center">
            <Mail className="w-4 h-4 text-gray-500 mr-2 flex-shrink-0" />
            <span className="text-gray-700 truncate">{offer.fournisseurEmail}</span>
          </div>
          <div className="flex items-center">
            <Phone className="w-4 h-4 text-gray-500 mr-2 flex-shrink-0" />
            <span className="text-gray-700">{offer.fournisseurPhone}</span>
          </div>
          <div className="flex items-center">
            <MapPin className="w-4 h-4 text-gray-500 mr-2 flex-shrink-0" />
            <span className="text-gray-700 truncate">{offer.fournisseurAddress}</span>
          </div>
        </div>
      </div>

      {/* Documents */}
      <div className="px-6 py-4 bg-gray-50/50 border-t border-gray-200">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center">
            <FileText className="w-4 h-4 text-gray-500 mr-2" />
            <span className="text-sm font-medium text-gray-700">Documents joints</span>
          </div>
          <span className="text-xs text-gray-500">{offer.documents.length} fichier(s)</span>
        </div>
        <div className="space-y-2">
          {offer.documents.slice(0, 2).map((doc, index) => (
            <div key={index} className="flex items-center justify-between bg-white px-3 py-2 rounded-lg border border-gray-200">
              <div className="flex items-center">
                <FileText className="w-3 h-3 text-gray-500 mr-2" />
                <span className="text-sm text-gray-700 truncate">{doc.name}</span>
              </div>
              <div className="flex items-center space-x-3">
                <span className="text-xs text-gray-500">{doc.size}</span>
                <button className="text-blue-600 hover:text-blue-800 text-sm font-medium">
                  Voir
                </button>
              </div>
            </div>
          ))}
          {offer.documents.length > 2 && (
            <div className="text-center">
              <button className="text-blue-600 hover:text-blue-800 text-sm font-medium">
                + {offer.documents.length - 2} autres documents
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Lots Selection */}
      <div className="px-6 py-4">
        <div className="mb-3">
          <span className="text-sm font-medium text-gray-700">Lots sélectionnés</span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {offer.lots.map((lot) => (
            <div key={lot.lotId} className={`p-3 rounded-lg border ${
              lot.selected 
                ? 'bg-blue-50 border-blue-200' 
                : 'bg-gray-50 border-gray-200 opacity-60'
            }`}>
              <div className="flex items-center mb-2">
                <div className={`w-2 h-2 rounded-full mr-2 ${
                  lot.selected ? 'bg-blue-500' : 'bg-gray-400'
                }`} />
                <span className="text-sm font-medium text-gray-700">
                  Lot {lot.lotId}
                </span>
              </div>
              <div className="text-xs text-gray-600 truncate">{lot.lotName}</div>
              {lot.note && (
                <div className="mt-2 text-xs text-gray-500">{lot.note}</div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Footer */}
      <div className="px-6 py-4 bg-gray-50 border-t border-gray-200">
        <div className="flex items-center justify-between">
          <div className="flex items-center text-sm text-gray-600">
            <Clock className="w-4 h-4 mr-2" />
            <span>Soumis le {formatDate(offer.submissionDate)}</span>
          </div>
          <button className="px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition-colors">
            Détails de l'offre
          </button>
        </div>
      </div>
    </div>
  );
};

export default OfferCard;