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
  Shield,
  DollarSign,
  Building2,
  Timer
} from 'lucide-react';

// دالة لتحويل الأرقام إلى كلمات بالعربية
const numberToArabicWords = (num) => {
  if (num === 0) return 'صفر';

  const ones = ['', 'واحد', 'اثنان', 'ثلاثة', 'أربعة', 'خمسة', 'ستة', 'سبعة', 'ثمانية', 'تسعة'];
  const tens = ['', '', 'عشرون', 'ثلاثون', 'أربعون', 'خمسون', 'ستون', 'سبعون', 'ثمانون', 'تسعون'];
  const hundreds = ['', 'مائة', 'مائتان', 'ثلاثمائة', 'أربعمائة', 'خمسمائة', 'ستمائة', 'سبعمائة', 'ثمانمائة', 'تسعمائة'];
  const teens = ['عشرة', 'أحد عشر', 'اثنا عشر', 'ثلاثة عشر', 'أربعة عشر', 'خمسة عشر', 'ستة عشر', 'سبعة عشر', 'ثمانية عشر', 'تسعة عشر'];

  const convertLessThanThousand = (n) => {
    if (n === 0) return '';
    
    let result = '';
    
    const hundredsDigit = Math.floor(n / 100);
    if (hundredsDigit > 0) {
      result += hundreds[hundredsDigit];
      n %= 100;
      if (n > 0) result += ' و';
    }
    
    if (n >= 10 && n < 20) {
      result += teens[n - 10];
    } else {
      const tensDigit = Math.floor(n / 10);
      const onesDigit = n % 10;
      
      if (tensDigit > 0) {
        result += tens[tensDigit];
        if (onesDigit > 0) result += ' و';
      }
      
      if (onesDigit > 0) {
        result += ones[onesDigit];
      }
    }
    
    return result;
  };

  const convertThousands = (n) => {
    const thousands = Math.floor(n / 1000);
    const remainder = n % 1000;
    
    let result = '';
    
    if (thousands > 0) {
      if (thousands === 1) {
        result = 'ألف';
      } else if (thousands === 2) {
        result = 'ألفان';
      } else if (thousands >= 3 && thousands <= 10) {
        result = convertLessThanThousand(thousands) + ' آلاف';
      } else if (thousands >= 11 && thousands <= 99) {
        result = convertLessThanThousand(thousands) + ' ألفا';
      } else {
        result = convertLessThanThousand(thousands) + ' ألف';
      }
      
      if (remainder > 0) {
        result += ' و' + convertLessThanThousand(remainder);
      }
    } else {
      result = convertLessThanThousand(remainder);
    }
    
    return result;
  };

  const convertMillions = (n) => {
    const millions = Math.floor(n / 1000000);
    const remainder = n % 1000000;
    
    let result = '';
    
    if (millions > 0) {
      if (millions === 1) {
        result = 'مليون';
      } else if (millions === 2) {
        result = 'مليونان';
      } else if (millions >= 3 && millions <= 10) {
        result = convertLessThanThousand(millions) + ' ملايين';
      } else {
        result = convertLessThanThousand(millions) + ' مليون';
      }
      
      if (remainder > 0) {
        result += ' و' + convertThousands(remainder);
      }
    } else {
      result = convertThousands(remainder);
    }
    
    return result;
  };

  const convertBillions = (n) => {
    const billions = Math.floor(n / 1000000000);
    const remainder = n % 1000000000;
    
    let result = '';
    
    if (billions > 0) {
      if (billions === 1) {
        result = 'مليار';
      } else if (billions === 2) {
        result = 'ملياران';
      } else if (billions >= 3 && billions <= 10) {
        result = convertLessThanThousand(billions) + ' مليارات';
      } else {
        result = convertLessThanThousand(billions) + ' مليار';
      }
      
      if (remainder > 0) {
        result += ' و' + convertMillions(remainder);
      }
    } else {
      result = convertMillions(remainder);
    }
    
    return result;
  };

  const integerPart = Math.floor(num);
  let words = convertBillions(integerPart);
  
  const decimalPart = Math.round((num - integerPart) * 100);
  if (decimalPart > 0) {
    words += ' دينار جزائري';
    words += ' و' + convertLessThanThousand(decimalPart);
    words += ' سنتيم';
  } else {
    words += ' دينار جزائري';
  }
  
  return words;
};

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
  const [tvaPercent, setTvaPercent] = useState(19); // Default TVA 19%
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchVendorProjects();
  }, []);

  const fetchVendorProjects = async () => {
    setLoading(true);
    setMessage('');
    try {
      console.log('Fetching vendor projects...');
      const response = await api.get('/vendor/projects');
      
      console.log('Response data:', response.data);
      
      let projects = [];
      if (Array.isArray(response.data)) {
        projects = response.data;
      } else if (response.data.data && Array.isArray(response.data.data.projects)) {
        projects = response.data.data.projects;
      } else if (response.data.projects && Array.isArray(response.data.projects)) {
        projects = response.data.projects;
      }
      
      console.log('Projects before filter:', projects);
      
      // Filter only consultations that are published and deadline not passed
      const today = new Date();
      const consultations = projects.filter(p => {
        console.log(`Project: ${p.projectName}, Type: ${p.type}, Status: ${p.status}`);
        const isPublished = p.type === 'consultation' && p.status === 'published';
        
        // Check if deadline is still valid
        let isDeadlineValid = true;
        if (p.submissionDeadline) {
          const deadline = new Date(p.submissionDeadline);
          isDeadlineValid = deadline > today;
        }
        
        return isPublished && isDeadlineValid;
      });
      
      console.log('Filtered consultations:', consultations);
      
      setVendorProjects(consultations);
      
      if (consultations.length === 0) {
        showMessage('No active consultation projects available at this time', 'info');
      }
    } catch (err) {
      console.error('Error fetching projects:', err);
      console.error('Error details:', err.response?.data);
      showMessage('Error fetching projects: ' + (err.response?.data?.message || err.message), 'error');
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
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric', 
      year: 'numeric' 
    });
  };

  const formatDateTime = (dateTimeString) => {
    if (!dateTimeString) return 'N/A';
    const date = new Date(dateTimeString);
    return date.toLocaleString('en-US', { 
      month: 'short', 
      day: 'numeric', 
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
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
      showMessage('Please enter project completion date.', 'error');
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
      const token = localStorage.getItem('token');
      const getUserFromToken = () => {
        try {
          if (!token) return {};
          const parts = token.split('.');
          if (parts.length < 2) return {};
          const payload = JSON.parse(atob(parts[1].replace(/-/g, '+').replace(/_/g, '/')));
          return {
            id: payload.id || payload._id || payload.sub || null,
            name: payload.name || localStorage.getItem('name') || '',
            email: payload.email || localStorage.getItem('email') || '',
            phone: payload.phone || localStorage.getItem('phoneNumber') || '',
          };
        } catch (e) {
          return {
            name: localStorage.getItem('name') || '',
            email: localStorage.getItem('email') || '',
            phone: localStorage.getItem('phoneNumber') || '',
          };
        }
      };

      const currentUser = getUserFromToken();

      const itemsPayload = quoteItems.map((i) => ({
        numLot: i.numLot,
        designation: i.designation,
        quantity: i.quantity,
        unit: i.unit,
        vendorPrice: parseFloat(i.vendorPrice),
        vendorDescription: i.vendorDescription,
        vendorMontant: parseFloat(i.vendorPrice) * i.quantity,
      }));

      const totalHT = itemsPayload.reduce((s, it) => s + (it.vendorMontant || 0), 0);
      const tvaAmount = totalHT * (parseFloat(tvaPercent) / 100);
      const totalTTC = totalHT + tvaAmount;

      const data = {
        projectId: selectedProject._id,
        lotId: selectedLot.lotId,
        vendorId: currentUser.id || undefined,
        vendorName: currentUser.name || localStorage.getItem('name') || '',
        vendorEmail: currentUser.email || localStorage.getItem('email') || '',
        vendorPhone: currentUser.phone || localStorage.getItem('phoneNumber') || '',
        projectDeadline: new Date(projectDeadline).toISOString(),
        warrantyDuration: parseInt(warrantyDuration),
        tvaPercent: parseFloat(tvaPercent) || 0,
        items: itemsPayload,
        totalHT,
        tvaAmount,
        totalTTC,
      };

      await api.post('/vendor/quotes', data);
      showMessage('Quote submitted successfully!', 'success');

      setTimeout(() => {
        setSelectedProject(null);
        setSelectedLot(null);
        setQuoteItems([]);
        setProjectDeadline('');
        setWarrantyDuration('');
        setTvaPercent(19);
      }, 1500);
    } catch (err) {
      console.error('Error submitting quote:', err);
      showMessage('Error submitting quote: ' + (err.response?.data?.message || err.message), 'error');
    } finally {
      setLoading(false);
    }
  };

  const calculateTotalHT = () => {
    return quoteItems.reduce((sum, item) => {
      const price = parseFloat(item.vendorPrice) || 0;
      return sum + (price * item.quantity);
    }, 0);
  };

  const calculateTVA = () => {
    return calculateTotalHT() * (parseFloat(tvaPercent) / 100);
  };

  const calculateTotalTTC = () => {
    return calculateTotalHT() + calculateTVA();
  };

  const filteredProjects = vendorProjects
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
                    <span>Published: {formatDate(project.publicationDate)}</span>
                  </div>
                  <div className="flex items-center">
                    <Timer size={16} className="mr-2 text-orange-400" />
                    <span>Deadline: {formatDateTime(project.submissionDeadline)}</span>
                  </div>
                  <div className="flex items-center">
                    <Building2 size={16} className="mr-2 text-gray-400" />
                    <span>{project.technicalDocs?.lots?.length || 0} Lots</span>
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
                {searchTerm ? 'Try adjusting your search' : 'No active consultation projects available'}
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

          {/* Project Info Banner */}
          <div className="mb-6 p-4 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg border border-blue-200">
            <h3 className="font-semibold text-gray-900 mb-2">{selectedProject.projectName}</h3>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3 text-sm">
              <div>
                <span className="text-gray-500">Publication:</span>
                <span className="ml-2 font-medium">{formatDate(selectedProject.publicationDate)}</span>
              </div>
              <div>
                <span className="text-gray-500">Deadline:</span>
                <span className="ml-2 font-medium text-orange-600">{formatDateTime(selectedProject.submissionDeadline)}</span>
              </div>
              <div>
                <span className="text-gray-500">Opening:</span>
                <span className="ml-2 font-medium">{formatDateTime(selectedProject.offersOpeningTime)}</span>
              </div>
            </div>
          </div>

          <div className="space-y-4">
            {selectedProject.technicalDocs?.lots?.map((lot) => (
              <div key={lot.lotId} className="bg-white rounded-lg shadow border border-gray-200 overflow-hidden">
                {/* Lot Header */}
                <div className="bg-gradient-to-r from-blue-50 to-blue-100 p-5 border-b border-gray-200">
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-3 mb-2">
                        <h3 className="text-xl font-bold text-gray-900">{lot.lotName}</h3>
                        <span className="flex items-center px-2.5 py-1 bg-blue-100 text-blue-700 rounded-md text-xs font-semibold">
                          <Layers size={14} className="mr-1" />
                          Lot #{lot.lotId}
                        </span>
                      </div>
                      <p className="text-sm text-gray-600">
                        {lot.items?.length || 0} items available
                      </p>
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
                    <Package size={20} className="text-blue-600 mr-2" />
                    <h4 className="font-semibold text-gray-900">Items</h4>
                  </div>
                  
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead>
                        <tr className="border-b border-gray-200 bg-gray-50">
                          <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">#</th>
                          <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Designation</th>
                          <th className="px-4 py-3 text-center text-xs font-semibold text-gray-600 uppercase">Unit</th>
                          <th className="px-4 py-3 text-center text-xs font-semibold text-gray-600 uppercase">Quantity</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-200">
                        {lot.items.map((item, itemIndex) => (
                          <tr key={itemIndex} className="hover:bg-gray-50 transition-colors">
                            <td className="px-4 py-3">
                              <span className="inline-flex items-center justify-center w-8 h-8 bg-blue-100 text-blue-700 rounded-full text-sm font-semibold">
                                {itemIndex + 1}
                              </span>
                            </td>
                            <td className="px-4 py-3">
                              <p className="font-medium text-gray-900">{item.designation}</p>
                              {item.descriptiveBill && (
                                <p className="text-sm text-gray-500 mt-1">{item.descriptiveBill}</p>
                              )}
                            </td>
                            <td className="px-4 py-3 text-center text-gray-700">{item.unit}</td>
                            <td className="px-4 py-3 text-center text-gray-700 font-medium">{item.quantity}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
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
              Quote Submission - {selectedLot.lotName}
            </h3>

            {/* Project Commitment Information */}
            <div className="mb-6 p-5 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg border border-blue-200">
              <h4 className="font-semibold text-gray-900 mb-4 flex items-center">
                <Info size={18} className="mr-2 text-blue-600" />
                Your Project Commitment
              </h4>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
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
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center">
                    <DollarSign size={16} className="mr-2 text-green-600" />
                    TVA (%)
                  </label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    step="0.01"
                    value={tvaPercent}
                    onChange={(e) => setTvaPercent(e.target.value)}
                    className="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                  />
                  <p className="text-xs text-gray-600 mt-1">VAT percentage to apply</p>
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
                          Item #{index + 1}
                        </span>
                        <h4 className="font-semibold text-gray-900">{item.designation}</h4>
                        <p className="text-sm text-gray-600 mt-1">Quantity: {item.quantity} {item.unit}</p>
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

            {/* Total Calculations */}
            <div className="space-y-3 mb-5">
              <div className="bg-gradient-to-r from-blue-50 to-blue-100 rounded-lg p-4 border border-blue-200">
                <div className="flex items-center justify-between py-1">
                  <span className="font-semibold text-gray-700">Total HT:</span>
                  <span className="text-xl font-bold text-blue-600">{calculateTotalHT().toFixed(2)} DZD</span>
                </div>
                <div className="flex items-center justify-between py-1">
                  <span className="font-semibold text-gray-700">TVA ({tvaPercent}%):</span>
                  <span className="text-lg font-bold text-green-600">{calculateTVA().toFixed(2)} DZD</span>
                </div>
                <div className="flex items-center justify-between pt-2 mt-2 border-t border-blue-200">
                  <span className="font-bold text-gray-900">Total TTC:</span>
                  <span className="text-2xl font-bold text-blue-700">{calculateTotalTTC().toFixed(2)} DZD</span>
                </div>
              </div>

              {/* Total in Arabic Words */}
              {calculateTotalTTC() > 0 && (
                <div className="bg-gradient-to-r from-green-50 to-emerald-50 rounded-lg p-4 border border-green-200">
                  <div className="flex items-start">
                    <CheckCircle className="w-5 h-5 text-green-600 mt-1 flex-shrink-0 mr-3" />
                    <div className="flex-1">
                      <p className="text-sm font-medium text-gray-900 mb-1">المبلغ الإجمالي بالحروف:</p>
                      <p className="text-base font-bold text-green-800 leading-relaxed" style={{ direction: 'rtl', textAlign: 'right' }}>
                        {numberToArabicWords(calculateTotalTTC())}
                      </p>
                    </div>
                  </div>
                </div>
              )}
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