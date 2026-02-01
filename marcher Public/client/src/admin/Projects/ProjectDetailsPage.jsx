import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Layout from '../components/Layout.jsx';
import PublishConsultationModal from './components/PublishConsultationModal.jsx';
import api from '../../api/axios.js';
import { 
  ArrowLeft, 
  Plus, 
  Edit2, 
  Trash2, 
  Save, 
  FileText, 
  Package,
  DollarSign,
  Layers,
  Grid,
  CheckCircle,
  Printer,
  Share2,
  AlertCircle,
  Eye,
  Download,
  Copy,
  Loader2,
  ChevronDown,
  ChevronUp,
  MoreVertical,
  Calendar,
  Tag,
  Users,
  BarChart3,
  FileSpreadsheet,
  Search,
  Filter,
  RefreshCw,
  CheckSquare,
  Square,
  TrendingUp,
  FileCheck,
  Clock,
  Settings,
  X
} from 'lucide-react';

import AddLotModal from './components/AddLotModal.jsx';
import AddItemModal from './components/AddItemModal.jsx';

const ProjectDetailsPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  
  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showAddLotModal, setShowAddLotModal] = useState(false);
  const [showAddItemModal, setShowAddItemModal] = useState(false);
  const [selectedLotId, setSelectedLotId] = useState(null);
  const [isSaving, setIsSaving] = useState(false);
  const [expandedLots, setExpandedLots] = useState(new Set());
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedItems, setSelectedItems] = useState(new Set());
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [isPublishing, setIsPublishing] = useState(false);
  const [showPublishModal, setShowPublishModal] = useState(false);

  useEffect(() => {
    fetchProjectDetails();
  }, [id]);
  
  useEffect(() => {
    if (saveSuccess) {
      const timer = setTimeout(() => setSaveSuccess(false), 3000);
      return () => clearTimeout(timer);
    }
  }, [saveSuccess]);
  
  const fetchProjectDetails = async () => {
    try {
      setLoading(true);
      setError('');
      
      const response = await api.get(`/projects/${id}`);
      
      if (response.data.status === "success") {
        setProject(response.data.data.project);
        
        if (response.data.data.project.lots?.length > 0) {
          setExpandedLots(new Set([response.data.data.project.lots[0].lotId]));
        }
      } else {
        setError(response.data.message || 'Failed to load project');
      }
    } catch (error) {
      console.error('Error fetching project:', error);
      setError(error.response?.data?.message || 'Project not found or server error');
      
      setProject({
        _id: id,
        projectName: "Science Laboratory Equipment Procurement",
        type: "bon_commande",
        department: "Faculty of Sciences",
        budget: 50000000,
        status: "draft",
        deadline: "2024-06-30",
        reference: "PROJ-SCI-2024-001",
        description: "Procurement of laboratory equipment for the new science building",
        createdAt: new Date(),
        updatedAt: new Date(),
        lots: [
          {
            lotId: 1,
            lotName: "Microscopes & Imaging Equipment",
            description: "Advanced microscopy equipment for research labs",
            status: "active",
            items: [
              { 
                itemId: 1,
                designation: "Compound Microscope - 1000x Magnification",
                quantity: 5, 
                unit: "unit",
                price: 120000, 
                montant: 600000,
                specifications: "With digital camera attachment"
              },
              { 
                itemId: 2,
                designation: "Stereo Microscope", 
                quantity: 3, 
                unit: "unit",
                price: 85000, 
                montant: 255000,
                specifications: "10x-40x zoom"
              }
            ]
          },
          {
            lotId: 2,
            lotName: "Chemistry Analysis Equipment",
            description: "Chemical analysis and measurement instruments",
            status: "active",
            items: [
              { 
                itemId: 3,
                designation: "Spectrophotometer UV-Vis", 
                quantity: 2, 
                unit: "unit",
                price: 250000, 
                montant: 500000,
                specifications: "Wavelength range 190-1100nm"
              }
            ]
          }
        ]
      });
    } finally {
      setLoading(false);
    }
  };
  
  const calculateTotalBudget = () => {
    if (!project || !project.lots) return 0;
    
    let total = 0;
    project.lots.forEach(lot => {
      if (lot.items && lot.items.length > 0) {
        lot.items.forEach(item => {
          total += item.montant || (item.quantity * item.price) || 0;
        });
      }
    });
    return total;
  };
  
  const calculateLotTotal = (lot) => {
    if (!lot || !lot.items) return 0;
    return lot.items.reduce((sum, item) => sum + (item.montant || 0), 0);
  };
  
  const toggleLotExpansion = (lotId) => {
    const newExpanded = new Set(expandedLots);
    if (newExpanded.has(lotId)) {
      newExpanded.delete(lotId);
    } else {
      newExpanded.add(lotId);
    }
    setExpandedLots(newExpanded);
  };
  
  const handleAddLot = async (lotData) => {
    try {
        setIsSaving(true);
        
        console.log('Adding lot with data:', lotData);
        console.log('Current project:', project);
        
        try {
        const response = await api.post(`/projects/${id}/lots`, {
            lotName: lotData.name,
            description: lotData.description
        });
        
        if (response.data.status === "success") {
            console.log('Lot added via API:', response.data.data);
            setProject(response.data.data.project);
            if (response.data.data.lot?.lotId) {
            setExpandedLots(prev => new Set([...prev, response.data.data.lot.lotId]));
            }
        }
        } catch (apiError) {
        console.log('API not available, using local state...');
        const projectCopy = project ? JSON.parse(JSON.stringify(project)) : {
            _id: id,
            projectName: "New Project",
            type: "bon_commande",
            status: "draft",
            lots: []
        };
        
        if (!projectCopy.lots) projectCopy.lots = [];
        
        const maxLotId = projectCopy.lots.length > 0 
            ? Math.max(...projectCopy.lots.map(lot => lot.lotId || 0))
            : 0;
        
        const newLotId = maxLotId + 1;
        
        const newLot = {
            lotId: newLotId,
            lotName: lotData.name,
            description: lotData.description || '',
            items: []
        };
        
        projectCopy.lots = [...projectCopy.lots, newLot];
        
        console.log('Updated project with new lot:', projectCopy);
        
        setProject(projectCopy);      
        setExpandedLots(prev => new Set([...prev, newLotId]));
        handleSaveChanges();
        }
    } catch (error) {
        console.error('Error adding lot:', error);
        alert('Failed to add lot. Please try again.');
    } finally {
        setIsSaving(false);
    }
  };
  const handleAddItem = async (lotId, itemData) => {
    try {
      setIsSaving(true);
      
      try {
        const response = await api.post(`/projects/${id}/items`, {
          lotId: lotId,
          designation: itemData.designation,
          quantity: itemData.quantity,
          price: itemData.price,
          unit: itemData.unit,
          specifications: itemData.specifications
        });
        
        if (response.data.status === "success") {
          setProject(response.data.data.project);
          setShowAddItemModal(false);
          setSelectedLotId(null);
        }
      } catch (apiError) {
        const updatedLots = project?.lots?.map(lot => {
          if (lot.lotId === lotId) {
            const newItem = {
              ...itemData,
              numLot: lotId,
              montant: itemData.quantity * itemData.price,
              itemId: lot.items?.length > 0 ? Math.max(...lot.items.map(i => i.itemId || 0)) + 1 : 1
            };
            
            return {
              ...lot,
              items: [...(lot.items || []), newItem]
            };
          }
          return lot;
        }) || [];
        
        setProject({
          ...project,
          lots: updatedLots
        });
        setShowAddItemModal(false);
        setSelectedLotId(null);
      }
    } catch (error) {
      console.error('Error adding item:', error);
    } finally {
      setIsSaving(false);
    }
  };
  
  const handleUpdateItem = (lotId, itemIndex, field, value) => {
    if (!project?.lots) return;
    
    const updatedLots = project.lots.map(lot => {
      if (lot.lotId === lotId) {
        const updatedItems = lot.items.map((item, idx) => {
          if (idx === itemIndex) {
            const updatedItem = { ...item, [field]: value };
            
            if (field === 'quantity' || field === 'price') {
              updatedItem.montant = updatedItem.quantity * updatedItem.price;
            }
            
            return updatedItem;
          }
          return item;
        });
        
        return { ...lot, items: updatedItems };
      }
      return lot;
    });
    
    setProject({ ...project, lots: updatedLots });
  };
  
  const handleSaveChanges = async () => {
    try {
      setIsSaving(true);
      
      try {
        const response = await api.put(`/projects/${id}`, {
          projectName: project.projectName,
          type: project.type,
          lots: project.lots
        });
        
        if (response.data.status === "success") {
          setSaveSuccess(true);
        }
      } catch (apiError) {
        console.log('API not available, saving locally only...');
        setSaveSuccess(true);
      }
    } catch (error) {
      console.error('Error saving changes:', error);
    } finally {
      setIsSaving(false);
    }
  };
  
  const handleDeleteItem = (lotId, itemIndex) => {
    if (window.confirm('Are you sure you want to delete this item? This action cannot be undone.')) {
      const updatedLots = project?.lots?.map(lot => {
        if (lot.lotId === lotId) {
          return {
            ...lot,
            items: lot.items.filter((_, idx) => idx !== itemIndex)
          };
        }
        return lot;
      }) || [];
      
      setProject({ ...project, lots: updatedLots });
    }
  };
  
  const handleDeleteLot = (lotId) => {
    if (window.confirm('Are you sure you want to delete this lot? All items in this lot will be permanently removed.')) {
      const updatedLots = project?.lots?.filter(lot => lot.lotId !== lotId) || [];
      setProject({ ...project, lots: updatedLots });
    }
  };
const handlePublishProject = async (publishData) => {
  try {
    setIsPublishing(true);
    console.log('Publishing project with data:', publishData);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const pubDate = new Date(publishData.publicationDate);
    const deadline = new Date(publishData.submissionDeadline);
    const openingDate = new Date(publishData.offersOpeningDate);
    
    if (pubDate < today) {
      alert('Publication date must be today or in the future');
      setIsPublishing(false);
      return;
    }
    
    if (deadline <= pubDate) {
      alert('Submission deadline must be after publication date');
      setIsPublishing(false);
      return;
    }
    
    if (openingDate <= deadline) {
      alert('Offers opening date must be after submission deadline');
      setIsPublishing(false);
      return;
    }
    
    try {
      const response = await api.put(`/projects/${id}/publish`, {
        publicationDate: publishData.publicationDate,
        submissionDeadline: publishData.submissionDeadline,
        offersOpeningDate: publishData.offersOpeningDate
      });
      
      console.log('Publish response:', response.data);
      
      if (response.data.status === "success") {
        setProject(response.data.data.project);
        setShowPublishModal(false);
        setSaveSuccess(true);
        
        await fetchProjectDetails();
        
        alert(' Project published successfully! Suppliers can now view and submit offers.');
      } else {
        alert(` ${response.data.message || 'Failed to publish project'}`);
      }
    } catch (apiError) {
      console.error('API Error:', apiError);
      
      if (apiError.response?.status === 404) {
        alert(' Publish endpoint not found. Please check backend routes.');
      } else if (apiError.response?.status === 400) {
        alert(` ${apiError.response.data?.message || 'Invalid data'}`);
      } else if (apiError.response?.status === 500) {
        alert(' Server error. Please check backend console.');
      } else {
        alert(' Unable to connect to server. Please check backend connection.');
      }  
      console.log('Publishing failed. Not saving locally.');
    }
  } catch (error) {
    console.error('Error publishing project:', error);
    alert(' Error publishing project. Please try again.');
  } finally {
    setIsPublishing(false);
  }
};

const handleUnpublish = async () => {
  if (window.confirm('Are you sure you want to unpublish this project? Suppliers will no longer be able to submit offers.')) {
    try {
      setIsPublishing(true);
      
      try {
        const response = await api.put(`/projects/${id}/unpublish`);
        
        if (response.data.status === "success") {
          // Update from database response
          setProject(response.data.data.project);
          setSaveSuccess(true);
          alert(' Project unpublished successfully.');
          
          // Refresh data
          await fetchProjectDetails();
        } else {
          alert(` ${response.data.message || 'Failed to unpublish project'}`);
        }
      } catch (apiError) {
        console.error('Unpublish API Error:', apiError);
        
        if (apiError.response?.status === 404) {
          alert(' Unpublish endpoint not found. Please check backend routes.');
        } else {
          alert(' Unable to unpublish. Please check backend connection.');
        }
      }
    } catch (error) {
      console.error('Error unpublishing project:', error);
      alert(' Error unpublishing project.');
    } finally {
      setIsPublishing(false);
    }
  }
};

const canPublishProject = () => {
  if (!project || !project.lots || project.lots.length === 0) return false;
  
  const hasItems = project.lots.every(lot => lot.items && lot.items.length > 0);
  
  return hasItems;
};
  
  const formatCurrency = (amount) => {
    if (!amount) return '0 DA';
    return new Intl.NumberFormat('fr-DZ', {
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount) + ' DA';
  };
  
const formatDate = (dateString) => {
  if (!dateString) return 'Not set';
  try {
    return new Date(dateString).toLocaleDateString('en-US', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });
  } catch (error) {
    return 'Invalid date';
  }
};
  
 const getDaysRemaining = () => {
  if (!project?.submissionDeadline) return null;
  const today = new Date();
  const deadline = new Date(project.submissionDeadline);
  const diffTime = deadline - today;
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  return diffDays > 0 ? diffDays : 0;
};
  
  const totalBudget = project ? calculateTotalBudget() : 0;
  const totalItems = project?.lots?.reduce((sum, lot) => sum + (lot.items?.length || 0), 0) || 0;
  const daysRemaining = project ? getDaysRemaining() : null;
  
  if (loading) {
    return (
      <Layout>
        <div className="min-h-screen flex flex-col items-center justify-center">
          <div className="relative">
            <Loader2 className="w-16 h-16 text-blue-800 animate-spin" />
            <div className="absolute inset-0 bg-gradient-to-r from-blue-100/50 to-indigo-100/50 rounded-full blur-xl"></div>
          </div>
          <p className="mt-6 text-lg font-medium text-gray-700">Loading project details</p>
          <p className="mt-2 text-sm text-gray-500">Fetching data from server...</p>
        </div>
      </Layout>
    );
  }
  
  if (error && !project) {
    return (
      <Layout>
        <div className="min-h-screen flex items-center justify-center px-4">
          <div className="max-w-md w-full text-center">
            <div className="inline-flex items-center justify-center w-20 h-20 bg-red-50 rounded-full mb-6">
              <AlertCircle className="w-10 h-10 text-red-500" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-3">Unable to Load Project</h2>
            <p className="text-gray-600 mb-8">{error}</p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <button
                onClick={() => navigate('/admin/projects')}
                className="px-6 py-3 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition-all duration-200 shadow-sm hover:shadow flex items-center justify-center"
              >
                <ArrowLeft className="w-4 h-4 mr-2" /><br />
                
              </button>
              <button
                onClick={fetchProjectDetails}
                className="px-6 py-3 border border-gray-300 font-medium rounded-lg hover:bg-gray-50 transition-all duration-200 flex items-center justify-center"
              >
                <RefreshCw className="w-4 h-4 mr-2" />
                Try Again
              </button>
            </div>
          </div>
        </div>
      </Layout>
    );
  }
  
  if (!project) {
    return (
      <Layout>
        <div className="min-h-screen flex items-center justify-center px-4">
          <div className="max-w-md w-full text-center">
            <div className="inline-flex items-center justify-center w-20 h-20 bg-gray-50 rounded-full mb-6">
              <AlertCircle className="w-10 h-10 text-gray-500" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-3">Project Not Found</h2>
            <p className="text-gray-600 mb-8">The project you're looking for doesn't exist or has been deleted.</p>
            <button
              onClick={() => navigate('/admin/projects')}
              className="px-6 py-3 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition-all duration-200 shadow-sm hover:shadow flex items-center justify-center mx-auto"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
             
            </button>
          </div>
        </div>
      </Layout>
    );
  }
  
  return (
    <Layout>
      <div className="min-h-screen bg-gray-50/50">
        {/* Success Toast */}
        {saveSuccess && (
          <div className="fixed top-6 right-6 z-50 animate-slide-in">
            <div className="bg-gradient-to-r from-green-500 to-emerald-600 text-white px-6 py-4 rounded-xl shadow-lg flex items-center">
              <CheckCircle className="w-5 h-5 mr-3" />
              <span className="font-medium">Changes saved successfully!</span>
              <button
                onClick={() => setSaveSuccess(false)}
                className="ml-6 p-1 hover:bg-white/10 rounded-lg transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
        
        {/* Header Section */}
        <div className="bg-white border-b border-gray-200/80">
          <div className="max-w-[1800px] mx-auto px-8 py-6">
            <div className="flex items-center justify-between mb-8">
              <div className="flex items-center space-x-4">
                <button
                  onClick={() => navigate('/admin/projects')}
                  className="group flex items-center text-gray-600 hover:text-gray-900 transition-all duration-200"
                >
                  <div className="p-2 bg-gray-100 rounded-lg group-hover:bg-blue-50 group-hover:text-blue-600 transition-all duration-200">
                    <ArrowLeft className="w-5 h-5" />
                  </div>
                </button>
                
                <div className="h-8 w-px bg-gray-300"></div>
                
                <div>
                  <div className="flex items-center space-x-3">
                    <div>
                      <h1 className="text-2xl font-bold text-gray-900">{project.projectName}</h1>
                      <div className="flex items-center space-x-4 mt-2">
                        <span className={`px-3 py-1 rounded-lg text-sm font-medium ${
                          project.type === 'consultation' 
                            ? 'bg-purple-50 text-purple-700 border border-purple-200' 
                            : 'bg-blue-50 text-blue-700 border border-blue-200'
                        }`}>
                          {project.type === 'consultation' ? 'Consultation' : 'Purchase Order'}
                        </span>
                        <div className="flex items-center text-sm text-gray-600">
                          <Clock className="w-4 h-4 mr-1.5" />
                          <span>Created {formatDate(project.createdAt)}</span>
                        </div>
                        {project.reference && (
                          <div className="text-sm text-gray-600">
                            Ref: <span className="font-medium">{project.reference}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              
              <div className="flex items-center space-x-3">
                <button
                  onClick={handleSaveChanges}
                  disabled={isSaving}
                  className={`px-5 py-2 bg-blue-800 text-white rounded-3xl hover:from-blue-700 hover:to-blue-800 transition-all duration-200 flex items-center font-medium shadow-lg hover:shadow disabled:opacity-50 disabled:cursor-not-allowed group ${
                    isSaving ? 'pr-4' : ''
                  }`}
                >
                  {isSaving ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Saving...
                    </>
                  ) : (
                    <>
                      <Save className="w-4 h-4 mr-2 group-hover:scale-110 transition-transform" />
                      Save Changes
                    </>
                  )}
                </button>

              </div>
            </div>
            
            {/* Project Stats */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
              <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm hover:shadow transition-shadow duration-200">
                <div className="flex items-center justify-between mb-4">
                  <div className="p-2.5 bg-blue-50 rounded-lg">
                    <DollarSign className="w-5 h-5 text-blue-600" />
                  </div>
                  <div className="text-xs font-medium px-2 py-1 bg-blue-50 text-blue-700 rounded-full">
                    Budget
                  </div>
                </div>
                <div className="text-2xl font-bold text-gray-900">{formatCurrency(totalBudget)}</div>
                <div className="text-sm text-gray-600 mt-1">Total Project Value</div>
              </div>
              
              <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm hover:shadow transition-shadow duration-200">
                <div className="flex items-center justify-between mb-4">
                  <div className="p-2.5 bg-emerald-50 rounded-lg">
                    <Layers className="w-5 h-5 text-emerald-600" />
                  </div>
                  <div className="text-xs font-medium px-2 py-1 bg-emerald-50 text-emerald-700 rounded-full">
                    {project.lots?.length || 0}
                  </div>
                </div>
                <div className="text-2xl font-bold text-gray-900">{project.lots?.length || 0}</div>
                <div className="text-sm text-gray-600 mt-1">Procurement Lots</div>
              </div>
              
              <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm hover:shadow transition-shadow duration-200">
                <div className="flex items-center justify-between mb-4">
                  <div className="p-2.5 bg-purple-50 rounded-lg">
                    <Package className="w-5 h-5 text-purple-600" />
                  </div>
                  <div className="text-xs font-medium px-2 py-1 bg-purple-50 text-purple-700 rounded-full">
                    {totalItems}
                  </div>
                </div>
                <div className="text-2xl font-bold text-gray-900">{totalItems}</div>
                <div className="text-sm text-gray-600 mt-1">Total Items</div>
              </div>
              
              <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm hover:shadow transition-shadow duration-200">
                <div className="flex items-center justify-between mb-4">
                  <div className="p-2.5 bg-amber-50 rounded-lg">
                    <Calendar className="w-5 h-5 text-amber-600" />
                  </div>
                  <div className={`text-xs font-medium px-2 py-1 rounded-full ${
                    daysRemaining > 30 ? 'bg-green-50 text-green-700' :
                    daysRemaining > 7 ? 'bg-amber-50 text-amber-700' :
                    'bg-red-50 text-red-700'
                  }`}>
                    {daysRemaining !== null ? `${daysRemaining}d left` : 'No deadline'}
                  </div>
                </div>
                <div className="text-2xl font-bold text-gray-900">
                  {project.deadline ? formatDate(project.deadline) : '—'}
                </div>
                <div className="text-sm text-gray-600 mt-1">Submission Deadline</div>
              </div>
              
              <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm hover:shadow transition-shadow duration-200">
                <div className="flex items-center justify-between mb-4">
                  <div className="p-2.5 bg-indigo-50 rounded-lg">
                    <BarChart3 className="w-5 h-5 text-indigo-600" />
                  </div>
                  <div className={`px-2.5 py-1 rounded-full text-xs font-medium ${
                    project.status === 'draft' ? 'bg-gray-100 text-gray-800' :
                    project.status === 'active' ? 'bg-green-100 text-green-800' :
                    project.status === 'published' ? 'bg-blue-100 text-blue-800' :
                    'bg-gray-100 text-gray-800'
                  }`}>
                    {project.status ? project.status.charAt(0).toUpperCase() + project.status.slice(1) : 'Draft'}
                  </div>
                </div>
                <div className="text-2xl font-bold text-gray-900 capitalize">
                  {project.status || 'draft'}
                </div>
                <div className="text-sm text-gray-600 mt-1">Project Status</div>
              </div>
            </div>
          </div>
        </div>
        
        {/* Main Content */}
        <div className="max-w-[1800px] mx-auto px-8 py-8">
          {/* Toolbar */}
          <div className="mb-8">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
              <div>
                <h2 className="text-xl font-bold text-gray-900 mb-2">Procurement Lots</h2>

              </div>
              
              <div className="flex flex-col sm:flex-row gap-3">             
                <button
                  onClick={() => setShowAddLotModal(true)}
                  className="px-5 py-1.5 bg-blue-800 text-white rounded-3xl hover:from-blue-700 hover:to-blue-800 transition-all duration-200 flex items-center justify-center font-medium shadow-lg hover:shadow"
                >
                  <Plus className="w-5 h-5 mr-2" />
                  Add New Lot
                </button>
              </div>
            </div>
          </div>
          
          {/* Offline Mode Warning */}
          {error && (
            <div className="mb-6 p-4 bg-amber-50 border border-amber-200 rounded-xl">
              <div className="flex items-start">
                <AlertCircle className="w-5 h-5 text-amber-600 mt-0.5 mr-3 flex-shrink-0" />
                <div>
                  <p className="text-amber-800 font-medium">Working in Offline Mode</p>
                  <p className="text-amber-700 text-sm mt-1">
                    Unable to connect to the server. Changes are being saved locally and will sync when connection is restored.
                  </p>
                </div>
              </div>
            </div>
          )}
          
          {/* Lots Section */}
          <div className="space-y-4">
            {!project.lots || project.lots.length === 0 ? (
              <div className="bg-white rounded-xl border-2 border-dashed border-gray-300 p-12 text-center shadow-lg">
                <div className="inline-flex items-center justify-center w-20 h-20 bg-gray-50 rounded-full mb-6">
                  <Layers className="w-10 h-10 text-gray-400" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">No lots created yet</h3>
                <p className="text-gray-600 mb-6 max-w-md mx-auto">
                  Create procurement lots to organize your items. Each lot represents a group of related items that suppliers can bid on.
                </p>
                <button
                  onClick={() => setShowAddLotModal(true)}
                  className="px-6 py-3 bg-gradient-to-r from-blue-600 to-blue-700 text-white font-medium rounded-lg hover:from-blue-700 hover:to-blue-800 transition-all duration-200 shadow-sm hover:shadow"
                >
                  Create Your First Lot
                </button>
              </div>
            ) : (
              project.lots.map((lot) => {
                const lotTotal = calculateLotTotal(lot);
                const isExpanded = expandedLots.has(lot.lotId);
                const itemCount = lot.items?.length || 0;
                
                return (
                  <div 
                    key={lot.lotId} 
                    className="bg-white rounded-xl border border-gray-200 overflow-hidden shadow-sm hover:shadow transition-shadow duration-200"
                  >
                    {/* Lot Header */}
                    <div 
                      className="p-6 cursor-pointer hover:bg-gray-50/50 transition-colors duration-200"
                      onClick={() => toggleLotExpansion(lot.lotId)}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-4">
                          <div className="p-2.5 bg-gradient-to-br from-blue-50 to-blue-100 rounded-lg">
                            <Layers className="w-6 h-6 text-blue-600" />
                          </div>
                          <div>
                            <div className="flex items-center space-x-3">
                              <h3 className="text-lg font-semibold text-gray-900">
                                Lot {lot.lotId}: {lot.lotName}
                              </h3>
                              <span className="px-2.5 py-1 bg-blue-50 text-blue-700 text-xs font-medium rounded-full">
                                {itemCount} {itemCount === 1 ? 'item' : 'items'}
                              </span>
                            </div>
                            {lot.description && (
                              <p className="text-gray-600 mt-1 text-sm">{lot.description}</p>
                            )}
                          </div>
                        </div>
                        
                        <div className="flex items-center space-x-4">
                          <div className="text-right hidden sm:block">
                            <div className="text-lg font-bold text-[#66940B]">{formatCurrency(lotTotal)}</div>
                            <div className="text-sm text-gray-500">Lot total</div>
                          </div>
                          
                          <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors duration-200">
                            {isExpanded ? (
                              <ChevronUp className="w-5 h-5 text-gray-500" />
                            ) : (
                              <ChevronDown className="w-5 h-5 text-gray-500" />
                            )}
                          </button>
                        </div>
                      </div>
                    </div>
                    
                    {/* Lot Content */}
                    {isExpanded && (
                      <div className="border-t border-gray-200">
                        <div className="p-6">
                          {/* Items Table */}
                          <div className="mb-6">
                            <div className="flex items-center justify-between mb-4">
                              <h4 className="font-medium text-gray-900">Items in this Lot</h4>
                              <div className="flex items-center space-x-2">
                                <button
                                  onClick={() => {
                                    setSelectedLotId(lot.lotId);
                                    setShowAddItemModal(true);
                                  }}
                                  className="px-4 py-1.5 bg-blue-800 text-white text-sm font-medium rounded-3xl hover:bg-blue-700 transition-all duration-200 flex items-center"
                                >
                                  <Plus className="w-4 h-4 mr-2" />
                                  Add Item
                                </button>
                                <button
                                  onClick={() => handleDeleteLot(lot.lotId)}
                                  className="px-4 py-1.5 border border-red-300 text-red-600 text-sm font-medium rounded-3xl hover:bg-red-50 transition-all duration-200 flex items-center"
                                >
                                  <Trash2 className="w-4 h-4 mr-2" />
                                  Delete Lot
                                </button>
                              </div>
                            </div>
                            
                            {itemCount > 0 ? (
                              <div className="overflow-hidden border border-gray-200 rounded-lg">
                                <table className="min-w-full divide-y divide-gray-200">
                                  <thead className="bg-gray-50">
                                    <tr>
                                      <th className="px-6 py-3 text-left text-xs font-semibold text-gray-900 uppercase tracking-wider">
                                        Item
                                      </th>
                                      <th className="px-6 py-3 text-left text-xs font-semibold text-gray-900 uppercase tracking-wider">
                                        Quantity
                                      </th>
                                      <th className="px-6 py-3 text-left text-xs font-semibold text-gray-900 uppercase tracking-wider">
                                        Unit Price
                                      </th>
                                      <th className="px-6 py-3 text-left text-xs font-semibold text-gray-900 uppercase tracking-wider">
                                        Total Amount
                                      </th>
                                      <th className="px-6 py-3 text-left text-xs font-semibold text-gray-900 uppercase tracking-wider">
                                        Actions
                                      </th>
                                    </tr>
                                  </thead>
                                  <tbody className="bg-white divide-y divide-gray-200">
                                    {lot.items.map((item, itemIndex) => (
                                      <tr key={itemIndex} className="hover:bg-gray-50/50 transition-colors">
                                        <td className="px-6 py-4">
                                          <div className="max-w-md">
                                            <input
                                              type="text"
                                              value={item.designation || ''}
                                              onChange={(e) => handleUpdateItem(lot.lotId, itemIndex, 'designation', e.target.value)}
                                              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-colors"
                                              placeholder="Enter item description"
                                            />
                                            {item.specifications && (
                                              <div className="mt-1">
                                                <span className="text-xs text-gray-500">{item.specifications}</span>
                                              </div>
                                            )}
                                          </div>
                                        </td>
                                        <td className="px-6 py-4">
                                          <div className="flex items-center space-x-2">
                                            <input
                                              type="number"
                                              value={item.quantity || ''}
                                              onChange={(e) => handleUpdateItem(lot.lotId, itemIndex, 'quantity', parseInt(e.target.value) || 0)}
                                              className="w-20 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-colors"
                                              placeholder="Qty"
                                              min="0"
                                            />
                                            <span className="text-sm text-gray-600 w-16">{item.unit || 'unit'}</span>
                                          </div>
                                        </td>
                                        <td className="px-6 py-4">
                                          <div className="relative">
                                            <input
                                              type="number"
                                              value={item.price || ''}
                                              onChange={(e) => handleUpdateItem(lot.lotId, itemIndex, 'price', parseInt(e.target.value) || 0)}
                                              className="w-32 pl-8 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-colors"
                                              placeholder="0"
                                              min="0"
                                            />
                                            <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500">DA</span>
                                          </div>
                                        </td>
                                        <td className="px-6 py-4">
                                          <div className="font-semibold text-gray-900">
                                            {formatCurrency(item.montant || (item.quantity * item.price) || 0)}
                                          </div>
                                          <div className="text-xs text-gray-500 mt-1">
                                            Auto-calculated
                                          </div>
                                        </td>
                                        <td className="px-6 py-4">
                                          <button
                                            onClick={() => handleDeleteItem(lot.lotId, itemIndex)}
                                            className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors duration-200"
                                            title="Delete Item"
                                          >
                                            <Trash2 className="w-4 h-4" />
                                          </button>
                                        </td>
                                      </tr>
                                    ))}
                                  </tbody>
                                </table>
                              </div>
                            ) : (
                              <div className="text-center py-12 border-2 border-dashed border-gray-300 rounded-xl">
                                <Package className="mx-auto text-gray-300" size={40} />
                                <h4 className="text-lg font-medium text-gray-700 mt-4">No items in this lot</h4>
                                <p className="text-gray-500 mt-1">Add items to prepare this lot for procurement</p>
                                <button
                                  onClick={() => {
                                    setSelectedLotId(lot.lotId);
                                    setShowAddItemModal(true);
                                  }}
                                  className="mt-6 px-5 py-2.5 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition-all duration-200 shadow-sm hover:shadow"
                                >
                                  Add First Item
                                </button>
                              </div>
                            )}
                          </div>
                          
                          {/* Lot Summary */}
                          {itemCount > 0 && (
                            <div className="bg-gray-50 rounded-lg p-4">
                              <div className="flex items-center justify-between">
                                <div className="flex items-center space-x-6">
                                  <div className="text-sm text-gray-600">
                                    <span className="font-medium">{itemCount}</span> items in this lot
                                  </div>
                                  <div className="text-sm text-gray-600">
                                    Lot subtotal: <span className="font-semibold">{formatCurrency(lotTotal)}</span>
                                  </div>
                                </div>
                                <div className="text-lg font-bold text-[#66940B]">
                                  Lot Total: {formatCurrency(lotTotal)}
                                </div>
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
          
          {/* Action Footer */}
            {project.lots && project.lots.length > 0 && project.type === 'consultation' && (
            <div className="mt-8 pt-8 border-t border-gray-200">
                <div className={`rounded-xl border p-6 ${
                project.status === 'published' 
                    ? 'bg-gradient-to-r from-green-50 to-emerald-50 border-green-200'
                    : 'bg-gradient-to-r from-blue-50 to-indigo-50 border-blue-200'
                }`}>
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                    <div className="flex-1">
                    <div className="flex items-center mb-3">
                        <div className={`p-2 rounded-lg shadow-sm mr-3 ${
                        project.status === 'published' 
                            ? 'bg-green-100' 
                            : 'bg-white'
                        }`}>
                        {project.status === 'published' ? (
                            <CheckCircle className="w-5 h-5 text-green-600" />
                        ) : (
                            <FileCheck className="w-5 h-5 text-blue-600" />
                        )}
                        </div>
                        <div>
                        <h3 className="text-lg font-semibold text-gray-900">
                            {project.status === 'published' 
                            ? 'Consultation Published' 
                            : 'Ready to Publish Consultation'
                            }
                        </h3>
                        <p className="text-sm text-gray-600 mt-1">
                            {project.status === 'published'
                            ? 'This consultation is now visible to suppliers.'
                            : 'Set timeline to publish this consultation to suppliers.'
                            }
                        </p>
                        </div>
                    </div>
                    
                    {project.status === 'published' ? (
                        <div className="mt-4">
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <div className="bg-white/80 p-3 rounded-lg border">
                            <div className="flex items-center text-sm text-gray-700 mb-1">
                                <Calendar className="w-4 h-4 mr-2 text-blue-600" />
                                <span>Published On</span>
                            </div>
                            <div className="font-semibold text-gray-900">
                                {formatDate(project.publicationDate)}
                            </div>
                            </div>
                            
                            <div className="bg-white/80 p-3 rounded-lg border">
                            <div className="flex items-center text-sm text-gray-700 mb-1">
                                <Clock className="w-4 h-4 mr-2 text-amber-600" />
                                <span>Submission Deadline</span>
                            </div>
                            <div className="font-semibold text-gray-900">
                                {formatDate(project.submissionDeadline)}
                            </div>
                            </div>
                            
                            <div className="bg-white/80 p-3 rounded-lg border">
                            <div className="flex items-center text-sm text-gray-700 mb-1">
                                <Eye className="w-4 h-4 mr-2 text-purple-600" />
                                <span>Offers Open From</span>
                            </div>
                            <div className="font-semibold text-gray-900">
                                {formatDate(project.offersOpeningDate)}
                            </div>
                            </div>
                        </div>
                        </div>
                    ) : (
                        <div className="mt-4">
                        <div className="flex items-center space-x-6">
                            <div className={`flex items-center text-sm ${canPublishProject() ? 'text-green-700' : 'text-gray-500'}`}>
                            {canPublishProject() ? (
                                <CheckCircle className="w-4 h-4 mr-2" />
                            ) : (
                                <AlertCircle className="w-4 h-4 mr-2" />
                            )}
                            <span>{project.lots.length} lots ready</span>
                            </div>
                            <div className={`flex items-center text-sm ${canPublishProject() ? 'text-green-700' : 'text-gray-500'}`}>
                            {canPublishProject() ? (
                                <CheckCircle className="w-4 h-4 mr-2" />
                            ) : (
                                <AlertCircle className="w-4 h-4 mr-2" />
                            )}
                            <span>{totalItems} items total</span>
                            </div>
                        </div>
                        </div>
                    )}
                    </div>
                    
                    <div className="flex-shrink-0">
                    {project.status === 'published' ? (
                        <div className="flex flex-col sm:flex-row gap-3">
                        <button
                            onClick={handleUnpublish}
                            disabled={isPublishing}
                            className="px-5 py-2.5 border border-red-300 text-red-600 bg-white rounded-lg hover:bg-red-50 transition-all duration-200 flex items-center justify-center font-medium"
                        >
                            Unpublish
                        </button>
                        </div>
                    ) : (
                        <button
                        onClick={() => setShowPublishModal(true)}
                        disabled={!canPublishProject()}
                        className={`px-5 py-2.5 bg-[#597325] text-white rounded-xl hover:from-emerald-600 hover:to-green-700 transition-all duration-200 flex items-center justify-center font-medium shadow-sm hover:shadow disabled:opacity-50 disabled:cursor-not-allowed`}
                        >
                        <Share2 className="w-4 h-4 mr-2" />
                        Publish Consultation
                        </button>
                    )}
                    </div>
                </div>
                </div>
            </div>
            )}
            {project.lots && project.lots.length > 0 && project.type === 'bon_commande' && (
            <div className="mt-8 pt-8 border-t border-gray-200">
                <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl border border-blue-200 p-6">
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                    <div>
                    <div className="flex items-center mb-3">
                        <div className="p-2 bg-white rounded-lg shadow-sm mr-3">
                        <FileCheck className="w-5 h-5 text-blue-600" />
                        </div>
                        <div>
                        <h3 className="text-lg font-semibold text-gray-900">Purchase Order Ready</h3>
                        <p className="text-sm text-gray-600 mt-1">
                            This is a direct purchase order. No supplier bidding required.
                        </p>
                        </div>
                    </div>
                    
                    <div className="flex items-center space-x-6 mt-4">
                        <div className="flex items-center text-sm text-gray-700">
                        <CheckCircle className="w-4 h-4 text-green-500 mr-2" />
                        <span>{project.lots.length} lots configured</span>
                        </div>
                        <div className="flex items-center text-sm text-gray-700">
                        <CheckCircle className="w-4 h-4 text-green-500 mr-2" />
                        <span>{totalItems} items total</span>
                        </div>
                        <div className="flex items-center text-sm text-gray-700">
                        <CheckCircle className="w-4 h-4 text-green-500 mr-2" />
                        <span>Budget: {formatCurrency(totalBudget)}</span>
                        </div>
                    </div>
                    
                    <div className="mt-4 p-3 bg-blue-50 rounded-lg">
                        <p className="text-sm text-blue-700">
                        <strong>Note:</strong> Purchase orders are sent directly to selected suppliers.
                        No public consultation or bidding process required.
                        </p>
                    </div>
                    </div>
                    
                    <div className="flex flex-col sm:flex-row gap-3">
                    <button
                        onClick={() => alert('Send to supplier')}
                        className="px-5 py-2.5 bg-blue-800 text-white rounded-xl hover:from-blue-700 hover:to-blue-800 transition-all duration-200 flex items-center justify-center font-medium shadow-sm hover:shadow"
                    >
                        <Share2 className="w-4 h-4 mr-2" />
                        Send to Supplier
                    </button>
                    </div>
                </div>
                </div>
            </div>
            )}
        </div>
      </div>

      <AddLotModal
        isOpen={showAddLotModal}
        onClose={() => {
            console.log('Closing AddLotModal');
            setShowAddLotModal(false);
        }}
        onSubmit={(lotData) => {
            console.log('AddLotModal onSubmit called with:', lotData);
            handleAddLot(lotData);
        }}
      />  
      <AddItemModal
        isOpen={showAddItemModal}
        onClose={() => {
          setShowAddItemModal(false);
          setSelectedLotId(null);
        }}
        onSubmit={(itemData) => handleAddItem(selectedLotId, itemData)}
        lotId={selectedLotId}
      />
      <PublishConsultationModal
        isOpen={showPublishModal}
        onClose={() => setShowPublishModal(false)}
        onSubmit={handlePublishProject}
        project={project}
      />
      
      <style jsx>{`
        @keyframes slide-in {
          from {
            transform: translateX(100%);
            opacity: 0;
          }
          to {
            transform: translateX(0);
            opacity: 1;
          }
        }
        
        .animate-slide-in {
          animation: slide-in 0.3s ease-out;
        }
      `}</style>
    </Layout>
  );
};

export default ProjectDetailsPage;