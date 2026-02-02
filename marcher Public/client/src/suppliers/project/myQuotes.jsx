import React, { useState, useEffect } from 'react';
import api from '../../api/axios.js';
import { 
  FileText, 
  Calendar,
  Package,
  DollarSign,
  CheckCircle,
  Clock,
  XCircle,
  Eye,
  ArrowLeft,
  Building,
  Mail,
  Phone,
  Shield,
  Info,
  Edit2,
  Save,
  X,
  AlertCircle
} from 'lucide-react';

// دالة لتحويل الأرقام إلى كلمات بالعربية
const numberToArabicWords = (num) => {
  if (num === 0) return 'صفر';

  const ones = ['', 'واحد', 'اثنان', 'ثلاثة', 'أربعة', 'خمسة', 'ستة', 'سبعة', 'ثمانية', 'تسعة'];
  const tens = ['', '', 'عشرون', 'ثلاثون', 'أربعون', 'خمسون', 'ستون', 'سبعون', 'ثمانون', 'تسعون'];
  const hundreds = ['', 'مائة', 'مائتان', 'ثلاثمائة', 'أربعمائة', 'خمسمائة', 'ستمائة', 'سبعمائة', 'ثماانمائة', 'تسعمائة'];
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

const MyQuotes = () => {
  const [loading, setLoading] = useState(false);
  const [quotes, setQuotes] = useState([]);
  const [selectedQuote, setSelectedQuote] = useState(null);
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState('info');
  const [currentUserPhone, setCurrentUserPhone] = useState('');
  
  // ✅ EDIT MODE STATE
  const [isEditing, setIsEditing] = useState(false);
  const [editedQuote, setEditedQuote] = useState(null);

  useEffect(() => {
    fetchMyQuotes();
    // fetch current user phone for fallback display
    const token = localStorage.getItem('token');
    if (token) {
      api.get('/auth/me', { headers: { Authorization: `Bearer ${token}` } })
        .then(res => {
          setCurrentUserPhone(res.data.phoneNumber || '');
        })
        .catch(err => {
          console.debug('Could not fetch current user phone:', err?.response?.data || err.message);
        });
    }
  }, []);

  const fetchMyQuotes = async () => {
    setLoading(true);
    try {
      const response = await api.get('/vendor/quotes');
      console.log('📥 Quotes received:', response.data);

      // determine current vendor id/email from token or localStorage
      const token = localStorage.getItem('token');
      const getUserFromToken = () => {
        try {
          if (!token) return {};
          const parts = token.split('.');
          if (parts.length < 2) return {};
          const payload = JSON.parse(atob(parts[1].replace(/-/g, '+').replace(/_/g, '/')));
          return {
            id: payload.id || payload._id || payload.sub || null,
            email: payload.email || localStorage.getItem('email') || '',
          };
        } catch (e) {
          return { email: localStorage.getItem('email') || '' };
        }
      };

      const currentUser = getUserFromToken();

      // If backend already returns only vendor's quotes then this filter is harmless.
      const data = Array.isArray(response.data) ? response.data : (response.data.data || response.data.quotes || []);
      const filtered = data.filter(q => {
        if (!q) return false;
        // Compare vendorId or vendorEmail fallbacks
        if (currentUser.id && q.vendorId) return String(q.vendorId) === String(currentUser.id);
        return String(q.vendorEmail || '').toLowerCase() === String(currentUser.email || '').toLowerCase();
      });

      setQuotes(filtered);
    } catch (err) {
      console.error('Error fetching quotes:', err);
      showMessage('Error loading quotes', 'error');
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
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const formatDateInput = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toISOString().split('T')[0];
  };

  const getStatusBadge = (status) => {
    const statusConfig = {
      pending: {
        bg: 'bg-amber-100',
        text: 'text-amber-700',
        icon: <Clock size={16} />,
        label: 'Pending'
      },
      accepted: {
        bg: 'bg-green-100',
        text: 'text-green-700',
        icon: <CheckCircle size={16} />,
        label: 'Accepted'
      },
      rejected: {
        bg: 'bg-red-100',
        text: 'text-red-700',
        icon: <XCircle size={16} />,
        label: 'Rejected'
      }
    };

    const config = statusConfig[status] || statusConfig.pending;

    return (
      <span className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg font-semibold ${config.bg} ${config.text}`}>
        {config.icon}
        {config.label}
      </span>
    );
  };

  const calculateQuoteTotal = (items) => {
    if (!items || items.length === 0) return 0;
    return items.reduce((sum, item) => {
      const price = parseFloat(item.vendorPrice) || 0;
      const qty = parseFloat(item.quantity) || 0;
      return sum + (price * qty);
    }, 0);
  };

  const getProjectName = (quote) => {
    return quote.projectId?.projectName || 'Unknown Project';
  };

  // ✅ START EDITING
  const handleStartEdit = () => {
    setEditedQuote({
      ...selectedQuote,
      items: selectedQuote.items.map(item => ({...item})) // Deep copy items
    });
    setIsEditing(true);
  };

  // ✅ CANCEL EDITING
  const handleCancelEdit = () => {
    setIsEditing(false);
    setEditedQuote(null);
  };

  // ✅ UPDATE ITEM IN EDIT MODE
  const handleItemChange = (index, field, value) => {
    const updatedItems = [...editedQuote.items];
    updatedItems[index][field] = value;
    
    // Recalculate vendorMontant if price or quantity changes
    if (field === 'vendorPrice' || field === 'quantity') {
      const price = parseFloat(updatedItems[index].vendorPrice) || 0;
      const qty = parseFloat(updatedItems[index].quantity) || 0;
      updatedItems[index].vendorMontant = price * qty;
    }
    
    setEditedQuote({
      ...editedQuote,
      items: updatedItems
    });
  };

  // ✅ UPDATE VENDOR INFO
  const handleVendorInfoChange = (field, value) => {
    setEditedQuote({
      ...editedQuote,
      [field]: value
    });
  };

  // ✅ SAVE ALL CHANGES
  const handleSaveChanges = async () => {
    // Validate vendor info
    if (!editedQuote.vendorName?.trim()) {
      showMessage('Company name is required', 'error');
      return;
    }

    if (!editedQuote.vendorEmail?.trim()) {
      showMessage('Email is required', 'error');
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(editedQuote.vendorEmail)) {
      showMessage('Please enter a valid email', 'error');
      return;
    }

    // Validate items
    for (let i = 0; i < editedQuote.items.length; i++) {
      const item = editedQuote.items[i];
      if (!item.vendorPrice || parseFloat(item.vendorPrice) <= 0) {
        showMessage(`Item ${i + 1}: Price is required and must be greater than 0`, 'error');
        return;
      }
      if (!item.vendorDescription?.trim()) {
        showMessage(`Item ${i + 1}: Description is required`, 'error');
        return;
      }
    }

    // Validate commitments
    if (!editedQuote.projectDeadline) {
      showMessage('Project completion date is required', 'error');
      return;
    }

    if (!editedQuote.warrantyDuration || parseInt(editedQuote.warrantyDuration) <= 0) {
      showMessage('Warranty duration must be greater than 0', 'error');
      return;
    }

    setLoading(true);
    try {
      // Prepare data for backend
      // Ensure vendor identity is included but not editable by vendor
      const vendorNameToSend = selectedQuote.vendorName || localStorage.getItem('name') || '';
      const vendorEmailToSend = selectedQuote.vendorEmail || localStorage.getItem('email') || '';
      const vendorPhoneToSend = selectedQuote.vendorPhone || localStorage.getItem('phoneNumber') || '';

      const updateData = {
        vendorName: vendorNameToSend,
        vendorEmail: vendorEmailToSend,
        vendorPhone: vendorPhoneToSend,
        projectDeadline: editedQuote.projectDeadline,
        warrantyDuration: parseInt(editedQuote.warrantyDuration),
        tvaPercent: parseFloat(editedQuote.tvaPercent) || 0,
        items: editedQuote.items.map(item => ({
          numLot: item.numLot,
          designation: item.designation,
          quantity: item.quantity,
          vendorPrice: parseFloat(item.vendorPrice),
          vendorDescription: item.vendorDescription.trim(),
          vendorMontant: parseFloat(item.vendorPrice) * item.quantity
        })),
        notes: editedQuote.notes?.trim() || ''
      };

      // Update quote
      const response = await api.put(`/vendor/quotes/${selectedQuote._id}`, updateData);

      // Update local state
      setSelectedQuote(response.data.quote);
      
      // Update in quotes list
      setQuotes(quotes.map(q => 
        q._id === selectedQuote._id ? response.data.quote : q
      ));

      setIsEditing(false);
      setEditedQuote(null);
      showMessage('Quote updated successfully!', 'success');
    } catch (err) {
      console.error('Error updating quote:', err);
      showMessage(err.response?.data?.error || 'Failed to update quote', 'error');
    } finally {
      setLoading(false);
    }
  };

  if (loading && quotes.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50 p-6">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-center py-16">
            <div className="text-center">
              <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-blue-600 mx-auto mb-4"></div>
              <p className="text-gray-600 text-lg">Loading your quotes...</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ✅ QUOTE DETAILS VIEW WITH EDITABLE TABLE
  if (selectedQuote) {
    const displayQuote = isEditing ? editedQuote : selectedQuote;
    const canEdit = selectedQuote.status === 'pending';
    const totalAmount = calculateQuoteTotal(displayQuote.items);
    const tvaPercentDisplay = displayQuote.tvaPercent ? parseFloat(displayQuote.tvaPercent) : 0;
    const tvaAmountDisplay = (displayQuote.tvaAmount !== undefined && displayQuote.tvaAmount !== null)
      ? parseFloat(displayQuote.tvaAmount)
      : (totalAmount * (tvaPercentDisplay / 100));
    const totalWithTaxDisplay = (displayQuote.totalWithTax !== undefined && displayQuote.totalWithTax !== null)
      ? parseFloat(displayQuote.totalWithTax)
      : (totalAmount + tvaAmountDisplay);

    return (
      <div className="min-h-screen bg-gray-50 p-6">
        <div className="max-w-7xl mx-auto">
          {/* Back Button */}
          <button
            onClick={() => {
              setSelectedQuote(null);
              setIsEditing(false);
              setEditedQuote(null);
            }}
            className="mb-6 flex items-center text-blue-600 hover:text-blue-700 font-semibold transition-colors group"
          >
            <ArrowLeft size={20} className="mr-2 group-hover:-translate-x-1 transition-transform" />
            Back to My Quotes
          </button>

          {/* Message Alert */}
          {message && (
            <div className={`mb-6 p-4 rounded-xl flex items-center gap-3 shadow-sm ${
              messageType === 'success' ? 'bg-green-50 text-green-800 border-2 border-green-200' :
              messageType === 'error' ? 'bg-red-50 text-red-800 border-2 border-red-200' :
              'bg-blue-50 text-blue-800 border-2 border-blue-200'
            }`}>
              {messageType === 'success' ? <CheckCircle size={24} /> : 
               messageType === 'error' ? <AlertCircle size={24} /> : 
               <Info size={24} />}
              <span className="font-semibold">{message}</span>
            </div>
          )}

          {/* Header Section */}
          <div className="bg-white rounded-xl shadow-lg border border-gray-200 p-8 mb-6">
            <div className="flex items-start justify-between mb-6">
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-3">
                  <h1 className="text-4xl font-bold text-gray-900">{getProjectName(selectedQuote)}</h1>
                  {getStatusBadge(selectedQuote.status)}
                </div>
                <p className="text-gray-600 text-lg mb-2">Lot: {selectedQuote.lotName}</p>
                <p className="text-gray-500 text-sm">Quote ID: {selectedQuote._id}</p>
                <p className="text-gray-500 text-sm">Submitted: {formatDate(selectedQuote.submittedAt)}</p>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-3">
                {!isEditing && canEdit && (
                  <button
                    onClick={handleStartEdit}
                    className="flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-xl font-semibold hover:bg-blue-700 transition-all shadow-md hover:shadow-lg"
                  >
                    <Edit2 size={20} />
                    Edit Quote
                  </button>
                )}

                {isEditing && (
                  <>
                    <button
                      onClick={handleSaveChanges}
                      disabled={loading}
                      className="flex items-center gap-2 px-6 py-3 bg-green-600 text-white rounded-xl font-semibold hover:bg-green-700 transition-all shadow-md hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <Save size={20} />
                      {loading ? 'Saving...' : 'Save Changes'}
                    </button>
                    <button
                      onClick={handleCancelEdit}
                      disabled={loading}
                      className="flex items-center gap-2 px-6 py-3 bg-gray-200 text-gray-700 rounded-xl font-semibold hover:bg-gray-300 transition-all shadow-md disabled:opacity-50"
                    >
                      <X size={20} />
                      Cancel
                    </button>
                  </>
                )}
              </div>
            </div>

            {/* Warning for editing */}
            {isEditing && (
              <div className="bg-amber-50 border-2 border-amber-200 rounded-lg p-4 flex items-start gap-3">
                <AlertCircle className="text-amber-600 flex-shrink-0 mt-0.5" size={20} />
                <div>
                  <p className="font-semibold text-amber-900 mb-1">Editing Mode Active</p>
                  <p className="text-amber-800 text-sm">Make your changes and click "Save Changes" to update your quote.</p>
                </div>
              </div>
            )}
          </div>

          {/* ✅ UNIFIED EDITABLE TABLE */}
          <div className="bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden mb-6">
            <div className="bg-gradient-to-r from-blue-600 to-blue-700 p-6">
              <h2 className="text-2xl font-bold text-white">Quote Details</h2>
            </div>

            <div className="p-6">
              {/* Vendor Information Section */}
              <div className="mb-8">
                <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                  <Building className="text-blue-600" size={20} />
                  Vendor Information
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Company Name *
                    </label>
                      <div className="px-4 py-3 bg-gray-50 border-2 border-gray-200 rounded-lg font-semibold text-gray-900">
                        {displayQuote.vendorName}
                      </div>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Email Address *
                    </label>
                    <div className="px-4 py-3 bg-gray-50 border-2 border-gray-200 rounded-lg font-semibold text-gray-900 break-all">
                      {displayQuote.vendorEmail}
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Phone Number
                    </label>
                    <div className="px-4 py-3 bg-gray-50 border-2 border-gray-200 rounded-lg font-semibold text-gray-900">
                      {displayQuote.vendorPhone || currentUserPhone || localStorage.getItem('phoneNumber') || 'N/A'}
                    </div>
                  </div>
                </div>
              </div>

              {/* Project Commitments Section */}
              <div className="mb-8">
                <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                  <Shield className="text-green-600" size={20} />
                  Project Commitments
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Project Completion Date *
                    </label>
                    {isEditing ? (
                      <input
                        type="date"
                        value={formatDateInput(displayQuote.projectDeadline)}
                        onChange={(e) => handleVendorInfoChange('projectDeadline', e.target.value)}
                        min={new Date().toISOString().split('T')[0]}
                        className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                      />
                    ) : (
                      <div className="px-4 py-3 bg-blue-50 border-2 border-blue-200 rounded-lg font-bold text-blue-700 flex items-center gap-2">
                        <Calendar size={18} />
                        {formatDate(displayQuote.projectDeadline).split(',')[0]}
                      </div>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Warranty Duration (months) *
                    </label>
                    {isEditing ? (
                      <input
                        type="number"
                        value={displayQuote.warrantyDuration}
                        onChange={(e) => handleVendorInfoChange('warrantyDuration', e.target.value)}
                        min="1"
                        className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                        placeholder="e.g., 12, 24, 36"
                      />
                    ) : (
                      <div className="px-4 py-3 bg-green-50 border-2 border-green-200 rounded-lg font-bold text-green-700 flex items-center gap-2">
                        <Shield size={18} />
                        {displayQuote.warrantyDuration} Months
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Items Table */}
              <div>
                <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                  <Package className="text-purple-600" size={20} />
                  Quoted Items
                </h3>
                <div className="overflow-x-auto rounded-lg border-2 border-gray-200">
                  <table className="w-full">
                    <thead>
                      <tr className="bg-gradient-to-r from-gray-50 to-gray-100 border-b-2 border-gray-300">
                        <th className="px-4 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">
                          #
                        </th>
                        <th className="px-4 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">
                          Designation
                        </th>
                        <th className="px-4 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">
                          Description
                        </th>
                        <th className="px-4 py-4 text-center text-xs font-bold text-gray-700 uppercase tracking-wider">
                          Qty
                        </th>
                        <th className="px-4 py-4 text-right text-xs font-bold text-gray-700 uppercase tracking-wider">
                          Unit Price (DZD)
                        </th>
                        <th className="px-4 py-4 text-right text-xs font-bold text-gray-700 uppercase tracking-wider">
                          Total (DZD)
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                      {displayQuote.items && displayQuote.items.map((item, index) => (
                        <tr key={index} className={`transition-colors ${isEditing ? 'hover:bg-blue-50' : 'hover:bg-gray-50'}`}>
                          {/* Item Number */}
                          <td className="px-4 py-4">
                            <span className="inline-flex items-center justify-center w-10 h-10 bg-gradient-to-br from-blue-500 to-blue-600 text-white rounded-lg font-bold text-sm shadow-md">
                              {item.numLot}
                            </span>
                          </td>

                          {/* Designation (Read-only) */}
                          <td className="px-4 py-4">
                            <p className="font-bold text-gray-900">{item.designation}</p>
                          </td>

                          {/* Description (Editable) */}
                          <td className="px-4 py-4">
                            {isEditing ? (
                              <textarea
                                value={item.vendorDescription}
                                onChange={(e) => handleItemChange(index, 'vendorDescription', e.target.value)}
                                className="w-full px-3 py-2 border-2 border-blue-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all text-sm min-h-[80px]"
                                placeholder="Enter detailed description..."
                              />
                            ) : (
                              <p className="text-gray-700 text-sm leading-relaxed">{item.vendorDescription}</p>
                            )}
                          </td>

                          {/* Quantity (Read-only) */}
                          <td className="px-4 py-4 text-center">
                            <span className="inline-flex items-center px-4 py-2 bg-gray-100 text-gray-900 rounded-lg font-bold">
                              {item.quantity}
                            </span>
                          </td>

                          {/* Unit Price (Editable) */}
                          <td className="px-4 py-4 text-right">
                            {isEditing ? (
                              <input
                                type="number"
                                value={item.vendorPrice}
                                onChange={(e) => handleItemChange(index, 'vendorPrice', e.target.value)}
                                step="0.01"
                                min="0"
                                className="w-full px-3 py-2 border-2 border-blue-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all text-right font-bold"
                                placeholder="0.00"
                              />
                            ) : (
                              <p className="font-bold text-gray-900">{parseFloat(item.vendorPrice).toFixed(2)}</p>
                            )}
                          </td>

                          {/* Total (Auto-calculated) */}
                          <td className="px-4 py-4 text-right">
                            <p className="font-bold text-lg text-blue-600">
                              {((parseFloat(item.vendorPrice) || 0) * (parseFloat(item.quantity) || 0)).toFixed(2)}
                            </p>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Grand Total with Arabic Words */}
                <div className="mt-6 space-y-3">
                  {/* Total in Numbers */}
                  <div className="flex justify-end">
                    <div className="bg-gradient-to-r from-blue-600 to-blue-700 text-white px-10 py-5 rounded-xl shadow-xl">
                      <div className="flex items-center gap-6">
                            <div>
                              <div className="text-sm text-gray-200">Subtotal</div>
                              <div className="text-lg font-semibold">{totalAmount.toFixed(2)} DZD</div>
                            </div>
                            <div>
                              <div className="text-sm text-gray-200">TVA ({tvaPercentDisplay}%)</div>
                              <div className="text-lg font-semibold">{tvaAmountDisplay.toFixed(2)} DZD</div>
                            </div>
                            <div>
                              <div className="text-sm text-gray-200">GRAND TOTAL</div>
                              <div className="text-3xl font-bold">{totalWithTaxDisplay.toFixed(2)} DZD</div>
                            </div>
                          </div>
                    </div>
                  </div>

                  {/* Total in Arabic Words */}
                  {totalAmount > 0 && (
                    <div className="bg-gradient-to-r from-green-50 to-emerald-50 rounded-xl p-6 border-2 border-green-200 shadow-lg">
                      <div className="flex items-start gap-3">
                        <div className="flex-shrink-0 mt-1">
                          <svg className="w-6 h-6 text-green-600" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                          </svg>
                        </div>
                        <div className="flex-1">
                          <p className="text-sm font-bold text-gray-900 mb-2">المبلغ الإجمالي بالحروف:</p>
                          <p className="text-lg font-bold text-green-800 leading-relaxed" style={{ direction: 'rtl', textAlign: 'right' }}>
                            {numberToArabicWords(totalAmount)}
                          </p>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
                {/* TVA Percent */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">TVA (%)</label>
                  {isEditing ? (
                    <input
                      type="number"
                      value={displayQuote.tvaPercent || 0}
                      onChange={(e) => handleVendorInfoChange('tvaPercent', e.target.value)}
                      min="0"
                      step="0.01"
                      className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                    />
                  ) : (
                    <div className="px-4 py-3 bg-gray-50 border-2 border-gray-200 rounded-lg font-semibold text-gray-900">
                      {displayQuote.tvaPercent ? `${displayQuote.tvaPercent}%` : '0%'}
                    </div>
                  )}
                </div>
              </div>

              {/* Additional Notes */}
              <div className="mt-8">
                <label className="block text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                  <Info className="text-gray-600" size={20} />
                  Additional Notes
                </label>
                {isEditing ? (
                  <textarea
                    value={displayQuote.notes || ''}
                    onChange={(e) => handleVendorInfoChange('notes', e.target.value)}
                    className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all min-h-[100px]"
                    placeholder="Add any additional notes or comments..."
                  />
                ) : (
                  <div className="px-4 py-3 bg-gray-50 border-2 border-gray-200 rounded-lg min-h-[100px]">
                    {displayQuote.notes ? (
                      <p className="text-gray-700 leading-relaxed">{displayQuote.notes}</p>
                    ) : (
                      <p className="text-gray-400 italic">No additional notes</p>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Action Buttons Bottom (Mobile-friendly) */}
          {isEditing && (
            <div className="bg-white rounded-xl shadow-lg border border-gray-200 p-6 sticky bottom-6">
              <div className="flex gap-4">
                <button
                  onClick={handleSaveChanges}
                  disabled={loading}
                  className="flex-1 flex items-center justify-center gap-2 px-6 py-4 bg-green-600 text-white rounded-xl font-bold text-lg hover:bg-green-700 transition-all shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <Save size={24} />
                  {loading ? 'Saving Changes...' : 'Save All Changes'}
                </button>
                <button
                  onClick={handleCancelEdit}
                  disabled={loading}
                  className="px-6 py-4 bg-gray-200 text-gray-700 rounded-xl font-bold text-lg hover:bg-gray-300 transition-all shadow-lg disabled:opacity-50"
                >
                  <X size={24} />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  // ✅ QUOTES LIST VIEW
  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Page Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-3">My Quotes</h1>
          <p className="text-gray-600 text-lg">View and manage all your submitted quotes</p>
        </div>

        {quotes.length === 0 ? (
          <div className="text-center py-24 bg-white rounded-xl border-2 border-dashed border-gray-300 shadow-lg">
            <FileText size={80} className="mx-auto text-gray-300 mb-6" />
            <h3 className="text-2xl font-bold text-gray-600 mb-3">No Quotes Yet</h3>
            <p className="text-gray-500 text-lg">You haven't submitted any quotes yet. Start by browsing available projects!</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {quotes.map((quote) => (
              <div
                key={quote._id}
                className="bg-white rounded-xl shadow-lg border-2 border-gray-200 p-6 hover:shadow-2xl transition-all duration-300 cursor-pointer hover:border-blue-400 hover:-translate-y-2 group"
                onClick={() => setSelectedQuote(quote)}
              >
                {/* Card Header */}
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <h3 className="font-bold text-gray-900 text-xl mb-2 line-clamp-2 group-hover:text-blue-600 transition-colors">
                      {getProjectName(quote)}
                    </h3>
                    <p className="text-sm text-gray-600 line-clamp-1 mb-3">{quote.lotName}</p>
                  </div>
                  {getStatusBadge(quote.status)}
                </div>

                {/* Card Stats */}
                <div className="space-y-3 mb-5 pb-5 border-b-2 border-gray-100">
                  <div className="flex items-center text-sm text-gray-600">
                    <Calendar size={18} className="mr-3 text-blue-500" />
                    <span className="font-medium">{formatDate(quote.submittedAt)}</span>
                  </div>
                  <div className="flex items-center text-sm text-gray-600">
                    <Package size={18} className="mr-3 text-purple-500" />
                    <span className="font-medium">{quote.items?.length || 0} Items</span>
                  </div>
                  {(() => {
                    const base = calculateQuoteTotal(quote.items);
                    const pct = quote.tvaPercent ? parseFloat(quote.tvaPercent) : 0;
                    const tva = (quote.tvaAmount !== undefined && quote.tvaAmount !== null) ? parseFloat(quote.tvaAmount) : (base * (pct / 100));
                    const total = (quote.totalWithTax !== undefined && quote.totalWithTax !== null) ? parseFloat(quote.totalWithTax) : (base + tva);

                    return (
                      <div className="space-y-1">
                        <div className="flex items-center">
                          <DollarSign size={18} className="mr-3 text-green-500" />
                          <span className="font-bold text-lg text-green-600">{total.toFixed(2)} DZD</span>
                        </div>
                        <div className="text-xs text-gray-500">{base.toFixed(2)} DZD • TVA {pct}% ({tva.toFixed(2)} DZD)</div>
                      </div>
                    );
                  })()}
                </div>

                {/* View Button */}
                <button className="w-full flex items-center justify-center gap-3 px-4 py-3 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-xl font-bold hover:from-blue-700 hover:to-blue-800 transition-all shadow-md group-hover:shadow-lg">
                  <Eye size={20} />
                  View Details
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default MyQuotes;