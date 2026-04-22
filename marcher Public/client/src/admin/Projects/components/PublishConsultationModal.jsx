// frontend/src/components/PublishConsultationModal.jsx
import React, { useState, useEffect } from 'react';
import { 
  Calendar, Clock, Eye, X, CheckCircle, Users, AlertCircle, Send, 
  ChevronLeft, Search, Edit2, Save, Printer, FileText, 
  Building2, Mail, Phone, UserPlus, UserMinus, 
  ChevronRight, Info, Shield, Zap, Lock, Package, 
  Briefcase, Award, AlertTriangle, Download, ExternalLink
} from 'lucide-react';
import api from '../../../api/axios';

const PublishConsultationModal = ({ isOpen, onClose, onSubmit, project, isEditMode = false, onUpdate }) => {
  const [step, setStep] = useState(1);
  const [vendors, setVendors] = useState([]);
  const [filteredVendors, setFilteredVendors] = useState([]);
  const [selectedVendors, setSelectedVendors] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [justification, setJustification] = useState('');
  const [justificationError, setJustificationError] = useState('');
  const [loading, setLoading] = useState(false);
  const [vendorsLoading, setVendorsLoading] = useState(true);
  const [vendorsError, setVendorsError] = useState('');
  const [isEditingDates, setIsEditingDates] = useState(false);
  
  const [formData, setFormData] = useState({
    publicationDate: '',
    submissionDeadline: '',
    offersOpeningTime: ''
  });
  const [openingTimeValue, setOpeningTimeValue] = useState('09:00');

  const getDefaultDates = () => {
    const today = new Date();
    const todayStr = today.toISOString().split('T')[0];
    const deadlineDate = new Date();
    deadlineDate.setDate(today.getDate() + 10);
    const deadlineStr = deadlineDate.toISOString().split('T')[0];
    const openingDateTime = `${deadlineStr}T09:00:00`;
    return { todayStr, deadlineStr, openingDateTime };
  };

  useEffect(() => {
    if (isOpen && step === 1 && !isEditMode) {
      fetchVendorsFromDB();
    }
  }, [isOpen, step, isEditMode]);

  useEffect(() => {
    if (isOpen) {
      if (isEditMode && project) {
        const pubDate = project.publicationDate ? new Date(project.publicationDate).toISOString().split('T')[0] : '';
        const deadline = project.submissionDeadline ? new Date(project.submissionDeadline).toISOString().split('T')[0] : '';
        const openingTime = project.offersOpeningTime ? new Date(project.offersOpeningTime) : null;
        
        setFormData({
          publicationDate: pubDate,
          submissionDeadline: deadline,
          offersOpeningTime: project.offersOpeningTime || ''
        });
        
        if (openingTime) {
          const hours = openingTime.getHours().toString().padStart(2, '0');
          const minutes = openingTime.getMinutes().toString().padStart(2, '0');
          setOpeningTimeValue(`${hours}:${minutes}`);
        }
        
        if (project.vendorSelection?.selectedVendors) {
          const savedVendors = project.vendorSelection.selectedVendors.map(v => ({
            _id: v.vendorId,
            name: v.vendorName,
            email: v.vendorEmail,
            phone: v.vendorPhone || ''
          }));
          setSelectedVendors(savedVendors);
          setVendors(savedVendors);
          setFilteredVendors(savedVendors);
          setJustification(project.vendorSelection.justification || '');
        }
      } else {
        const { todayStr, deadlineStr, openingDateTime } = getDefaultDates();
        setFormData({
          publicationDate: todayStr,
          submissionDeadline: deadlineStr,
          offersOpeningTime: openingDateTime,
        });
        setOpeningTimeValue('09:00');
      }
    }
  }, [isOpen, project, isEditMode]);

  useEffect(() => {
    if (searchTerm.trim() === '') {
      setFilteredVendors(vendors);
    } else {
      const filtered = vendors.filter(vendor => 
        vendor.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        vendor.email.toLowerCase().includes(searchTerm.toLowerCase())
      );
      setFilteredVendors(filtered);
    }
  }, [searchTerm, vendors]);

  const fetchVendorsFromDB = async () => {
    try {
      setVendorsLoading(true);
      setVendorsError('');
      const res = await api.get('/vendor/vendors');
      let vendorList = [];
      if (res.data && res.data.status === 'success') {
        vendorList = res.data.data?.vendors || [];
      }
      if (vendorList.length === 0) {
        setVendorsError('No vendors found in quotes collection.');
        setVendors([]);
        setFilteredVendors([]);
      } else {
        const formattedVendors = vendorList.map(v => ({
          _id: v._id || v.email,
          name: v.name,
          email: v.email,
          phone: v.phone || ''
        }));
        setVendors(formattedVendors);
        setFilteredVendors(formattedVendors);
        setVendorsError('');
      }
    } catch (error) {
      console.error('Error fetching vendors:', error);
      setVendorsError(`Failed to load vendors: ${error.message}`);
      setVendors([]);
      setFilteredVendors([]);
    } finally {
      setVendorsLoading(false);
    }
  };

  const handleVendorToggle = (vendor) => {
    setSelectedVendors(prev => {
      const exists = prev.find(v => v._id === vendor._id);
      if (exists) {
        return prev.filter(v => v._id !== vendor._id);
      } else {
        return [...prev, vendor];
      }
    });
  };

  const handleSelectAll = () => {
    if (selectedVendors.length === filteredVendors.length) {
      setSelectedVendors([]);
    } else {
      setSelectedVendors([...filteredVendors]);
    }
  };

  const validateAndNext = () => {
    const vendorCount = selectedVendors.length;
    if (vendorCount < 3) {
      setJustificationError(`Minimum 3 vendors required. You selected only ${vendorCount} vendor${vendorCount === 1 ? '' : 's'}.`);
      return;
    }
    if (vendorCount <= 6 && !justification.trim()) {
      setJustificationError(`Justification is required when selecting ${vendorCount} vendors (3-6 vendors).`);
      return;
    }
    setJustificationError('');
    setStep(2);
  };

  const handleDeadlineChange = (value) => {
    const newDeadline = value;
    const newOpeningDateTime = `${newDeadline}T${openingTimeValue}:00`;
    setFormData({
      ...formData,
      submissionDeadline: newDeadline,
      offersOpeningTime: newOpeningDateTime
    });
  };

  const handleOpeningTimeChange = (value) => {
    setOpeningTimeValue(value);
    if (formData.submissionDeadline) {
      const newDateTime = `${formData.submissionDeadline}T${value}:00`;
      setFormData({ ...formData, offersOpeningTime: newDateTime });
    }
  };

  const handleUpdateDates = async () => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const todayStr = today.toISOString().split('T')[0];
    const deadlineStr = formData.submissionDeadline;
    const openingTimeStr = formData.offersOpeningTime;
    const deadline = new Date(deadlineStr);
    const openingTime = new Date(openingTimeStr);
    
    if (deadline <= new Date(todayStr)) {
      alert('Submission deadline must be after today');
      return;
    }
    if (openingTime <= deadline) {
      alert('Offers opening time must be after submission deadline');
      return;
    }
    
    setLoading(true);
    try {
      await onUpdate({
        submissionDeadline: deadlineStr,
        offersOpeningTime: openingTimeStr
      });
      setIsEditingDates(false);
      alert('Publication dates updated successfully!');
    } catch (error) {
      alert(error.response?.data?.message || 'Failed to update dates');
    } finally {
      setLoading(false);
    }
  };

 const handleSubmit = async (e) => {
  e.preventDefault();
  
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const todayStr = today.toISOString().split('T')[0];
  const pubDateStr = formData.publicationDate;
  const deadlineStr = formData.submissionDeadline;
  const openingTimeStr = formData.offersOpeningTime;
  
  const pubDate = new Date(pubDateStr);
  const deadline = new Date(deadlineStr);
  const openingTime = new Date(openingTimeStr);
  
  if (pubDateStr < todayStr) {
    alert('Publication date must be today or in the future');
    return;
  }
  if (deadline <= pubDate) {
    alert('Submission deadline must be after publication date');
    return;
  }
  if (openingTime <= deadline) {
    alert('Offers opening time must be after submission deadline');
    return;
  }
  
  setLoading(true);
  try {
    // First save vendor selection
    console.log('Saving vendor selection...');
    const vendorRes = await api.post(`/projects/${project._id}/select-vendors`, {
      vendorCount: selectedVendors.length,
      justification: justification || '',
      selectedVendors: selectedVendors.map(v => ({
        vendorId: v._id,
        vendorName: v.name,
        vendorEmail: v.email,
        vendorPhone: v.phone || ''
      }))
    });
    
    console.log('Vendor selection response:', vendorRes.data);
    
    if (vendorRes.data.status === 'success') {
      // Then publish with dates
      console.log('Publishing with dates:', formData);
      await onSubmit(formData);
      onClose();
    } else {
      alert(vendorRes.data.message || 'Failed to save vendor selection');
    }
  } catch (error) {
    console.error('Submit error:', error);
    console.error('Error response:', error.response?.data);
    alert(error.response?.data?.message || 'Failed to publish consultation');
  } finally {
    setLoading(false);
  }
};

  // View Mode Component
  if (isEditMode && !isEditingDates) {
    const publishedDate = project.publicationDate ? new Date(project.publicationDate) : null;
    const deadlineDate = project.submissionDeadline ? new Date(project.submissionDeadline) : null;
    const openingDate = project.offersOpeningTime ? new Date(project.offersOpeningTime) : null;
    
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
        <div className="bg-white rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-hidden shadow-2xl">
          {/* Header */}
          <div className="px-6 py-5 border-b border-gray-100 bg-gradient-to-r from-gray-50 to-white">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2.5 bg-emerald-100 rounded-xl">
                  <FileText className="w-5 h-5 text-emerald-600" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-gray-900">Publication Details</h3>
                  <p className="text-sm text-gray-500">Consultation information & vendor timeline</p>
                </div>
              </div>
              <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-xl transition-all duration-200">
                <X className="w-5 h-5 text-gray-500" />
              </button>
            </div>
          </div>

          <div className="p-6 overflow-y-auto max-h-[calc(90vh-80px)]">
            {/* Status Badge */}
            <div className="mb-8 flex justify-center">
              <div className="inline-flex items-center gap-2 px-4 py-2 bg-emerald-50 text-emerald-700 rounded-full border border-emerald-200">
                <CheckCircle size={14} />
                <span className="text-xs font-semibold tracking-wide">PUBLISHED CONSULTATION</span>
              </div>
            </div>

            {/* Timeline Section */}
            <div className="mb-8">
              <div className="flex justify-between items-center mb-4">
                <div className="flex items-center gap-2">
                  <div className="p-1.5 bg-[#EAF7E9] rounded-lg">
                    <Calendar size={16} className="text-[#455A44]" />
                  </div>
                  <h4 className="font-semibold text-gray-900">Consultation Timeline</h4>
                </div>
                <button
                  onClick={() => setIsEditingDates(true)}
                  className="flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100 transition-all duration-200"
                >
                  <Edit2 size={14} />
                  Edit Dates
                </button>
              </div>
              
              <div className="grid grid-cols-3 gap-4">
                <div className="bg-gray-50 rounded-xl p-4 text-center border border-gray-100">
                  <div className="flex justify-center mb-2">
                    <div className="p-2 bg-blue-100 rounded-lg">
                      <Calendar size={16} className="text-blue-600" />
                    </div>
                  </div>
                  <p className="text-[11px] font-semibold text-gray-500 uppercase tracking-wide mb-1">Publication Date</p>
                  <p className="text-sm font-bold text-gray-800">
                    {publishedDate ? publishedDate.toLocaleDateString('fr-DZ') : 'Not set'}
                  </p>
                </div>
                <div className="bg-amber-50 rounded-xl p-4 text-center border border-amber-100">
                  <div className="flex justify-center mb-2">
                    <div className="p-2 bg-amber-100 rounded-lg">
                      <Clock size={16} className="text-amber-600" />
                    </div>
                  </div>
                  <p className="text-[11px] font-semibold text-gray-500 uppercase tracking-wide mb-1">Submission Deadline</p>
                  <p className="text-sm font-bold text-amber-700">
                    {deadlineDate ? deadlineDate.toLocaleDateString('fr-DZ') : 'Not set'}
                  </p>
                </div>
                <div className="bg-purple-50 rounded-xl p-4 text-center border border-purple-100">
                  <div className="flex justify-center mb-2">
                    <div className="p-2 bg-purple-100 rounded-lg">
                      <Eye size={16} className="text-purple-600" />
                    </div>
                  </div>
                  <p className="text-[11px] font-semibold text-gray-500 uppercase tracking-wide mb-1">Offers Opening</p>
                  <p className="text-sm font-bold text-purple-700">
                    {openingDate ? openingDate.toLocaleString('fr-DZ') : 'Not set'}
                  </p>
                </div>
              </div>
            </div>

            {/* Vendors Section */}
            <div>
              <div className="flex items-center gap-2 mb-4">
                <div className="p-1.5 bg-[#EAF7E9] rounded-lg">
                  <Users size={16} className="text-[#455A44]" />
                </div>
                <h4 className="font-semibold text-gray-900">
                  Invited Vendors ({project.vendorSelection?.vendorCount || 0})
                </h4>
              </div>
              
              {project.vendorSelection?.justification && (
                <div className="mb-4 p-4 bg-amber-50 rounded-xl border border-amber-200">
                  <div className="flex items-start gap-2">
                    <Info size={14} className="text-amber-600 mt-0.5" />
                    <div>
                      <p className="text-xs font-semibold text-amber-700 mb-1">Selection Justification</p>
                      <p className="text-sm text-amber-800">{project.vendorSelection.justification}</p>
                    </div>
                  </div>
                </div>
              )}
              
              <div className="space-y-2 max-h-64 overflow-y-auto">
                {project.vendorSelection?.selectedVendors?.map((vendor, idx) => (
                  <div key={idx} className="flex items-center gap-3 p-3 bg-[#EAF7E9] rounded-xl hover:shadow-md transition-shadow">
                    <div className="w-10 h-10 rounded-xl bg-[#455A44]/10 flex items-center justify-center">
                      <Building2 size={18} className="text-[#455A44]" />
                    </div>
                    <div className="flex-1">
                      <p className="font-medium text-gray-900">{vendor.vendorName}</p>
                      <div className="flex items-center gap-3 mt-1">
                        <span className="flex items-center gap-1 text-xs text-gray-500">
                          <Mail size={10} />
                          {vendor.vendorEmail}
                        </span>
                        {vendor.vendorPhone && (
                          <span className="flex items-center gap-1 text-xs text-gray-500">
                            <Phone size={10} />
                            {vendor.vendorPhone}
                          </span>
                        )}
                      </div>
                    </div>
                    <CheckCircle size={16} className="text-[#455A44]" />
                  </div>
                ))}
              </div>
            </div>

            {/* Actions */}
            <div className="flex justify-end gap-3 mt-8 pt-6 border-t border-gray-100">
              <button
                onClick={() => window.print()}
                className="px-4 py-2 border border-gray-200 rounded-xl font-medium text-gray-700 hover:bg-gray-50 transition-all duration-200 flex items-center gap-2"
              >
                <Printer size={16} />
                Print
              </button>
              <button onClick={onClose} className="px-5 py-2 bg-[#455A44] text-white rounded-xl font-medium hover:bg-[#3a4d39] transition-all duration-200">
                Close
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Edit Dates Mode
  if (isEditMode && isEditingDates) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
        <div className="bg-white rounded-2xl w-full max-w-md overflow-hidden shadow-2xl">
          <div className="px-6 py-5 border-b border-gray-100 bg-gradient-to-r from-gray-50 to-white">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2.5 bg-blue-100 rounded-xl">
                  <Edit2 className="w-5 h-5 text-blue-600" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-gray-900">Edit Timeline</h3>
                  <p className="text-sm text-gray-500">Modify publication dates</p>
                </div>
              </div>
              <button onClick={() => setIsEditingDates(false)} className="p-2 hover:bg-gray-100 rounded-xl transition-all">
                <X className="w-5 h-5 text-gray-500" />
              </button>
            </div>
          </div>

          <div className="p-6">
            <div className="space-y-5">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  <Clock className="w-4 h-4 inline mr-2 text-amber-600" />
                  Submission Deadline
                </label>
                <input 
                  type="date"
                  value={formData.submissionDeadline}
                  onChange={e => handleDeadlineChange(e.target.value)}
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#455A44] focus:border-[#455A44] transition-all"
                  min={new Date().toISOString().split('T')[0]}
                  required
                />
                <p className="text-xs text-gray-500 mt-1">Last day for vendors to submit offers (23:59)</p>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  <Eye className="w-4 h-4 inline mr-2 text-purple-600" />
                  Offers Opening Time
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <input 
                    type="date"
                    value={formData.submissionDeadline}
                    disabled
                    className="w-full px-4 py-2.5 border border-gray-200 rounded-xl bg-gray-50 text-gray-500 cursor-not-allowed"
                  />
                  <input 
                    type="time"
                    value={openingTimeValue}
                    onChange={e => handleOpeningTimeChange(e.target.value)}
                    className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#455A44] transition-all"
                    step="60"
                    required
                  />
                </div>
                <p className="text-xs text-blue-600 mt-2">
                  Offers will open on {new Date(formData.submissionDeadline).toLocaleDateString('fr-DZ')} at {openingTimeValue}
                </p>
              </div>
            </div>

            <div className="flex justify-end gap-3 mt-8 pt-6 border-t border-gray-100">
              <button onClick={() => setIsEditingDates(false)} className="px-4 py-2 border border-gray-200 rounded-xl font-medium text-gray-700 hover:bg-gray-50 transition-all">
                Cancel
              </button>
              <button 
                onClick={handleUpdateDates}
                disabled={loading}
                className="px-5 py-2 bg-[#455A44] text-white rounded-xl font-medium hover:bg-[#3a4d39] transition-all duration-200 flex items-center gap-2"
              >
                {loading ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
                Save Changes
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Original Publish Mode
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="bg-white rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-hidden shadow-2xl">
        {/* Header with Step Indicator */}
        <div className="px-6 py-5 border-b border-gray-100 bg-gradient-to-r from-gray-50 to-white">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-[#EAF7E9] rounded-xl">
                {step === 1 ? <Users className="w-5 h-5 text-[#455A44]" /> : <Calendar className="w-5 h-5 text-[#455A44]" />}
              </div>
              <div>
                <h3 className="text-lg font-bold text-gray-900">
                  {step === 1 ? 'Select Vendors' : 'Publication Timeline'}
                </h3>
                <p className="text-sm text-gray-500">
                  Step {step} of 2 • {step === 1 ? `Select vendors to invite (${selectedVendors.length} selected)` : 'Configure consultation dates'}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <div className={`w-2 h-2 rounded-full transition-all duration-300 ${step === 1 ? 'bg-[#455A44] scale-110' : 'bg-gray-300'}`} />
              <div className={`w-2 h-2 rounded-full transition-all duration-300 ${step === 2 ? 'bg-[#455A44] scale-110' : 'bg-gray-300'}`} />
              <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-xl transition-all">
                <X className="w-5 h-5 text-gray-500" />
              </button>
            </div>
          </div>
        </div>

        {/* Step 1: Vendor Selection */}
        {step === 1 && (
          <div className="p-6 overflow-y-auto max-h-[calc(90vh-80px)]">
            {/* Rules Card */}
            <div className="mb-6 p-4 bg-blue-50 rounded-xl border border-blue-100">
              <div className="flex items-start gap-2">
                <Shield size={16} className="text-blue-600 mt-0.5" />
                <div>
                  <p className="text-sm font-semibold text-blue-800 mb-2">Selection Rules</p>
                  <div className="space-y-1 text-xs text-blue-700">
                    <div className="flex items-center gap-2">
                      <div className="w-1.5 h-1.5 rounded-full bg-blue-500" />
                      <span><span className="font-semibold">Less than 3 vendors:</span> Not allowed - Minimum 3 required</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-1.5 h-1.5 rounded-full bg-blue-500" />
                      <span><span className="font-semibold">3 to 6 vendors:</span> Justification required</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-1.5 h-1.5 rounded-full bg-blue-500" />
                      <span><span className="font-semibold">7+ vendors:</span> Automatically accepted</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {vendorsLoading && (
              <div className="mb-6 p-12 text-center">
                <div className="animate-spin rounded-full h-10 w-10 border-2 border-[#455A44] border-t-transparent mx-auto mb-4"></div>
                <p className="text-sm text-gray-500">Loading vendors...</p>
              </div>
            )}

            {!vendorsLoading && vendorsError && (
              <div className="mb-6 p-4 bg-red-50 rounded-xl border border-red-200">
                <div className="flex items-center gap-2 text-red-600 mb-2">
                  <AlertCircle size={18} />
                  <p className="font-medium">Error loading vendors</p>
                </div>
                <p className="text-sm text-red-600">{vendorsError}</p>
                <button onClick={fetchVendorsFromDB} className="mt-3 px-3 py-1.5 bg-red-100 text-red-700 rounded-lg text-sm hover:bg-red-200 transition-all">
                  Retry
                </button>
              </div>
            )}

            {!vendorsLoading && !vendorsError && vendors.length > 0 && (
              <>
                <div className="mb-4 flex gap-3">
                  <div className="flex-1 relative">
                    <Search size={16} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                    <input
                      type="text"
                      placeholder="Search vendors by name or email..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="w-full pl-9 pr-3 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#455A44] focus:border-[#455A44] transition-all"
                    />
                  </div>
                  <button onClick={handleSelectAll} className="px-4 py-2.5 text-sm font-medium border border-gray-200 rounded-xl hover:bg-gray-50 transition-all">
                    {selectedVendors.length === filteredVendors.length ? 'Deselect All' : 'Select All'}
                  </button>
                </div>

                <div className="mb-4 p-3 bg-[#EAF7E9] rounded-xl flex justify-between items-center">
                  <div className="flex items-center gap-2">
                    <CheckCircle size={16} className="text-[#455A44]" />
                    <span className="text-sm font-medium text-[#455A44]">
                      {selectedVendors.length} vendor{selectedVendors.length !== 1 ? 's' : ''} selected
                    </span>
                  </div>
                  <span className="text-xs text-gray-500">
                    Total: {vendors.length}
                  </span>
                </div>

                <div className="mb-6 border border-gray-200 rounded-xl divide-y divide-gray-100 max-h-80 overflow-y-auto">
                  {filteredVendors.map(vendor => (
                    <label key={vendor._id} className={`flex items-center gap-3 p-3 hover:bg-gray-50 cursor-pointer transition-colors ${selectedVendors.some(v => v._id === vendor._id) ? 'bg-[#EAF7E9]' : ''}`}>
                      <input type="checkbox" checked={selectedVendors.some(v => v._id === vendor._id)} onChange={() => handleVendorToggle(vendor)} className="w-4 h-4 text-[#455A44] rounded focus:ring-[#455A44]" />
                      <div className="flex-1">
                        <p className="font-medium text-gray-900">{vendor.name}</p>
                        <p className="text-xs text-gray-500">{vendor.email}</p>
                      </div>
                      {selectedVendors.some(v => v._id === vendor._id) && <CheckCircle size={16} className="text-[#455A44]" />}
                    </label>
                  ))}
                </div>

                {selectedVendors.length >= 3 && selectedVendors.length <= 6 && (
                  <div className="mb-6">
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Justification <span className="text-red-500">*</span>
                    </label>
                    <textarea
                      value={justification}
                      onChange={(e) => setJustification(e.target.value)}
                      placeholder="Explain why you are selecting only these vendors..."
                      rows={3}
                      className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#455A44] focus:border-[#455A44] resize-none transition-all"
                    />
                  </div>
                )}

                {justificationError && (
                  <div className="mb-4 p-3 bg-red-50 rounded-xl border border-red-200">
                    <p className="text-sm text-red-600">{justificationError}</p>
                  </div>
                )}

                {selectedVendors.length > 0 && selectedVendors.length < 3 && (
                  <div className="mb-4 p-3 bg-amber-50 rounded-xl border border-amber-200 flex items-center gap-2">
                    <AlertTriangle size={16} className="text-amber-600" />
                    <p className="text-sm text-amber-600">You need at least 3 vendors. Currently selected: {selectedVendors.length}</p>
                  </div>
                )}
              </>
            )}

            <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
              <button onClick={onClose} className="px-4 py-2.5 border border-gray-200 rounded-xl font-medium text-gray-700 hover:bg-gray-50 transition-all">Cancel</button>
              <button onClick={validateAndNext} disabled={vendorsLoading || vendorsError || vendors.length === 0 || selectedVendors.length < 3 || (selectedVendors.length <= 6 && selectedVendors.length >= 3 && !justification)} className="px-5 py-2.5 bg-[#455A44] text-white rounded-xl font-medium hover:bg-[#3a4d39] disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 transition-all duration-200">
                {loading ? <Loader2 size={16} className="animate-spin" /> : <Send size={16} />}
                Continue
              </button>
            </div>
          </div>
        )}

        {/* Step 2: Date Configuration */}
        {step === 2 && (
          <form onSubmit={handleSubmit} className="p-6 overflow-y-auto max-h-[calc(90vh-80px)]">
            <div className="mb-6 p-4 bg-green-50 rounded-xl border border-green-100">
              <div className="flex items-center gap-2">
                <CheckCircle size={16} className="text-green-600" />
                <p className="text-sm text-green-700">
                  <strong>{selectedVendors.length} vendors selected</strong>
                  {selectedVendors.length <= 6 && justification && <span className="text-gray-500 ml-2">(Justification provided)</span>}
                </p>
              </div>
            </div>

            <div className="space-y-5">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  <Calendar className="w-4 h-4 inline mr-2 text-blue-600" />
                  Publication Date
                </label>
                <input type="date" value={formData.publicationDate} className="w-full px-4 py-2.5 border border-gray-200 rounded-xl bg-gray-100 text-gray-500 cursor-not-allowed" disabled />
                <p className="text-xs text-gray-500 mt-1">Publication starts today - vendors will be notified immediately</p>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  <Clock className="w-4 h-4 inline mr-2 text-amber-600" />
                  Submission Deadline
                </label>
                <input type="date" value={formData.submissionDeadline} onChange={e => handleDeadlineChange(e.target.value)} className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#455A44] focus:border-[#455A44] transition-all" min={formData.publicationDate} required />
                <p className="text-xs text-gray-500 mt-1">Last day for vendors to submit offers (until 23:59)</p>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  <Eye className="w-4 h-4 inline mr-2 text-purple-600" />
                  Offers Opening Time
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <input type="date" value={formData.submissionDeadline} disabled className="w-full px-4 py-2.5 border border-gray-200 rounded-xl bg-gray-100 text-gray-500" />
                  <input type="time" value={openingTimeValue} onChange={e => handleOpeningTimeChange(e.target.value)} className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#455A44] transition-all" step="60" required />
                </div>
                <p className="text-xs text-blue-600 mt-2">
                  Offers will open on {new Date(formData.submissionDeadline).toLocaleDateString('fr-DZ')} at {openingTimeValue}
                </p>
              </div>
            </div>

            <div className="flex justify-between gap-3 mt-8 pt-6 border-t border-gray-100">
              <button type="button" onClick={() => setStep(1)} className="px-4 py-2.5 border border-gray-200 rounded-xl font-medium text-gray-700 hover:bg-gray-50 transition-all flex items-center gap-2">
                <ChevronLeft size={16} /> Back
              </button>
              <div className="flex gap-3">
                <button type="button" onClick={onClose} className="px-4 py-2.5 border border-gray-200 rounded-xl font-medium text-gray-700 hover:bg-gray-50 transition-all">Cancel</button>
                <button type="submit" disabled={loading} className="px-6 py-2.5 bg-[#455A44] text-white rounded-xl font-medium hover:bg-[#3a4d39] disabled:opacity-50 flex items-center gap-2 transition-all duration-200">
                  {loading ? <Loader2 size={16} className="animate-spin" /> : <Send size={16} />}
                  Publish Consultation
                </button>
              </div>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

export default PublishConsultationModal;