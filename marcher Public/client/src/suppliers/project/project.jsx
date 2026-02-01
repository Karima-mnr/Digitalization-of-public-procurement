import React, { useState, useEffect } from 'react';
import api from '../../api/axios.js';
import { 
  CheckCircle, 
  Clock, 
  Calendar,
  Package,
  FileText,
  Send,
  ArrowLeft,
  Search,
  AlertCircle,
  ChevronRight,
  Layers,
  Info,
  Shield
} from 'lucide-react';

const Projects = () => {
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState('info');
  const [vendorProjects, setVendorProjects] = useState([]);
  const [selectedProject, setSelectedProject] = useState(null);
  const [selectedLot, setSelectedLot] = useState(null);
  const [quoteItems, setQuoteItems] = useState([]);
  const [projectDeadline, setProjectDeadline] = useState('');
  const [warrantyDuration, setWarrantyDuration] = useState('');
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchVendorProjects();
  }, []);

  const fetchVendorProjects = async () => {
    setLoading(true);
    setMessage('');
    try {
      const response = await api.get('/vendor/projects');
      // Filter only consultations
      const consultations = response.data.filter(p => p.type === 'consultation');
      setVendorProjects(consultations);
    } catch (err) {
      showMessage('Error fetching projects: ' + err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  const showMessage = (text, type = 'info') => {
    setMessage(text);
    setMessageType(type);
    setTimeout(() => setMessage(''), 5000);
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric', 
      year: 'numeric' 
    });
  };

  const handleSelectProject = (project) => {
    setSelectedProject(project);
    setSelectedLot(null);
  };

  const handleSelectLot = (lot) => {
    const items = lot.items.map((item) => ({
      ...item,
      vendorPrice: '',
      vendorDescription: '',
    }));
    setQuoteItems(items);
    setSelectedLot(lot);
    setProjectDeadline('');
    setWarrantyDuration('');
  };

  const handleItemChange = (index, field, value) => {
    const updatedItems = [...quoteItems];
    updatedItems[index][field] = value;
    setQuoteItems(updatedItems);
  };

  const handleSubmitQuote = async () => {
    if (!projectDeadline) {
      showMessage('Please enter project deadline date.', 'error');
      return;
    }

    if (!warrantyDuration) {
      showMessage('Please enter warranty duration.', 'error');
      return;
    }
    
    if (!quoteItems.every((i) => i.vendorPrice && i.vendorDescription)) {
      showMessage('Please fill in all price and description fields.', 'error');
      return;
    }

    setLoading(true);
    try {
      const data = {
        projectId: selectedProject._id,
        lotId: selectedLot.lotId,
        projectDeadline,
        warrantyDuration: parseInt(warrantyDuration),
        items: quoteItems.map((i) => ({
          numLot: i.numLot,
          designation: i.designation,
          quantity: i.quantity,
          vendorPrice: parseFloat(i.vendorPrice),
          vendorDescription: i.vendorDescription,
          vendorMontant: parseFloat(i.vendorPrice) * i.quantity,
        })),
      };
      
      await api.post('/vendor/quote', data);
      showMessage('Quote submitted successfully!', 'success');
      
      setTimeout(() => {
        setSelectedProject(null);
        setSelectedLot(null);
        setQuoteItems([]);
        setProjectDeadline('');
        setWarrantyDuration('');
      }, 1500);
    } catch (err) {
      showMessage('Error submitting quote: ' + err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  const calculateTotal = () => {
    return quoteItems.reduce((sum, item) => {
      const price = parseFloat(item.vendorPrice) || 0;
      return sum + (price * item.quantity);
    }, 0);
  };

  const filteredProjects = vendorProjects
    .filter(project => project.type === 'consultation')
    .filter(project => project.projectName.toLowerCase().includes(searchTerm.toLowerCase()));

  return (
    <>
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-900 mb-1">
          {!selectedProject ? 'Available Projects' : 
           !selectedLot ? 'Select a Lot' : 'Submit Quote'}
        </h1>
        <p className="text-gray-600 text-sm">
          {!selectedProject ? 'Browse and submit quotes for university procurement projects' :
           !selectedLot ? `Project: ${selectedProject.projectName}` : 
           `Lot: ${selectedLot.lotName}`}
        </p>
      </div>

      {/* Message Alert */}
      {message && (
        <div className={`mb-6 p-4 rounded-lg flex items-center space-x-3 ${
          messageType === 'success' ? 'bg-green-50 text-green-800 border border-green-200' :
          messageType === 'error' ? 'bg-red-50 text-red-800 border border-red-200' :
          'bg-blue-50 text-blue-800 border border-blue-200'
        }`}>
          {messageType === 'success' ? <CheckCircle size={20} /> :
           messageType === 'error' ? <AlertCircle size={20} /> :
           <Info size={20} />}
          <span className="font-medium">{message}</span>
        </div>
      )}

      {/* Loading State */}
      {loading && !selectedLot && (
        <div className="flex items-center justify-center py-16">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-4 border-blue-600 mx-auto mb-3"></div>
            <p className="text-gray-600">Loading...</p>
          </div>
        </div>
      )}

      {/* Project List View */}
      {!loading && !selectedProject && (
        <div>
          {/* Search Bar */}
          <div className="mb-6">
            <div className="relative max-w-md">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
              <input
                type="text"
                placeholder="Search projects..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
          </div>

          {/* Projects Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredProjects.map((project) => (
              <div
                key={project._id}
                onClick={() => handleSelectProject(project)}
                className="bg-white rounded-lg shadow hover:shadow-lg transition-all cursor-pointer border border-gray-200 p-5 hover:border-blue-300"
              >
                <div className="flex items-start justify-between mb-3">
                  <span className={`px-2.5 py-1 rounded-md text-xs font-semibold ${
                    project.type === 'consultation' 
                      ? 'bg-purple-100 text-purple-700' 
                      : 'bg-blue-100 text-blue-700'
                  }`}>
                    {project.type === 'consultation' ? 'Consultation' : 'Bon Commande'}
                  </span>
                  <ChevronRight className="text-gray-400" size={20} />
                </div>

                <h3 className="text-lg font-bold text-gray-900 mb-3 line-clamp-2">
                  {project.projectName}
                </h3>

                <div className="space-y-2 text-sm text-gray-600">
                  <div className="flex items-center">
                    <Calendar size={16} className="mr-2 text-gray-400" />
                    {formatDate(project.createdAt)}
                  </div>
                  <div className="flex items-center">
                    <Package size={16} className="mr-2 text-gray-400" />
                    {project.lots?.length || 0} Lots
                  </div>
                </div>
              </div>
            ))}
          </div>

          {filteredProjects.length === 0 && (
            <div className="text-center py-16 bg-white rounded-lg border border-gray-200">
              <Package size={48} className="mx-auto text-gray-300 mb-3" />
              <h3 className="text-lg font-semibold text-gray-600 mb-1">No Projects Found</h3>
              <p className="text-gray-500 text-sm">
                {searchTerm ? 'Try adjusting your search' : 'No projects available'}
              </p>
            </div>
          )}
        </div>
      )}

      {/* LOTS DISPLAY WITH FULL DETAILS */}
      {selectedProject && !selectedLot && (
        <div>
          <button
            onClick={() => setSelectedProject(null)}
            className="mb-6 flex items-center text-blue-600 hover:text-blue-700 font-medium"
          >
            <ArrowLeft size={20} className="mr-2" />
            Back to Projects
          </button>

          <div className="space-y-4">
            {selectedProject.lots.map((lot) => (
              <div key={lot.lotId} className="bg-white rounded-lg shadow border border-gray-200 overflow-hidden">
                {/* Lot Header */}
                <div className="bg-gradient-to-r from-blue-50 to-blue-100 p-5 border-b border-gray-200">
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-3 mb-2">
                        <h3 className="text-xl font-bold text-gray-900">{lot.lotName}</h3>
                        {lot.announced ? (
                          <span className="flex items-center px-2.5 py-1 bg-green-100 text-green-700 rounded-md text-xs font-semibold">
                            <CheckCircle size={14} className="mr-1" />
                            Announced
                          </span>
                        ) : (
                          <span className="flex items-center px-2.5 py-1 bg-amber-100 text-amber-700 rounded-md text-xs font-semibold">
                            <Clock size={14} className="mr-1" />
                            Pending
                          </span>
                        )}
                      </div>
                      <p className="text-sm text-gray-600">Lot ID: {lot.lotId}</p>
                    </div>
                    <button
                      onClick={() => handleSelectLot(lot)}
                      className="px-6 py-2.5 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors shadow-sm"
                    >
                      Submit Quote
                    </button>
                  </div>
                </div>

                {/* Lot Items Table */}
                <div className="p-5">
                  <div className="flex items-center mb-4">
                    <Layers size={20} className="text-blue-600 mr-2" />
                    <h4 className="font-semibold text-gray-900">Items ({lot.items.length})</h4>
                  </div>
                  
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead>
                        <tr className="border-b border-gray-200 bg-gray-50">
                          <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Num</th>
                          <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Designation</th>
                          <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Quantity</th>
                          <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Unit</th>
                          <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Unit Price</th>
                          <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Total</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-200">
                        {lot.items.map((item, itemIndex) => (
                          <tr key={itemIndex} className="hover:bg-gray-50 transition-colors">
                            <td className="px-4 py-3">
                              <span className="inline-flex items-center justify-center w-8 h-8 bg-blue-100 text-blue-700 rounded-full text-sm font-semibold">
                                {item.numLot}
                              </span>
                            </td>
                            <td className="px-4 py-3">
                              <p className="font-medium text-gray-900">{item.designation}</p>
                              {item.description && (
                                <p className="text-sm text-gray-500 mt-1">{item.description}</p>
                              )}
                            </td>
                            <td className="px-4 py-3 text-gray-700 font-medium">{item.quantity}</td>
                            <td className="px-4 py-3 text-gray-600">{item.unite || '-'}</td>
                            <td className="px-4 py-3 text-gray-700 font-medium">
                              {item.prixUnitaire ? `${item.prixUnitaire.toFixed(2)} DZD` : '-'}
                            </td>
                            <td className="px-4 py-3 text-gray-900 font-semibold">
                              {item.montant ? `${item.montant.toFixed(2)} DZD` : '-'}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  {/* Lot Total */}
                  {lot.items.some(item => item.montant) && (
                    <div className="mt-4 flex justify-end">
                      <div className="bg-blue-50 px-6 py-3 rounded-lg">
                        <span className="text-sm text-gray-600 mr-3">Lot Total:</span>
                        <span className="text-lg font-bold text-blue-600">
                          {lot.items.reduce((sum, item) => sum + (item.montant || 0), 0).toFixed(2)} DZD
                        </span>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Quote Submission Form */}
      {selectedLot && (
        <div>
          <button
            onClick={() => setSelectedLot(null)}
            className="mb-6 flex items-center text-blue-600 hover:text-blue-700 font-medium"
          >
            <ArrowLeft size={20} className="mr-2" />
            Back to Lots
          </button>

          <div className="bg-white rounded-lg shadow border border-gray-200 p-6">
            <h3 className="text-lg font-bold text-gray-900 mb-5 flex items-center">
              <FileText size={20} className="mr-2 text-blue-600" />
              Quote Details
            </h3>

            {/* Project Commitment Information - Vendor Input */}
            <div className="mb-6 p-5 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg border border-blue-200">
              <h4 className="font-semibold text-gray-900 mb-4 flex items-center">
                <Info size={18} className="mr-2 text-blue-600" />
                Your Project Commitment
              </h4>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center">
                    <Calendar size={16} className="mr-2 text-blue-600" />
                    Project Completion Date *
                  </label>
                  <input
                    type="date"
                    value={projectDeadline}
                    onChange={(e) => setProjectDeadline(e.target.value)}
                    min={new Date().toISOString().split('T')[0]}
                    className="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                  />
                  <p className="text-xs text-gray-600 mt-1">
                    When can you complete this project?
                  </p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center">
                    <Shield size={16} className="mr-2 text-indigo-600" />
                    Warranty Duration (months) *
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="120"
                    value={warrantyDuration}
                    onChange={(e) => setWarrantyDuration(e.target.value)}
                    placeholder="e.g., 12, 24, 36"
                    className="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                  />
                  <p className="text-xs text-gray-600 mt-1">
                    How many months of warranty do you offer?
                  </p>
                </div>
              </div>

              <div className="mt-3 p-3 bg-white bg-opacity-60 rounded-md">
                <p className="text-xs text-gray-700">
                  <strong>Note:</strong> These commitments will be part of your quote and contract terms.
                </p>
              </div>
            </div>

            {/* Quote Items */}
            <div className="space-y-4 mb-6">
              <h4 className="font-semibold text-gray-900 flex items-center">
                <Package size={18} className="mr-2 text-blue-600" />
                Items & Pricing
              </h4>
              {quoteItems.map((item, index) => (
                <div key={index} className="border border-gray-200 rounded-lg p-4 hover:border-blue-300 transition-colors">
                  <div className="mb-3">
                    <div className="flex items-start justify-between">
                      <div>
                        <span className="inline-block px-2 py-1 bg-blue-100 text-blue-700 text-xs font-semibold rounded mb-2">
                          #{item.numLot}
                        </span>
                        <h4 className="font-semibold text-gray-900">{item.designation}</h4>
                        <p className="text-sm text-gray-600 mt-1">Quantity: {item.quantity}</p>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1.5">
                        Unit Price (DZD) *
                      </label>
                      <input
                        type="number"
                        step="0.01"
                        value={item.vendorPrice}
                        onChange={(e) => handleItemChange(index, 'vendorPrice', e.target.value)}
                        placeholder="0.00"
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                      />
                      {item.vendorPrice && (
                        <p className="text-xs text-gray-600 mt-1">
                          Total: {(parseFloat(item.vendorPrice) * item.quantity).toFixed(2)} DZD
                        </p>
                      )}
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1.5">
                        Description *
                      </label>
                      <input
                        type="text"
                        value={item.vendorDescription}
                        onChange={(e) => handleItemChange(index, 'vendorDescription', e.target.value)}
                        placeholder="Brand, model, specifications..."
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Total */}
            <div className="bg-gradient-to-r from-blue-50 to-blue-100 rounded-lg p-4 mb-5 border border-blue-200">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-gray-900">Total Quote Amount:</span>
                <span className="text-2xl font-bold text-blue-600">
                  {calculateTotal().toFixed(2)} DZD
                </span>
              </div>
            </div>

            {/* Buttons */}
            <div className="flex justify-end gap-3">
              <button
                onClick={() => setSelectedLot(null)}
                className="px-5 py-2.5 bg-gray-200 text-gray-700 rounded-lg font-medium hover:bg-gray-300 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleSubmitQuote}
                disabled={loading}
                className="px-5 py-2.5 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
              >
                {loading ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                    Submitting...
                  </>
                ) : (
                  <>
                    <Send size={18} className="mr-2" />
                    Submit Quote
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default Projects;