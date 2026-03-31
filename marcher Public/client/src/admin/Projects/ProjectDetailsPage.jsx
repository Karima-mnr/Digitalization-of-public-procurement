// import React, { useState, useEffect } from 'react';
// import { useParams, useNavigate } from 'react-router-dom';
// import Layout from '../components/Layout.jsx';
// import PublishConsultationModal from './components/PublishConsultationModal.jsx';
// import api from '../../api/axios.js';
// import { 
//   ArrowLeft, 
//   Plus, 
//   Edit2, 
//   Trash2, 
//   Save, 
//   FileText, 
//   Package,
//   DollarSign,
//   Layers,
//   Grid,
//   CheckCircle,
//   Printer,
//   Share2,
//   AlertCircle,
//   Eye,
//   Download,
//   Copy,
//   Loader2,
//   ChevronDown,
//   ChevronUp,
//   MoreVertical,
//   Calendar,
//   Tag,
//   Users,
//   BarChart3,
//   FileSpreadsheet,
//   Search,
//   Filter,
//   RefreshCw,
//   CheckSquare,
//   Square,
//   TrendingUp,
//   FileCheck,
//   Clock,
//   Settings,
//   X
// } from 'lucide-react';

// import AddLotModal from './components/AddLotModal.jsx';
// import AddItemModal from './components/AddItemModal.jsx';

// const ProjectDetailsPage = () => {
//   const { id } = useParams();
//   const navigate = useNavigate();
  
//   const [project, setProject] = useState(null);
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState('');
//   const [showAddLotModal, setShowAddLotModal] = useState(false);
//   const [showAddItemModal, setShowAddItemModal] = useState(false);
//   const [selectedLotId, setSelectedLotId] = useState(null);
//   const [isSaving, setIsSaving] = useState(false);
//   const [expandedLots, setExpandedLots] = useState(new Set());
//   const [searchTerm, setSearchTerm] = useState('');
//   const [selectedItems, setSelectedItems] = useState(new Set());
//   const [saveSuccess, setSaveSuccess] = useState(false);
//   const [isPublishing, setIsPublishing] = useState(false);
//   const [showPublishModal, setShowPublishModal] = useState(false);

//   useEffect(() => {
//     fetchProjectDetails();
//   }, [id]);
  
//   useEffect(() => {
//     if (saveSuccess) {
//       const timer = setTimeout(() => setSaveSuccess(false), 3000);
//       return () => clearTimeout(timer);
//     }
//   }, [saveSuccess]);
  
//   const fetchProjectDetails = async () => {
//     try {
//       setLoading(true);
//       setError('');
      
//       const response = await api.get(`/projects/${id}`);
      
//       if (response.data.status === "success") {
//         setProject(response.data.data.project);
        
//         if (response.data.data.project.lots?.length > 0) {
//           setExpandedLots(new Set([response.data.data.project.lots[0].lotId]));
//         }
//       } else {
//         setError(response.data.message || 'Failed to load project');
//       }
//     } catch (error) {
//       console.error('Error fetching project:', error);
//       setError(error.response?.data?.message || 'Project not found or server error');
      
//       setProject({
//         _id: id,
//         projectName: "Science Laboratory Equipment Procurement",
//         type: "bon_commande",
//         department: "Faculty of Sciences",
//         budget: 50000000,
//         status: "draft",
//         deadline: "2024-06-30",
//         reference: "PROJ-SCI-2024-001",
//         description: "Procurement of laboratory equipment for the new science building",
//         createdAt: new Date(),
//         updatedAt: new Date(),
//         lots: [
//           {
//             lotId: 1,
//             lotName: "Microscopes & Imaging Equipment",
//             description: "Advanced microscopy equipment for research labs",
//             status: "active",
//             items: [
//               { 
//                 itemId: 1,
//                 designation: "Compound Microscope - 1000x Magnification",
//                 quantity: 5, 
//                 unit: "unit",
//                 price: 120000, 
//                 montant: 600000,
//                 specifications: "With digital camera attachment"
//               },
//               { 
//                 itemId: 2,
//                 designation: "Stereo Microscope", 
//                 quantity: 3, 
//                 unit: "unit",
//                 price: 85000, 
//                 montant: 255000,
//                 specifications: "10x-40x zoom"
//               }
//             ]
//           },
//           {
//             lotId: 2,
//             lotName: "Chemistry Analysis Equipment",
//             description: "Chemical analysis and measurement instruments",
//             status: "active",
//             items: [
//               { 
//                 itemId: 3,
//                 designation: "Spectrophotometer UV-Vis", 
//                 quantity: 2, 
//                 unit: "unit",
//                 price: 250000, 
//                 montant: 500000,
//                 specifications: "Wavelength range 190-1100nm"
//               }
//             ]
//           }
//         ]
//       });
//     } finally {
//       setLoading(false);
//     }
//   };
  
//   const calculateTotalBudget = () => {
//     if (!project || !project.lots) return 0;
    
//     let total = 0;
//     project.lots.forEach(lot => {
//       if (lot.items && lot.items.length > 0) {
//         lot.items.forEach(item => {
//           total += item.montant || (item.quantity * item.price) || 0;
//         });
//       }
//     });
//     return total;
//   };
  
//   const calculateLotTotal = (lot) => {
//     if (!lot || !lot.items) return 0;
//     return lot.items.reduce((sum, item) => sum + (item.montant || 0), 0);
//   };
  
//   const toggleLotExpansion = (lotId) => {
//     const newExpanded = new Set(expandedLots);
//     if (newExpanded.has(lotId)) {
//       newExpanded.delete(lotId);
//     } else {
//       newExpanded.add(lotId);
//     }
//     setExpandedLots(newExpanded);
//   };
  
//   const handleAddLot = async (lotData) => {
//     try {
//         setIsSaving(true);
        
//         console.log('Adding lot with data:', lotData);
//         console.log('Current project:', project);
        
//         try {
//         const response = await api.post(`/projects/${id}/lots`, {
//             lotName: lotData.name,
//             description: lotData.description
//         });
        
//         if (response.data.status === "success") {
//             console.log('Lot added via API:', response.data.data);
//             setProject(response.data.data.project);
//             if (response.data.data.lot?.lotId) {
//             setExpandedLots(prev => new Set([...prev, response.data.data.lot.lotId]));
//             }
//         }
//         } catch (apiError) {
//         console.log('API not available, using local state...');
//         const projectCopy = project ? JSON.parse(JSON.stringify(project)) : {
//             _id: id,
//             projectName: "New Project",
//             type: "bon_commande",
//             status: "draft",
//             lots: []
//         };
        
//         if (!projectCopy.lots) projectCopy.lots = [];
        
//         const maxLotId = projectCopy.lots.length > 0 
//             ? Math.max(...projectCopy.lots.map(lot => lot.lotId || 0))
//             : 0;
        
//         const newLotId = maxLotId + 1;
        
//         const newLot = {
//             lotId: newLotId,
//             lotName: lotData.name,
//             description: lotData.description || '',
//             items: []
//         };
        
//         projectCopy.lots = [...projectCopy.lots, newLot];
        
//         console.log('Updated project with new lot:', projectCopy);
        
//         setProject(projectCopy);      
//         setExpandedLots(prev => new Set([...prev, newLotId]));
//         handleSaveChanges();
//         }
//     } catch (error) {
//         console.error('Error adding lot:', error);
//         alert('Failed to add lot. Please try again.');
//     } finally {
//         setIsSaving(false);
//     }
//   };
//   const handleAddItem = async (lotId, itemData) => {
//     try {
//       setIsSaving(true);
      
//       try {
//         const response = await api.post(`/projects/${id}/items`, {
//           lotId: lotId,
//           designation: itemData.designation,
//           quantity: itemData.quantity,
//           price: itemData.price,
//           unit: itemData.unit,
//           specifications: itemData.specifications
//         });
        
//         if (response.data.status === "success") {
//           setProject(response.data.data.project);
//           setShowAddItemModal(false);
//           setSelectedLotId(null);
//         }
//       } catch (apiError) {
//         const updatedLots = project?.lots?.map(lot => {
//           if (lot.lotId === lotId) {
//             const newItem = {
//               ...itemData,
//               numLot: lotId,
//               montant: itemData.quantity * itemData.price,
//               itemId: lot.items?.length > 0 ? Math.max(...lot.items.map(i => i.itemId || 0)) + 1 : 1
//             };
            
//             return {
//               ...lot,
//               items: [...(lot.items || []), newItem]
//             };
//           }
//           return lot;
//         }) || [];
        
//         setProject({
//           ...project,
//           lots: updatedLots
//         });
//         setShowAddItemModal(false);
//         setSelectedLotId(null);
//       }
//     } catch (error) {
//       console.error('Error adding item:', error);
//     } finally {
//       setIsSaving(false);
//     }
//   };
  
//   const handleUpdateItem = (lotId, itemIndex, field, value) => {
//     if (!project?.lots) return;
    
//     const updatedLots = project.lots.map(lot => {
//       if (lot.lotId === lotId) {
//         const updatedItems = lot.items.map((item, idx) => {
//           if (idx === itemIndex) {
//             const updatedItem = { ...item, [field]: value };
            
//             if (field === 'quantity' || field === 'price') {
//               updatedItem.montant = updatedItem.quantity * updatedItem.price;
//             }
            
//             return updatedItem;
//           }
//           return item;
//         });
        
//         return { ...lot, items: updatedItems };
//       }
//       return lot;
//     });
    
//     setProject({ ...project, lots: updatedLots });
//   };
  
//   const handleSaveChanges = async () => {
//     try {
//       setIsSaving(true);
      
//       try {
//         const response = await api.put(`/projects/${id}`, {
//           projectName: project.projectName,
//           type: project.type,
//           lots: project.lots
//         });
        
//         if (response.data.status === "success") {
//           setSaveSuccess(true);
//         }
//       } catch (apiError) {
//         console.log('API not available, saving locally only...');
//         setSaveSuccess(true);
//       }
//     } catch (error) {
//       console.error('Error saving changes:', error);
//     } finally {
//       setIsSaving(false);
//     }
//   };
  
//   const handleDeleteItem = (lotId, itemIndex) => {
//     if (window.confirm('Are you sure you want to delete this item? This action cannot be undone.')) {
//       const updatedLots = project?.lots?.map(lot => {
//         if (lot.lotId === lotId) {
//           return {
//             ...lot,
//             items: lot.items.filter((_, idx) => idx !== itemIndex)
//           };
//         }
//         return lot;
//       }) || [];
      
//       setProject({ ...project, lots: updatedLots });
//     }
//   };
  
//   const handleDeleteLot = (lotId) => {
//     if (window.confirm('Are you sure you want to delete this lot? All items in this lot will be permanently removed.')) {
//       const updatedLots = project?.lots?.filter(lot => lot.lotId !== lotId) || [];
//       setProject({ ...project, lots: updatedLots });
//     }
//   };
// const handlePublishProject = async (publishData) => {
//   try {
//     setIsPublishing(true);
//     console.log('Publishing project with data:', publishData);
//     const today = new Date();
//     today.setHours(0, 0, 0, 0);
    
//     const pubDate = new Date(publishData.publicationDate);
//     const deadline = new Date(publishData.submissionDeadline);
//     const openingDate = new Date(publishData.offersOpeningDate);
    
//     if (pubDate < today) {
//       alert('Publication date must be today or in the future');
//       setIsPublishing(false);
//       return;
//     }
    
//     if (deadline <= pubDate) {
//       alert('Submission deadline must be after publication date');
//       setIsPublishing(false);
//       return;
//     }
    
//     if (openingDate <= deadline) {
//       alert('Offers opening date must be after submission deadline');
//       setIsPublishing(false);
//       return;
//     }
    
//     try {
//       const response = await api.put(`/projects/${id}/publish`, {
//         publicationDate: publishData.publicationDate,
//         submissionDeadline: publishData.submissionDeadline,
//         offersOpeningDate: publishData.offersOpeningDate
//       });
      
//       console.log('Publish response:', response.data);
      
//       if (response.data.status === "success") {
//         setProject(response.data.data.project);
//         setShowPublishModal(false);
//         setSaveSuccess(true);
        
//         await fetchProjectDetails();
        
//         alert(' Project published successfully! Suppliers can now view and submit offers.');
//       } else {
//         alert(` ${response.data.message || 'Failed to publish project'}`);
//       }
//     } catch (apiError) {
//       console.error('API Error:', apiError);
      
//       if (apiError.response?.status === 404) {
//         alert(' Publish endpoint not found. Please check backend routes.');
//       } else if (apiError.response?.status === 400) {
//         alert(` ${apiError.response.data?.message || 'Invalid data'}`);
//       } else if (apiError.response?.status === 500) {
//         alert(' Server error. Please check backend console.');
//       } else {
//         alert(' Unable to connect to server. Please check backend connection.');
//       }  
//       console.log('Publishing failed. Not saving locally.');
//     }
//   } catch (error) {
//     console.error('Error publishing project:', error);
//     alert(' Error publishing project. Please try again.');
//   } finally {
//     setIsPublishing(false);
//   }
// };

// const handleUnpublish = async () => {
//   if (window.confirm('Are you sure you want to unpublish this project? Suppliers will no longer be able to submit offers.')) {
//     try {
//       setIsPublishing(true);
      
//       try {
//         const response = await api.put(`/projects/${id}/unpublish`);
        
//         if (response.data.status === "success") {
//           // Update from database response
//           setProject(response.data.data.project);
//           setSaveSuccess(true);
//           alert(' Project unpublished successfully.');
          
//           // Refresh data
//           await fetchProjectDetails();
//         } else {
//           alert(` ${response.data.message || 'Failed to unpublish project'}`);
//         }
//       } catch (apiError) {
//         console.error('Unpublish API Error:', apiError);
        
//         if (apiError.response?.status === 404) {
//           alert(' Unpublish endpoint not found. Please check backend routes.');
//         } else {
//           alert(' Unable to unpublish. Please check backend connection.');
//         }
//       }
//     } catch (error) {
//       console.error('Error unpublishing project:', error);
//       alert(' Error unpublishing project.');
//     } finally {
//       setIsPublishing(false);
//     }
//   }
// };

// const canPublishProject = () => {
//   if (!project || !project.lots || project.lots.length === 0) return false;
  
//   const hasItems = project.lots.every(lot => lot.items && lot.items.length > 0);
  
//   return hasItems;
// };
  
//   const formatCurrency = (amount) => {
//     if (!amount) return '0 DA';
//     return new Intl.NumberFormat('fr-DZ', {
//       minimumFractionDigits: 0,
//       maximumFractionDigits: 0
//     }).format(amount) + ' DA';
//   };
  
// const formatDate = (dateString) => {
//   if (!dateString) return 'Not set';
//   try {
//     return new Date(dateString).toLocaleDateString('en-US', {
//       day: 'numeric',
//       month: 'short',
//       year: 'numeric'
//     });
//   } catch (error) {
//     return 'Invalid date';
//   }
// };
  
//  const getDaysRemaining = () => {
//   if (!project?.submissionDeadline) return null;
//   const today = new Date();
//   const deadline = new Date(project.submissionDeadline);
//   const diffTime = deadline - today;
//   const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
//   return diffDays > 0 ? diffDays : 0;
// };
  
//   const totalBudget = project ? calculateTotalBudget() : 0;
//   const totalItems = project?.lots?.reduce((sum, lot) => sum + (lot.items?.length || 0), 0) || 0;
//   const daysRemaining = project ? getDaysRemaining() : null;
  
//   if (loading) {
//     return (
//       <Layout>
//         <div className="min-h-screen flex flex-col items-center justify-center">
//           <div className="relative">
//             <Loader2 className="w-16 h-16 text-blue-800 animate-spin" />
//             <div className="absolute inset-0 bg-gradient-to-r from-blue-100/50 to-indigo-100/50 rounded-full blur-xl"></div>
//           </div>
//           <p className="mt-6 text-lg font-medium text-gray-700">Loading project details</p>
//           <p className="mt-2 text-sm text-gray-500">Fetching data from server...</p>
//         </div>
//       </Layout>
//     );
//   }
  
//   if (error && !project) {
//     return (
//       <Layout>
//         <div className="min-h-screen flex items-center justify-center px-4">
//           <div className="max-w-md w-full text-center">
//             <div className="inline-flex items-center justify-center w-20 h-20 bg-red-50 rounded-full mb-6">
//               <AlertCircle className="w-10 h-10 text-red-500" />
//             </div>
//             <h2 className="text-2xl font-bold text-gray-900 mb-3">Unable to Load Project</h2>
//             <p className="text-gray-600 mb-8">{error}</p>
//             <div className="flex flex-col sm:flex-row gap-3 justify-center">
//               <button
//                 onClick={() => navigate('/admin/projects')}
//                 className="px-6 py-3 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition-all duration-200 shadow-sm hover:shadow flex items-center justify-center"
//               >
//                 <ArrowLeft className="w-4 h-4 mr-2" /><br />
                
//               </button>
//               <button
//                 onClick={fetchProjectDetails}
//                 className="px-6 py-3 border border-gray-300 font-medium rounded-lg hover:bg-gray-50 transition-all duration-200 flex items-center justify-center"
//               >
//                 <RefreshCw className="w-4 h-4 mr-2" />
//                 Try Again
//               </button>
//             </div>
//           </div>
//         </div>
//       </Layout>
//     );
//   }
  
//   if (!project) {
//     return (
//       <Layout>
//         <div className="min-h-screen flex items-center justify-center px-4">
//           <div className="max-w-md w-full text-center">
//             <div className="inline-flex items-center justify-center w-20 h-20 bg-gray-50 rounded-full mb-6">
//               <AlertCircle className="w-10 h-10 text-gray-500" />
//             </div>
//             <h2 className="text-2xl font-bold text-gray-900 mb-3">Project Not Found</h2>
//             <p className="text-gray-600 mb-8">The project you're looking for doesn't exist or has been deleted.</p>
//             <button
//               onClick={() => navigate('/admin/projects')}
//               className="px-6 py-3 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition-all duration-200 shadow-sm hover:shadow flex items-center justify-center mx-auto"
//             >
//               <ArrowLeft className="w-4 h-4 mr-2" />
             
//             </button>
//           </div>
//         </div>
//       </Layout>
//     );
//   }
  
//   return (
//     <Layout>
//       <div className="min-h-screen bg-gray-50/50">
//         {/* Success Toast */}
//         {saveSuccess && (
//           <div className="fixed top-6 right-6 z-50 animate-slide-in">
//             <div className="bg-gradient-to-r from-green-500 to-emerald-600 text-white px-6 py-4 rounded-xl shadow-lg flex items-center">
//               <CheckCircle className="w-5 h-5 mr-3" />
//               <span className="font-medium">Changes saved successfully!</span>
//               <button
//                 onClick={() => setSaveSuccess(false)}
//                 className="ml-6 p-1 hover:bg-white/10 rounded-lg transition-colors"
//               >
//                 <X className="w-4 h-4" />
//               </button>
//             </div>
//           </div>
//         )}
        
//         {/* Header Section */}
//         <div className="bg-white border-b border-gray-200/80">
//           <div className="max-w-[1800px] mx-auto px-8 py-6">
//             <div className="flex items-center justify-between mb-8">
//               <div className="flex items-center space-x-4">
//                 <button
//                   onClick={() => navigate('/admin/projects')}
//                   className="group flex items-center text-gray-600 hover:text-gray-900 transition-all duration-200"
//                 >
//                   <div className="p-2 bg-gray-100 rounded-lg group-hover:bg-blue-50 group-hover:text-blue-600 transition-all duration-200">
//                     <ArrowLeft className="w-5 h-5" />
//                   </div>
//                 </button>
                
//                 <div className="h-8 w-px bg-gray-300"></div>
                
//                 <div>
//                   <div className="flex items-center space-x-3">
//                     <div>
//                       <h1 className="text-2xl font-bold text-gray-900">{project.projectName}</h1>
//                       <div className="flex items-center space-x-4 mt-2">
//                         <span className={`px-3 py-1 rounded-lg text-sm font-medium ${
//                           project.type === 'consultation' 
//                             ? 'bg-purple-50 text-purple-700 border border-purple-200' 
//                             : 'bg-blue-50 text-blue-700 border border-blue-200'
//                         }`}>
//                           {project.type === 'consultation' ? 'Consultation' : 'Purchase Order'}
//                         </span>
//                         <div className="flex items-center text-sm text-gray-600">
//                           <Clock className="w-4 h-4 mr-1.5" />
//                           <span>Created {formatDate(project.createdAt)}</span>
//                         </div>
//                         {project.reference && (
//                           <div className="text-sm text-gray-600">
//                             Ref: <span className="font-medium">{project.reference}</span>
//                           </div>
//                         )}
//                       </div>
//                     </div>
//                   </div>
//                 </div>
//               </div>
              
//               <div className="flex items-center space-x-3">
//                 <button
//                   onClick={handleSaveChanges}
//                   disabled={isSaving}
//                   className={`px-5 py-2 bg-blue-800 text-white rounded-3xl hover:from-blue-700 hover:to-blue-800 transition-all duration-200 flex items-center font-medium shadow-lg hover:shadow disabled:opacity-50 disabled:cursor-not-allowed group ${
//                     isSaving ? 'pr-4' : ''
//                   }`}
//                 >
//                   {isSaving ? (
//                     <>
//                       <Loader2 className="w-4 h-4 mr-2 animate-spin" />
//                       Saving...
//                     </>
//                   ) : (
//                     <>
//                       <Save className="w-4 h-4 mr-2 group-hover:scale-110 transition-transform" />
//                       Save Changes
//                     </>
//                   )}
//                 </button>

//               </div>
//             </div>
            
//             {/* Project Stats */}
//             <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
//               <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm hover:shadow transition-shadow duration-200">
//                 <div className="flex items-center justify-between mb-4">
//                   <div className="p-2.5 bg-blue-50 rounded-lg">
//                     <DollarSign className="w-5 h-5 text-blue-600" />
//                   </div>
//                   <div className="text-xs font-medium px-2 py-1 bg-blue-50 text-blue-700 rounded-full">
//                     Budget
//                   </div>
//                 </div>
//                 <div className="text-2xl font-bold text-gray-900">{formatCurrency(totalBudget)}</div>
//                 <div className="text-sm text-gray-600 mt-1">Total Project Value</div>
//               </div>
              
//               <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm hover:shadow transition-shadow duration-200">
//                 <div className="flex items-center justify-between mb-4">
//                   <div className="p-2.5 bg-emerald-50 rounded-lg">
//                     <Layers className="w-5 h-5 text-emerald-600" />
//                   </div>
//                   <div className="text-xs font-medium px-2 py-1 bg-emerald-50 text-emerald-700 rounded-full">
//                     {project.lots?.length || 0}
//                   </div>
//                 </div>
//                 <div className="text-2xl font-bold text-gray-900">{project.lots?.length || 0}</div>
//                 <div className="text-sm text-gray-600 mt-1">Procurement Lots</div>
//               </div>
              
//               <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm hover:shadow transition-shadow duration-200">
//                 <div className="flex items-center justify-between mb-4">
//                   <div className="p-2.5 bg-purple-50 rounded-lg">
//                     <Package className="w-5 h-5 text-purple-600" />
//                   </div>
//                   <div className="text-xs font-medium px-2 py-1 bg-purple-50 text-purple-700 rounded-full">
//                     {totalItems}
//                   </div>
//                 </div>
//                 <div className="text-2xl font-bold text-gray-900">{totalItems}</div>
//                 <div className="text-sm text-gray-600 mt-1">Total Items</div>
//               </div>
              
//               <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm hover:shadow transition-shadow duration-200">
//                 <div className="flex items-center justify-between mb-4">
//                   <div className="p-2.5 bg-amber-50 rounded-lg">
//                     <Calendar className="w-5 h-5 text-amber-600" />
//                   </div>
//                   <div className={`text-xs font-medium px-2 py-1 rounded-full ${
//                     daysRemaining > 30 ? 'bg-green-50 text-green-700' :
//                     daysRemaining > 7 ? 'bg-amber-50 text-amber-700' :
//                     'bg-red-50 text-red-700'
//                   }`}>
//                     {daysRemaining !== null ? `${daysRemaining}d left` : 'No deadline'}
//                   </div>
//                 </div>
//                 <div className="text-2xl font-bold text-gray-900">
//                   {project.deadline ? formatDate(project.deadline) : '—'}
//                 </div>
//                 <div className="text-sm text-gray-600 mt-1">Submission Deadline</div>
//               </div>
              
//               <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm hover:shadow transition-shadow duration-200">
//                 <div className="flex items-center justify-between mb-4">
//                   <div className="p-2.5 bg-indigo-50 rounded-lg">
//                     <BarChart3 className="w-5 h-5 text-indigo-600" />
//                   </div>
//                   <div className={`px-2.5 py-1 rounded-full text-xs font-medium ${
//                     project.status === 'draft' ? 'bg-gray-100 text-gray-800' :
//                     project.status === 'active' ? 'bg-green-100 text-green-800' :
//                     project.status === 'published' ? 'bg-blue-100 text-blue-800' :
//                     'bg-gray-100 text-gray-800'
//                   }`}>
//                     {project.status ? project.status.charAt(0).toUpperCase() + project.status.slice(1) : 'Draft'}
//                   </div>
//                 </div>
//                 <div className="text-2xl font-bold text-gray-900 capitalize">
//                   {project.status || 'draft'}
//                 </div>
//                 <div className="text-sm text-gray-600 mt-1">Project Status</div>
//               </div>
//             </div>
//           </div>
//         </div>
        
//         {/* Main Content */}
//         <div className="max-w-[1800px] mx-auto px-8 py-8">
//           {/* Toolbar */}
//           <div className="mb-8">
//             <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
//               <div>
//                 <h2 className="text-xl font-bold text-gray-900 mb-2">Procurement Lots</h2>

//               </div>
              
//               <div className="flex flex-col sm:flex-row gap-3">             
//                 <button
//                   onClick={() => setShowAddLotModal(true)}
//                   className="px-5 py-1.5 bg-blue-800 text-white rounded-3xl hover:from-blue-700 hover:to-blue-800 transition-all duration-200 flex items-center justify-center font-medium shadow-lg hover:shadow"
//                 >
//                   <Plus className="w-5 h-5 mr-2" />
//                   Add New Lot
//                 </button>
//               </div>
//             </div>
//           </div>
          
//           {/* Offline Mode Warning */}
//           {error && (
//             <div className="mb-6 p-4 bg-amber-50 border border-amber-200 rounded-xl">
//               <div className="flex items-start">
//                 <AlertCircle className="w-5 h-5 text-amber-600 mt-0.5 mr-3 flex-shrink-0" />
//                 <div>
//                   <p className="text-amber-800 font-medium">Working in Offline Mode</p>
//                   <p className="text-amber-700 text-sm mt-1">
//                     Unable to connect to the server. Changes are being saved locally and will sync when connection is restored.
//                   </p>
//                 </div>
//               </div>
//             </div>
//           )}
          
//           {/* Lots Section */}
//           <div className="space-y-4">
//             {!project.lots || project.lots.length === 0 ? (
//               <div className="bg-white rounded-xl border-2 border-dashed border-gray-300 p-12 text-center shadow-lg">
//                 <div className="inline-flex items-center justify-center w-20 h-20 bg-gray-50 rounded-full mb-6">
//                   <Layers className="w-10 h-10 text-gray-400" />
//                 </div>
//                 <h3 className="text-lg font-semibold text-gray-900 mb-2">No lots created yet</h3>
//                 <p className="text-gray-600 mb-6 max-w-md mx-auto">
//                   Create procurement lots to organize your items. Each lot represents a group of related items that suppliers can bid on.
//                 </p>
//                 <button
//                   onClick={() => setShowAddLotModal(true)}
//                   className="px-6 py-3 bg-gradient-to-r from-blue-600 to-blue-700 text-white font-medium rounded-lg hover:from-blue-700 hover:to-blue-800 transition-all duration-200 shadow-sm hover:shadow"
//                 >
//                   Create Your First Lot
//                 </button>
//               </div>
//             ) : (
//               project.lots.map((lot) => {
//                 const lotTotal = calculateLotTotal(lot);
//                 const isExpanded = expandedLots.has(lot.lotId);
//                 const itemCount = lot.items?.length || 0;
                
//                 return (
//                   <div 
//                     key={lot.lotId} 
//                     className="bg-white rounded-xl border border-gray-200 overflow-hidden shadow-sm hover:shadow transition-shadow duration-200"
//                   >
//                     {/* Lot Header */}
//                     <div 
//                       className="p-6 cursor-pointer hover:bg-gray-50/50 transition-colors duration-200"
//                       onClick={() => toggleLotExpansion(lot.lotId)}
//                     >
//                       <div className="flex items-center justify-between">
//                         <div className="flex items-center space-x-4">
//                           <div className="p-2.5 bg-gradient-to-br from-blue-50 to-blue-100 rounded-lg">
//                             <Layers className="w-6 h-6 text-blue-600" />
//                           </div>
//                           <div>
//                             <div className="flex items-center space-x-3">
//                               <h3 className="text-lg font-semibold text-gray-900">
//                                 Lot {lot.lotId}: {lot.lotName}
//                               </h3>
//                               <span className="px-2.5 py-1 bg-blue-50 text-blue-700 text-xs font-medium rounded-full">
//                                 {itemCount} {itemCount === 1 ? 'item' : 'items'}
//                               </span>
//                             </div>
//                             {lot.description && (
//                               <p className="text-gray-600 mt-1 text-sm">{lot.description}</p>
//                             )}
//                           </div>
//                         </div>
                        
//                         <div className="flex items-center space-x-4">
//                           <div className="text-right hidden sm:block">
//                             <div className="text-lg font-bold text-[#66940B]">{formatCurrency(lotTotal)}</div>
//                             <div className="text-sm text-gray-500">Lot total</div>
//                           </div>
                          
//                           <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors duration-200">
//                             {isExpanded ? (
//                               <ChevronUp className="w-5 h-5 text-gray-500" />
//                             ) : (
//                               <ChevronDown className="w-5 h-5 text-gray-500" />
//                             )}
//                           </button>
//                         </div>
//                       </div>
//                     </div>
                    
//                     {/* Lot Content */}
//                     {isExpanded && (
//                       <div className="border-t border-gray-200">
//                         <div className="p-6">
//                           {/* Items Table */}
//                           <div className="mb-6">
//                             <div className="flex items-center justify-between mb-4">
//                               <h4 className="font-medium text-gray-900">Items in this Lot</h4>
//                               <div className="flex items-center space-x-2">
//                                 <button
//                                   onClick={() => {
//                                     setSelectedLotId(lot.lotId);
//                                     setShowAddItemModal(true);
//                                   }}
//                                   className="px-4 py-1.5 bg-blue-800 text-white text-sm font-medium rounded-3xl hover:bg-blue-700 transition-all duration-200 flex items-center"
//                                 >
//                                   <Plus className="w-4 h-4 mr-2" />
//                                   Add Item
//                                 </button>
//                                 <button
//                                   onClick={() => handleDeleteLot(lot.lotId)}
//                                   className="px-4 py-1.5 border border-red-300 text-red-600 text-sm font-medium rounded-3xl hover:bg-red-50 transition-all duration-200 flex items-center"
//                                 >
//                                   <Trash2 className="w-4 h-4 mr-2" />
//                                   Delete Lot
//                                 </button>
//                               </div>
//                             </div>
                            
//                             {itemCount > 0 ? (
//                               <div className="overflow-hidden border border-gray-200 rounded-lg">
//                                 <table className="min-w-full divide-y divide-gray-200">
//                                   <thead className="bg-gray-50">
//                                     <tr>
//                                       <th className="px-6 py-3 text-left text-xs font-semibold text-gray-900 uppercase tracking-wider">
//                                         Item
//                                       </th>
//                                       <th className="px-6 py-3 text-left text-xs font-semibold text-gray-900 uppercase tracking-wider">
//                                         Quantity
//                                       </th>
//                                       <th className="px-6 py-3 text-left text-xs font-semibold text-gray-900 uppercase tracking-wider">
//                                         Unit Price
//                                       </th>
//                                       <th className="px-6 py-3 text-left text-xs font-semibold text-gray-900 uppercase tracking-wider">
//                                         Total Amount
//                                       </th>
//                                       <th className="px-6 py-3 text-left text-xs font-semibold text-gray-900 uppercase tracking-wider">
//                                         Actions
//                                       </th>
//                                     </tr>
//                                   </thead>
//                                   <tbody className="bg-white divide-y divide-gray-200">
//                                     {lot.items.map((item, itemIndex) => (
//                                       <tr key={itemIndex} className="hover:bg-gray-50/50 transition-colors">
//                                         <td className="px-6 py-4">
//                                           <div className="max-w-md">
//                                             <input
//                                               type="text"
//                                               value={item.designation || ''}
//                                               onChange={(e) => handleUpdateItem(lot.lotId, itemIndex, 'designation', e.target.value)}
//                                               className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-colors"
//                                               placeholder="Enter item description"
//                                             />
//                                             {item.specifications && (
//                                               <div className="mt-1">
//                                                 <span className="text-xs text-gray-500">{item.specifications}</span>
//                                               </div>
//                                             )}
//                                           </div>
//                                         </td>
//                                         <td className="px-6 py-4">
//                                           <div className="flex items-center space-x-2">
//                                             <input
//                                               type="number"
//                                               value={item.quantity || ''}
//                                               onChange={(e) => handleUpdateItem(lot.lotId, itemIndex, 'quantity', parseInt(e.target.value) || 0)}
//                                               className="w-20 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-colors"
//                                               placeholder="Qty"
//                                               min="0"
//                                             />
//                                             <span className="text-sm text-gray-600 w-16">{item.unit || 'unit'}</span>
//                                           </div>
//                                         </td>
//                                         <td className="px-6 py-4">
//                                           <div className="relative">
//                                             <input
//                                               type="number"
//                                               value={item.price || ''}
//                                               onChange={(e) => handleUpdateItem(lot.lotId, itemIndex, 'price', parseInt(e.target.value) || 0)}
//                                               className="w-32 pl-8 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-colors"
//                                               placeholder="0"
//                                               min="0"
//                                             />
//                                             <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500">DA</span>
//                                           </div>
//                                         </td>
//                                         <td className="px-6 py-4">
//                                           <div className="font-semibold text-gray-900">
//                                             {formatCurrency(item.montant || (item.quantity * item.price) || 0)}
//                                           </div>
//                                           <div className="text-xs text-gray-500 mt-1">
//                                             Auto-calculated
//                                           </div>
//                                         </td>
//                                         <td className="px-6 py-4">
//                                           <button
//                                             onClick={() => handleDeleteItem(lot.lotId, itemIndex)}
//                                             className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors duration-200"
//                                             title="Delete Item"
//                                           >
//                                             <Trash2 className="w-4 h-4" />
//                                           </button>
//                                         </td>
//                                       </tr>
//                                     ))}
//                                   </tbody>
//                                 </table>
//                               </div>
//                             ) : (
//                               <div className="text-center py-12 border-2 border-dashed border-gray-300 rounded-xl">
//                                 <Package className="mx-auto text-gray-300" size={40} />
//                                 <h4 className="text-lg font-medium text-gray-700 mt-4">No items in this lot</h4>
//                                 <p className="text-gray-500 mt-1">Add items to prepare this lot for procurement</p>
//                                 <button
//                                   onClick={() => {
//                                     setSelectedLotId(lot.lotId);
//                                     setShowAddItemModal(true);
//                                   }}
//                                   className="mt-6 px-5 py-2.5 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition-all duration-200 shadow-sm hover:shadow"
//                                 >
//                                   Add First Item
//                                 </button>
//                               </div>
//                             )}
//                           </div>
                          
//                           {/* Lot Summary */}
//                           {itemCount > 0 && (
//                             <div className="bg-gray-50 rounded-lg p-4">
//                               <div className="flex items-center justify-between">
//                                 <div className="flex items-center space-x-6">
//                                   <div className="text-sm text-gray-600">
//                                     <span className="font-medium">{itemCount}</span> items in this lot
//                                   </div>
//                                   <div className="text-sm text-gray-600">
//                                     Lot subtotal: <span className="font-semibold">{formatCurrency(lotTotal)}</span>
//                                   </div>
//                                 </div>
//                                 <div className="text-lg font-bold text-[#66940B]">
//                                   Lot Total: {formatCurrency(lotTotal)}
//                                 </div>
//                               </div>
//                             </div>
//                           )}
//                         </div>
//                       </div>
//                     )}
//                   </div>
//                 );
//               })
//             )}
//           </div>
          
//           {/* Action Footer */}
//             {project.lots && project.lots.length > 0 && project.type === 'consultation' && (
//             <div className="mt-8 pt-8 border-t border-gray-200">
//                 <div className={`rounded-xl border p-6 ${
//                 project.status === 'published' 
//                     ? 'bg-gradient-to-r from-green-50 to-emerald-50 border-green-200'
//                     : 'bg-gradient-to-r from-blue-50 to-indigo-50 border-blue-200'
//                 }`}>
//                 <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
//                     <div className="flex-1">
//                     <div className="flex items-center mb-3">
//                         <div className={`p-2 rounded-lg shadow-sm mr-3 ${
//                         project.status === 'published' 
//                             ? 'bg-green-100' 
//                             : 'bg-white'
//                         }`}>
//                         {project.status === 'published' ? (
//                             <CheckCircle className="w-5 h-5 text-green-600" />
//                         ) : (
//                             <FileCheck className="w-5 h-5 text-blue-600" />
//                         )}
//                         </div>
//                         <div>
//                         <h3 className="text-lg font-semibold text-gray-900">
//                             {project.status === 'published' 
//                             ? 'Consultation Published' 
//                             : 'Ready to Publish Consultation'
//                             }
//                         </h3>
//                         <p className="text-sm text-gray-600 mt-1">
//                             {project.status === 'published'
//                             ? 'This consultation is now visible to suppliers.'
//                             : 'Set timeline to publish this consultation to suppliers.'
//                             }
//                         </p>
//                         </div>
//                     </div>
                    
//                     {project.status === 'published' ? (
//                         <div className="mt-4">
//                         <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
//                             <div className="bg-white/80 p-3 rounded-lg border">
//                             <div className="flex items-center text-sm text-gray-700 mb-1">
//                                 <Calendar className="w-4 h-4 mr-2 text-blue-600" />
//                                 <span>Published On</span>
//                             </div>
//                             <div className="font-semibold text-gray-900">
//                                 {formatDate(project.publicationDate)}
//                             </div>
//                             </div>
                            
//                             <div className="bg-white/80 p-3 rounded-lg border">
//                             <div className="flex items-center text-sm text-gray-700 mb-1">
//                                 <Clock className="w-4 h-4 mr-2 text-amber-600" />
//                                 <span>Submission Deadline</span>
//                             </div>
//                             <div className="font-semibold text-gray-900">
//                                 {formatDate(project.submissionDeadline)}
//                             </div>
//                             </div>
                            
//                             <div className="bg-white/80 p-3 rounded-lg border">
//                             <div className="flex items-center text-sm text-gray-700 mb-1">
//                                 <Eye className="w-4 h-4 mr-2 text-purple-600" />
//                                 <span>Offers Open From</span>
//                             </div>
//                             <div className="font-semibold text-gray-900">
//                                 {formatDate(project.offersOpeningDate)}
//                             </div>
//                             </div>
//                         </div>
//                         </div>
//                     ) : (
//                         <div className="mt-4">
//                         <div className="flex items-center space-x-6">
//                             <div className={`flex items-center text-sm ${canPublishProject() ? 'text-green-700' : 'text-gray-500'}`}>
//                             {canPublishProject() ? (
//                                 <CheckCircle className="w-4 h-4 mr-2" />
//                             ) : (
//                                 <AlertCircle className="w-4 h-4 mr-2" />
//                             )}
//                             <span>{project.lots.length} lots ready</span>
//                             </div>
//                             <div className={`flex items-center text-sm ${canPublishProject() ? 'text-green-700' : 'text-gray-500'}`}>
//                             {canPublishProject() ? (
//                                 <CheckCircle className="w-4 h-4 mr-2" />
//                             ) : (
//                                 <AlertCircle className="w-4 h-4 mr-2" />
//                             )}
//                             <span>{totalItems} items total</span>
//                             </div>
//                         </div>
//                         </div>
//                     )}
//                     </div>
                    
//                     <div className="flex-shrink-0">
//                     {project.status === 'published' ? (
//                         <div className="flex flex-col sm:flex-row gap-3">
//                         <button
//                             onClick={handleUnpublish}
//                             disabled={isPublishing}
//                             className="px-5 py-2.5 border border-red-300 text-red-600 bg-white rounded-lg hover:bg-red-50 transition-all duration-200 flex items-center justify-center font-medium"
//                         >
//                             Unpublish
//                         </button>
//                         </div>
//                     ) : (
//                         <button
//                         onClick={() => setShowPublishModal(true)}
//                         disabled={!canPublishProject()}
//                         className={`px-5 py-2.5 bg-[#597325] text-white rounded-xl hover:from-emerald-600 hover:to-green-700 transition-all duration-200 flex items-center justify-center font-medium shadow-sm hover:shadow disabled:opacity-50 disabled:cursor-not-allowed`}
//                         >
//                         <Share2 className="w-4 h-4 mr-2" />
//                         Publish Consultation
//                         </button>
//                     )}
//                     </div>
//                 </div>
//                 </div>
//             </div>
//             )}
//             {project.lots && project.lots.length > 0 && project.type === 'bon_commande' && (
//             <div className="mt-8 pt-8 border-t border-gray-200">
//                 <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl border border-blue-200 p-6">
//                 <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
//                     <div>
//                     <div className="flex items-center mb-3">
//                         <div className="p-2 bg-white rounded-lg shadow-sm mr-3">
//                         <FileCheck className="w-5 h-5 text-blue-600" />
//                         </div>
//                         <div>
//                         <h3 className="text-lg font-semibold text-gray-900">Purchase Order Ready</h3>
//                         <p className="text-sm text-gray-600 mt-1">
//                             This is a direct purchase order. No supplier bidding required.
//                         </p>
//                         </div>
//                     </div>
                    
//                     <div className="flex items-center space-x-6 mt-4">
//                         <div className="flex items-center text-sm text-gray-700">
//                         <CheckCircle className="w-4 h-4 text-green-500 mr-2" />
//                         <span>{project.lots.length} lots configured</span>
//                         </div>
//                         <div className="flex items-center text-sm text-gray-700">
//                         <CheckCircle className="w-4 h-4 text-green-500 mr-2" />
//                         <span>{totalItems} items total</span>
//                         </div>
//                         <div className="flex items-center text-sm text-gray-700">
//                         <CheckCircle className="w-4 h-4 text-green-500 mr-2" />
//                         <span>Budget: {formatCurrency(totalBudget)}</span>
//                         </div>
//                     </div>
                    
//                     <div className="mt-4 p-3 bg-blue-50 rounded-lg">
//                         <p className="text-sm text-blue-700">
//                         <strong>Note:</strong> Purchase orders are sent directly to selected suppliers.
//                         No public consultation or bidding process required.
//                         </p>
//                     </div>
//                     </div>
                    
//                     <div className="flex flex-col sm:flex-row gap-3">
//                     <button
//                         onClick={() => alert('Send to supplier')}
//                         className="px-5 py-2.5 bg-blue-800 text-white rounded-xl hover:from-blue-700 hover:to-blue-800 transition-all duration-200 flex items-center justify-center font-medium shadow-sm hover:shadow"
//                     >
//                         <Share2 className="w-4 h-4 mr-2" />
//                         Send to Supplier
//                     </button>
//                     </div>
//                 </div>
//                 </div>
//             </div>
//             )}
//         </div>
//       </div>

//       <AddLotModal
//         isOpen={showAddLotModal}
//         onClose={() => {
//             console.log('Closing AddLotModal');
//             setShowAddLotModal(false);
//         }}
//         onSubmit={(lotData) => {
//             console.log('AddLotModal onSubmit called with:', lotData);
//             handleAddLot(lotData);
//         }}
//       />  
//       <AddItemModal
//         isOpen={showAddItemModal}
//         onClose={() => {
//           setShowAddItemModal(false);
//           setSelectedLotId(null);
//         }}
//         onSubmit={(itemData) => handleAddItem(selectedLotId, itemData)}
//         lotId={selectedLotId}
//       />
//       <PublishConsultationModal
//         isOpen={showPublishModal}
//         onClose={() => setShowPublishModal(false)}
//         onSubmit={handlePublishProject}
//         project={project}
//       />
      
//       <style jsx>{`
//         @keyframes slide-in {
//           from {
//             transform: translateX(100%);
//             opacity: 0;
//           }
//           to {
//             transform: translateX(0);
//             opacity: 1;
//           }
//         }
        
//         .animate-slide-in {
//           animation: slide-in 0.3s ease-out;
//         }
//       `}</style>
//     </Layout>
//   );
// };

// export default ProjectDetailsPage;









import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Layout from '../components/Layout.jsx';
import PublishConsultationModal from './components/PublishConsultationModal.jsx';
import AddLotModal   from './components/AddLotModal.jsx';
import AddItemModal  from './components/AddItemModal.jsx';
import api from '../../api/axios.js';
import {
  ArrowLeft, Plus, Edit2, Trash2, Save, Package, DollarSign,
  Layers, CheckCircle, Share2, AlertCircle, Loader2,
  ChevronDown, ChevronUp, Calendar, BarChart3, FileCheck,
  Clock, X, FlaskConical, ShieldCheck, Lock, RefreshCw,
  Zap, FileText, Send, ChevronRight
} from 'lucide-react';

/* ─── Font + Animation Styles ────────────────────────────────────────────── */
const FontStyle = () => (
  <style>{`
    @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;500&display=swap');
    .pdp { font-family:'Plus Jakarta Sans',sans-serif; }
    .mono { font-family:'JetBrains Mono',monospace; }

    @keyframes fadeUp   { from{opacity:0;transform:translateY(14px)} to{opacity:1;transform:translateY(0)} }
    @keyframes toastIn  { from{transform:translateX(110%);opacity:0} to{transform:translateX(0);opacity:1} }
    @keyframes spin     { to{transform:rotate(360deg)} }
    @keyframes shimmer  { 0%{background-position:-600px 0} 100%{background-position:600px 0} }

    .fade-up  { animation:fadeUp 0.42s cubic-bezier(.22,1,.36,1) both; }
    .toast-in { animation:toastIn 0.38s cubic-bezier(.34,1.56,.64,1) both; }
    .spin     { animation:spin 0.8s linear infinite; }

    .skel {
      background:linear-gradient(90deg,#f1f5f9 25%,#e9edf2 50%,#f1f5f9 75%);
      background-size:600px 100%;
      animation:shimmer 1.4s infinite;
      border-radius:8px;
    }

    .btn-blue {
      background:linear-gradient(135deg,#1d4ed8 0%,#2563eb 100%);
      transition:all .15s ease;
      box-shadow:0 1px 3px rgba(37,99,235,.3);
    }
    .btn-blue:hover:not(:disabled) {
      background:linear-gradient(135deg,#1e40af 0%,#1d4ed8 100%);
      box-shadow:0 6px 20px rgba(37,99,235,.4);
      transform:translateY(-1px);
    }
    .btn-blue:active:not(:disabled) { transform:translateY(0); box-shadow:0 1px 3px rgba(37,99,235,.3); }

    .btn-green {
      background:linear-gradient(135deg,#15803d 0%,#16a34a 100%);
      transition:all .15s ease;
      box-shadow:0 1px 3px rgba(22,163,74,.3);
    }
    .btn-green:hover:not(:disabled) {
      background:linear-gradient(135deg,#166534 0%,#15803d 100%);
      box-shadow:0 6px 20px rgba(22,163,74,.4);
      transform:translateY(-1px);
    }
    .btn-green:active:not(:disabled)  { transform:translateY(0); }

    .card { transition:box-shadow .2s, border-color .2s; }
    .card:hover { box-shadow:0 4px 24px rgba(15,23,42,.07); }

    .infield:focus { border-color:#3b82f6; box-shadow:0 0 0 3px rgba(59,130,246,.12); }
    .ta:focus      { border-color:#3b82f6; box-shadow:0 0 0 3px rgba(59,130,246,.12); outline:none; }
  `}</style>
);

/* ─── Utilities ──────────────────────────────────────────────────────────── */
const fmtMoney = n => n ? new Intl.NumberFormat('fr-DZ').format(n) + ' DA' : '0 DA';
const fmtDate  = d => d ? new Date(d).toLocaleDateString('en-GB',{day:'2-digit',month:'short',year:'numeric'}) : '—';

/* ─── Step Progress Tracker ─────────────────────────────────────────────── */
const STEPS = [
  { label:'Lots & Items', icon:Layers      },
  { label:'Admin Info',   icon:ShieldCheck },
  { label:'Tech Docs',    icon:FlaskConical},
  { label:'Publish',      icon:Send        },
];

const StepTracker = ({ done }) => (
  <div className="flex items-start justify-center gap-0 w-full max-w-lg mx-auto">
    {STEPS.map((step, i) => {
      const Icon    = step.icon;
      const isDone  = done[i];
      const isNext  = !isDone && (i === 0 || done[i-1]);
      const isLast  = i === STEPS.length - 1;
      return (
        <React.Fragment key={i}>
          <div className="flex flex-col items-center gap-1.5">
            <div className={`w-10 h-10 rounded-2xl flex items-center justify-center border-2 transition-all duration-300
              ${isDone  ? 'bg-emerald-500 border-emerald-500 shadow-lg shadow-emerald-200'
              : isNext  ? 'bg-blue-600 border-blue-600 shadow-lg shadow-blue-200 ring-4 ring-blue-100'
              :            'bg-white border-slate-200'}`}>
              {isDone
                ? <CheckCircle className="w-5 h-5 text-white" />
                : <Icon className={`w-4 h-4 ${isNext ? 'text-white' : 'text-slate-300'}`} />}
            </div>
            <span className={`text-[10px] font-bold whitespace-nowrap
              ${isDone ? 'text-emerald-600' : isNext ? 'text-blue-600' : 'text-slate-300'}`}>
              {step.label}
            </span>
          </div>
          {!isLast && (
            <div className={`h-0.5 w-16 mt-5 rounded-full transition-all duration-500 mx-1
              ${done[i] ? 'bg-emerald-400' : 'bg-slate-200'}`} />
          )}
        </React.Fragment>
      );
    })}
  </div>
);

/* ─── Stat Card ──────────────────────────────────────────────────────────── */
const StatCard = ({ icon:Icon, label, value, accent }) => {
  const map = {
    blue:    ['bg-blue-50',    'text-blue-600'   ],
    emerald: ['bg-emerald-50', 'text-emerald-600'],
    violet:  ['bg-violet-50',  'text-violet-600' ],
    amber:   ['bg-amber-50',   'text-amber-500'  ],
  };
  const [bg, text] = map[accent] ?? map.blue;
  return (
    <div className="card bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
      <div className={`w-10 h-10 ${bg} rounded-xl flex items-center justify-center mb-3`}>
        <Icon className={`w-5 h-5 ${text}`} />
      </div>
      <p className="text-2xl font-black text-slate-900 leading-none">{value}</p>
      <p className="text-xs font-semibold text-slate-400 mt-1.5">{label}</p>
    </div>
  );
};

/* ─── Admin Info Section (inline editable) ───────────────────────────────── */
const ADMIN_FIELDS = [
  { name:'legalClauses',         label:'Legal Clauses',         rows:4, req:true,  span:true,  ph:'Applicable legal clauses, regulatory references, contractual obligations…' },
  { name:'procurementMethod',    label:'Procurement Method',    rows:2, req:true,  span:false, ph:'e.g., Open competitive tender, Restricted tender, Direct agreement…' },
  { name:'paymentMethod',        label:'Payment Method',        rows:2, req:true,  span:false, ph:'e.g., 30% advance on contract signature, balance on delivery…' },
  { name:'performanceGuarantee', label:'Performance Guarantee', rows:2, req:false, span:false, ph:'e.g., 5% of contract value, valid 12 months from delivery…' },
  { name:'delayPenalties',       label:'Delay Penalties',       rows:2, req:false, span:false, ph:'e.g., 1‰ per calendar day of delay, capped at 10%…' },
];

const EMPTY_ADMIN = { legalClauses:'', procurementMethod:'', paymentMethod:'', performanceGuarantee:'', delayPenalties:'' };

const AdminInfoSection = ({ adminInfo, onSave }) => {
  const isDone = adminInfo?.isCompleted;
  const [open,    setOpen]    = useState(true);
  const [editing, setEditing] = useState(!isDone);
  const [saving,  setSaving]  = useState(false);
  const [err,     setErr]     = useState('');
  const [form,    setForm]    = useState({ ...EMPTY_ADMIN });

  useEffect(() => {
    setForm({
      legalClauses:         adminInfo?.legalClauses         ?? '',
      procurementMethod:    adminInfo?.procurementMethod    ?? '',
      paymentMethod:        adminInfo?.paymentMethod        ?? '',
      performanceGuarantee: adminInfo?.performanceGuarantee ?? '',
      delayPenalties:       adminInfo?.delayPenalties       ?? '',
    });
    if (adminInfo?.isCompleted) setEditing(false);
  }, [adminInfo]);

  const filled   = ADMIN_FIELDS.filter(f => form[f.name]?.trim()).length;
  const onChange = e => { setForm(p => ({ ...p, [e.target.name]:e.target.value })); setErr(''); };

  const onSubmit = async e => {
    e.preventDefault();
    const missing = ADMIN_FIELDS.filter(f => f.req && !form[f.name]?.trim());
    if (missing.length) { setErr(`Required: ${missing.map(f=>f.label).join(', ')}`); return; }
    setSaving(true); setErr('');
    try { await onSave(form); setEditing(false); }
    catch(e) { setErr(e.message||'Save failed.'); }
    finally { setSaving(false); }
  };

  return (
    <div className={`rounded-2xl overflow-hidden border shadow-sm
      ${isDone && !editing ? 'border-blue-100' : 'border-blue-300'}`}>

      {/* header band */}
      <div className={`px-5 py-4
        ${isDone && !editing
          ? 'bg-gradient-to-r from-blue-600 to-blue-700'
          : 'bg-gradient-to-r from-blue-800 to-indigo-800'}`}>
        <div className="flex items-center justify-between">
          <button type="button" onClick={()=>setOpen(o=>!o)} className="flex items-center gap-3 flex-1 text-left">
            <div className="w-9 h-9 bg-white/20 rounded-xl flex items-center justify-center">
              <ShieldCheck className="w-4 h-4 text-white" />
            </div>
            <div>
              <p className="text-sm font-bold text-white">Admin Info — Legal &amp; Procurement</p>
              <p className="text-xs text-blue-200 mt-0.5">
                {editing ? `${filled}/${ADMIN_FIELDS.length} fields filled`
                  : isDone ? 'Saved · click Edit to update'
                  : 'Required before publishing'}
              </p>
            </div>
          </button>
          <div className="flex items-center gap-2">
            {isDone && !editing
              ? <span className="flex items-center gap-1 text-[11px] font-bold text-emerald-700 bg-emerald-100 px-2.5 py-1 rounded-full"><CheckCircle className="w-3 h-3"/>Saved</span>
              : <span className="flex items-center gap-1 text-[11px] font-bold text-white/70 bg-white/15 px-2.5 py-1 rounded-full"><Clock className="w-3 h-3"/>{editing?'Editing':'Pending'}</span>
            }
            {isDone && !editing && (
              <button onClick={()=>setEditing(true)} className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-blue-700 bg-white hover:bg-blue-50 rounded-lg transition-colors">
                <Edit2 className="w-3 h-3"/>Edit
              </button>
            )}
            <button onClick={()=>setOpen(o=>!o)} className="p-1.5 hover:bg-white/15 rounded-lg transition-colors">
              {open ? <ChevronUp className="w-4 h-4 text-white/60"/> : <ChevronDown className="w-4 h-4 text-white/60"/>}
            </button>
          </div>
        </div>

        {/* field fill progress */}
        {editing && (
          <div className="mt-3 flex gap-1">
            {ADMIN_FIELDS.map(f => (
              <div key={f.name} className={`flex-1 h-1 rounded-full transition-all duration-300
                ${form[f.name]?.trim() ? 'bg-emerald-400' : 'bg-white/20'}`} />
            ))}
          </div>
        )}
      </div>

      {/* body */}
      {open && (
        <div className="bg-white">
          {editing ? (
            <form onSubmit={onSubmit} className="p-5">
              {err && (
                <div className="flex gap-2.5 p-3.5 bg-red-50 border border-red-200 rounded-xl text-sm text-red-700 mb-4">
                  <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5"/>{err}
                </div>
              )}
              <div className="grid grid-cols-2 gap-4">
                {ADMIN_FIELDS.map(f => (
                  <div key={f.name} className={f.span ? 'col-span-2' : 'col-span-1'}>
                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1.5">
                      {f.label}{f.req && <span className="text-red-400 ml-1">*</span>}
                    </label>
                    <textarea
                      name={f.name} value={form[f.name]} onChange={onChange}
                      rows={f.rows} placeholder={f.ph} disabled={saving}
                      className="ta w-full px-3.5 py-3 text-sm border border-slate-200 rounded-xl resize-none
                        bg-slate-50 hover:bg-white hover:border-slate-300 focus:bg-white
                        placeholder-slate-300 disabled:opacity-60 transition-all"
                    />
                  </div>
                ))}
              </div>
              <div className="flex items-center justify-between pt-4 mt-1 border-t border-slate-100">
                <p className="text-[11px] text-slate-400"><span className="text-red-400">*</span> Required fields</p>
                <div className="flex gap-2">
                  {isDone && (
                    <button type="button" onClick={()=>{setEditing(false);setErr('');}} disabled={saving}
                      className="px-4 py-2 text-sm font-bold text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors disabled:opacity-50">
                      Cancel
                    </button>
                  )}
                  <button type="submit" disabled={saving}
                    className="btn-blue flex items-center gap-2 px-5 py-2 text-sm font-bold text-white rounded-xl disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none disabled:shadow-none">
                    {saving ? <><Loader2 className="w-4 h-4 spin"/>Saving…</> : <><Save className="w-4 h-4"/>Save</>}
                  </button>
                </div>
              </div>
            </form>
          ) : (
            <div className="p-5">
              <div className="grid grid-cols-2 gap-3">
                {ADMIN_FIELDS.map(f => (
                  <div key={f.name} className={`${f.span?'col-span-2':'col-span-1'} p-3.5 bg-slate-50 rounded-xl border border-slate-100`}>
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1.5">{f.label}</p>
                    <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-wrap">
                      {form[f.name]?.trim() || <span className="text-slate-300 italic text-xs">Not provided</span>}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

/* ─── Technical Docs Panel (read-only for admin) ─────────────────────────── */
const TECH_FIELDS = [
  { key:'quantitativeBill',  label:'Quantitative Bill', span:false },
  { key:'descriptiveBill',   label:'Descriptive Bill',  span:false },
  { key:'selectionCriteria', label:'Selection Criteria', span:true  },
  { key:'duration',          label:'Execution Duration', span:false },
];

const TechnicalDocsPanel = ({ technicalDocs }) => {
  const [open, setOpen] = useState(true);
  const isDone = technicalDocs?.isCompleted;

  return (
    <div className={`rounded-2xl overflow-hidden border shadow-sm
      ${isDone ? 'border-teal-100' : 'border-amber-200'}`}>
      <button type="button" onClick={()=>setOpen(o=>!o)}
        className={`w-full flex items-center justify-between px-5 py-4 transition-colors
          ${isDone
            ? 'bg-gradient-to-r from-teal-600 to-emerald-600 hover:from-teal-700 hover:to-emerald-700'
            : 'bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600'}`}>
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 bg-white/20 rounded-xl flex items-center justify-center">
            <FlaskConical className="w-4 h-4 text-white"/>
          </div>
          <div className="text-left">
            <p className="text-sm font-bold text-white">Technical Documentation</p>
            <p className="text-xs text-white/70 mt-0.5">
              {isDone ? 'Submitted by Technical Office · read-only' : 'Awaiting Technical Office'}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2.5">
          {isDone
            ? <span className="flex items-center gap-1 text-[11px] font-bold text-emerald-700 bg-emerald-100 px-2.5 py-1 rounded-full"><CheckCircle className="w-3 h-3"/>Done</span>
            : <span className="flex items-center gap-1 text-[11px] font-bold text-white/70 bg-white/20 px-2.5 py-1 rounded-full"><Clock className="w-3 h-3"/>Pending</span>
          }
          {open ? <ChevronUp className="w-4 h-4 text-white/60"/> : <ChevronDown className="w-4 h-4 text-white/60"/>}
        </div>
      </button>

      {open && (
        <div className="bg-white p-5">
          {isDone ? (
            <div className="grid grid-cols-2 gap-3">
              {TECH_FIELDS.map(f => (
                <div key={f.key} className={`${f.span?'col-span-2':'col-span-1'} p-3.5 bg-slate-50 rounded-xl border border-slate-100`}>
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1.5">{f.label}</p>
                  <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-wrap">
                    {technicalDocs?.[f.key]?.trim() || <span className="text-slate-300 italic text-xs">—</span>}
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center py-8 text-center">
              <div className="w-14 h-14 bg-amber-50 rounded-2xl flex items-center justify-center mb-3">
                <Lock className="w-6 h-6 text-amber-400"/>
              </div>
              <p className="text-sm font-bold text-slate-700 mb-1">Waiting for Technical Office</p>
              <p className="text-xs text-slate-400 max-w-[220px] leading-relaxed">
                Log in at <span className="font-mono text-slate-500 bg-slate-100 px-1 py-0.5 rounded">/technical</span> to submit this section.
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

/* ─── Lot Card ───────────────────────────────────────────────────────────── */
const LotCard = ({ lot, expanded, onToggle, onAddItem, onDeleteLot, onUpdateItem, onDeleteItem }) => {
  const itemCount = lot.items?.length ?? 0;
  const lotTotal  = lot.items?.reduce((s,i) => s + (i.montant ?? 0), 0) ?? 0;

  return (
    <div className={`card rounded-2xl border bg-white overflow-hidden
      ${expanded ? 'border-slate-700 shadow-lg' : 'border-slate-200 shadow-sm'}`}>

      {/* lot header */}
      <div onClick={onToggle}
        className={`flex items-center justify-between px-5 py-4 cursor-pointer select-none transition-colors
          ${expanded ? 'bg-slate-800 hover:bg-slate-700' : 'bg-white hover:bg-slate-50'}`}>
        <div className="flex items-center gap-3">
          <div className={`w-9 h-9 rounded-xl flex items-center justify-center text-sm font-black
            ${expanded ? 'bg-white/15 text-white' : 'bg-blue-600 text-white'}`}>
            {lot.lotId}
          </div>
          <div>
            <p className={`text-sm font-bold ${expanded?'text-white':'text-slate-800'}`}>{lot.lotName}</p>
            <div className="flex items-center gap-3 mt-0.5">
              <span className={`text-xs ${expanded?'text-slate-400':'text-slate-500'}`}>
                {itemCount} item{itemCount!==1?'s':''}
              </span>
              {lotTotal > 0 && (
                <span className={`text-xs font-bold mono ${expanded?'text-emerald-300':'text-emerald-700'}`}>
                  {fmtMoney(lotTotal)}
                </span>
              )}
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2" onClick={e=>e.stopPropagation()}>
          <button onClick={onAddItem}
            className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-xl transition-colors
              ${expanded ? 'bg-white/15 text-white hover:bg-white/25' : 'bg-blue-50 text-blue-700 hover:bg-blue-100 border border-blue-200'}`}>
            <Plus className="w-3.5 h-3.5"/>Add Item
          </button>
          <button onClick={onDeleteLot}
            className={`p-2 rounded-xl transition-colors ${expanded?'hover:bg-white/10 text-red-300':'hover:bg-red-50 text-red-400'}`}>
            <Trash2 className="w-4 h-4"/>
          </button>
          <button onClick={onToggle}
            className={`${expanded?'text-white/60':'text-slate-400'}`}>
            {expanded ? <ChevronUp className="w-5 h-5"/> : <ChevronDown className="w-5 h-5"/>}
          </button>
        </div>
      </div>

      {/* items table */}
      {expanded && (
        <div className="p-4">
          {itemCount > 0 ? (
            <>
              {/* header row */}
              <div className="grid grid-cols-12 gap-3 px-3 pb-2 mb-1">
                {['Designation','Qty','Unit Price (DA)','Total',''].map((h,i) => (
                  <div key={h} className={`text-[10px] font-black text-slate-400 uppercase tracking-widest
                    ${i===0?'col-span-5':i===1?'col-span-2':i===2?'col-span-2':i===3?'col-span-2':'col-span-1'}`}>
                    {h}
                  </div>
                ))}
              </div>

              <div className="space-y-1.5">
                {lot.items.map((item, idx) => (
                  <div key={idx}
                    className="grid grid-cols-12 gap-3 items-center px-3 py-3 rounded-xl bg-slate-50 hover:bg-blue-50/50 border border-transparent hover:border-blue-100 transition-all group">
                    <div className="col-span-5">
                      <input type="text" value={item.designation||''} placeholder="Item description"
                        onChange={e=>onUpdateItem(lot.lotId,idx,'designation',e.target.value)}
                        className="infield w-full text-sm text-slate-800 bg-transparent border-b border-transparent focus:border-blue-400 outline-none py-0.5 transition-colors placeholder-slate-300 font-medium"
                      />
                    </div>
                    <div className="col-span-2">
                      <input type="number" value={item.quantity||''} min="0" placeholder="0"
                        onChange={e=>onUpdateItem(lot.lotId,idx,'quantity',parseInt(e.target.value)||0)}
                        className="infield w-20 text-sm text-center text-slate-700 bg-white border border-slate-200 rounded-lg px-2 py-1.5 focus:outline-none transition-all"
                      />
                    </div>
                    <div className="col-span-2">
                      <input type="number" value={item.price||''} min="0" placeholder="0"
                        onChange={e=>onUpdateItem(lot.lotId,idx,'price',parseInt(e.target.value)||0)}
                        className="infield w-28 text-sm text-slate-700 bg-white border border-slate-200 rounded-lg px-2 py-1.5 focus:outline-none transition-all"
                      />
                    </div>
                    <div className="col-span-2">
                      <span className="text-sm font-black text-emerald-700 mono">
                        {fmtMoney(item.montant||(item.quantity*item.price)||0)}
                      </span>
                    </div>
                    <div className="col-span-1 flex justify-end opacity-0 group-hover:opacity-100 transition-opacity">
                      <button onClick={()=>onDeleteItem(lot.lotId,idx)}
                        className="p-1.5 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors">
                        <Trash2 className="w-3.5 h-3.5"/>
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {/* lot footer */}
              <div className="flex items-center justify-between mt-4 pt-3 border-t border-slate-100">
                <span className="text-xs font-semibold text-slate-400">{itemCount} item{itemCount!==1?'s':''}</span>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-slate-400">Lot Total</span>
                  <span className="text-base font-black text-slate-800 mono">{fmtMoney(lotTotal)}</span>
                </div>
              </div>
            </>
          ) : (
            <div className="flex flex-col items-center py-10 text-center">
              <div className="w-12 h-12 bg-slate-100 rounded-2xl flex items-center justify-center mb-3">
                <Package className="w-5 h-5 text-slate-400"/>
              </div>
              <p className="text-sm font-bold text-slate-600 mb-1">No items yet</p>
              <p className="text-xs text-slate-400 mb-4">Add items to prepare this lot</p>
              <button onClick={onAddItem}
                className="btn-blue flex items-center gap-2 px-5 py-2 text-sm font-bold text-white rounded-xl">
                <Plus className="w-4 h-4"/>Add First Item
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

/* ─── Readiness Row ──────────────────────────────────────────────────────── */
const ReadinessRow = ({ ok, label, sub }) => (
  <div className={`flex items-center justify-between p-3.5 rounded-xl border transition-all
    ${ok ? 'bg-emerald-50 border-emerald-200' : 'bg-slate-50 border-slate-200'}`}>
    <div className="flex items-center gap-3">
      <div className={`w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0
        ${ok ? 'bg-emerald-500' : 'bg-slate-200'}`}>
        {ok
          ? <CheckCircle className="w-3.5 h-3.5 text-white"/>
          : <div className="w-2 h-2 bg-slate-400 rounded-full"/>}
      </div>
      <div>
        <p className={`text-sm font-bold ${ok?'text-emerald-800':'text-slate-600'}`}>{label}</p>
        {sub && <p className={`text-xs ${ok?'text-emerald-500':'text-slate-400'}`}>{sub}</p>}
      </div>
    </div>
  </div>
);

/* ─── Toast ──────────────────────────────────────────────────────────────── */
const Toast = ({ msg, type, onClose }) => (
  <div className={`toast-in fixed top-5 right-5 z-[200] flex items-center gap-3 px-5 py-3.5 rounded-2xl shadow-2xl
    ${type==='error' ? 'bg-red-600' : 'bg-emerald-600'} text-white`}>
    {type==='error'
      ? <AlertCircle className="w-5 h-5 flex-shrink-0"/>
      : <CheckCircle className="w-5 h-5 flex-shrink-0"/>}
    <span className="text-sm font-bold">{msg}</span>
    <button onClick={onClose} className="ml-2 p-1 hover:bg-white/20 rounded-lg transition-colors"><X className="w-4 h-4"/></button>
  </div>
);

/* ═══════════════════════════════════════════════════════════════════════════
   MAIN PAGE COMPONENT
═══════════════════════════════════════════════════════════════════════════ */

const ProjectDetailsPage = () => {
  const { id }   = useParams();
  const navigate = useNavigate();

  const [project,          setProject]          = useState(null);
  const [loading,          setLoading]          = useState(true);
  const [error,            setError]            = useState('');
  const [showAddLotModal,  setShowAddLotModal]  = useState(false);
  const [showAddItemModal, setShowAddItemModal] = useState(false);
  const [selectedLotId,    setSelectedLotId]    = useState(null);
  const [isSaving,         setIsSaving]         = useState(false);
  const [expandedLots,     setExpandedLots]     = useState(new Set());
  const [isPublishing,     setIsPublishing]     = useState(false);
  const [showPublishModal, setShowPublishModal] = useState(false);
  const [toast,            setToast]            = useState(null);

  const showToast = (msg, type='success') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3500);
  };

  /* fetch */
  const fetchProject = useCallback(async () => {
    try {
      setLoading(true); setError('');
      const res = await api.get(`/projects/${id}`);
      if (res.data.status === 'success') {
        const p = res.data.data.project;
        setProject(p);
        if (p.lots?.length > 0) setExpandedLots(new Set([p.lots[0].lotId]));
      } else { setError(res.data.message || 'Failed to load'); }
    } catch(e) { setError(e.response?.data?.message || 'Server error'); }
    finally { setLoading(false); }
  }, [id]);

  useEffect(() => { fetchProject(); }, [fetchProject]);

  /* lot / item ops */
  const toggleLot = lotId => setExpandedLots(prev => {
    const n = new Set(prev); n.has(lotId) ? n.delete(lotId) : n.add(lotId); return n;
  });

  const handleAddLot = async lotData => {
    setIsSaving(true);
    try {
      const res = await api.post(`/projects/${id}/lots`, { lotName:lotData.name });
      if (res.data.status==='success') { setProject(res.data.data.project); showToast('Lot added'); }
    } catch {
      const copy = JSON.parse(JSON.stringify(project));
      const newId = Math.max(0,...(copy.lots||[]).map(l=>l.lotId)) + 1;
      copy.lots = [...(copy.lots||[]), { lotId:newId, lotName:lotData.name, items:[] }];
      setProject(copy); setExpandedLots(p=>new Set([...p,newId]));
    } finally { setIsSaving(false); }
  };

  const handleAddItem = async (lotId, itemData) => {
    setIsSaving(true);
    try {
      const res = await api.post(`/projects/${id}/items`, { lotId, ...itemData });
      if (res.data.status==='success') { setProject(res.data.data.project); setShowAddItemModal(false); showToast('Item added'); }
    } catch {
      const lots = project?.lots?.map(l => l.lotId!==lotId ? l : {
        ...l, items:[...(l.items||[]), { ...itemData, numLot:lotId, montant:itemData.quantity*itemData.price }]
      }) || [];
      setProject({...project,lots}); setShowAddItemModal(false);
    } finally { setIsSaving(false); }
  };

  const handleUpdateItem = (lotId, idx, field, value) => {
    const lots = project.lots.map(l => {
      if (l.lotId!==lotId) return l;
      const items = l.items.map((it,i) => {
        if (i!==idx) return it;
        const u = {...it,[field]:value};
        if (field==='quantity'||field==='price') u.montant = u.quantity*u.price;
        return u;
      });
      return {...l,items};
    });
    setProject({...project,lots});
  };

  const handleDeleteItem = (lotId, idx) => {
    if (!window.confirm('Delete this item?')) return;
    const lots = project.lots.map(l => l.lotId!==lotId ? l : {...l,items:l.items.filter((_,i)=>i!==idx)});
    setProject({...project,lots});
  };

  const handleDeleteLot = lotId => {
    if (!window.confirm('Delete this lot and all its items?')) return;
    setProject({...project,lots:project.lots.filter(l=>l.lotId!==lotId)});
  };

  const handleSaveChanges = async () => {
    setIsSaving(true);
    try {
      const res = await api.put(`/projects/${id}`, { projectName:project.projectName, type:project.type, lots:project.lots });
      if (res.data.status==='success') showToast('Changes saved');
    } catch { showToast('Saved locally','success'); }
    finally { setIsSaving(false); }
  };

  const handleSaveAdminInfo = async formData => {
    const res = await api.put(`/projects/${id}/admin-info`, formData);
    if (res.data.project) { setProject(res.data.project); showToast('Admin info saved'); }
    else throw new Error(res.data.message||'Save failed');
  };

  const handlePublish = async publishData => {
    setIsPublishing(true);
    try {
      const res = await api.put(`/projects/${id}/publish`, publishData);
      if (res.data.status==='success') {
        setProject(res.data.data.project); setShowPublishModal(false);
        showToast('Consultation published! Suppliers can now submit offers.');
        await fetchProject();
      } else showToast(res.data.message||'Publish failed','error');
    } catch(e) { showToast(e.response?.data?.message||'Publish failed','error'); }
    finally { setIsPublishing(false); }
  };

  const handleUnpublish = async () => {
    if (!window.confirm('Unpublish this consultation?')) return;
    setIsPublishing(true);
    try {
      const res = await api.put(`/projects/${id}/unpublish`);
      if (res.data.status==='success') { setProject(res.data.data.project); showToast('Unpublished'); await fetchProject(); }
    } catch(e) { showToast(e.response?.data?.message||'Failed','error'); }
    finally { setIsPublishing(false); }
  };

  /* derived values */
  const totalBudget = project?.lots?.reduce((s,l)=>s+(l.items?.reduce((ss,i)=>ss+(i.montant??0),0)??0),0)??0;
  const totalItems  = project?.lots?.reduce((s,l)=>s+(l.items?.length??0),0)??0;
  const totalLots   = project?.lots?.length??0;

  const rd = {
    lotsOk:    totalLots > 0 && (project?.lots?.every(l=>l.items?.length>0)??false),
    adminOk:   project?.adminInfo?.isCompleted    === true,
    techOk:    project?.technicalDocs?.isCompleted === true,
    published: project?.status === 'published',
  };
  const canPublish      = rd.lotsOk && rd.adminOk && rd.techOk;
  const isConsultation  = project?.type === 'consultation';
  const isPublished     = project?.status === 'published';

  const stepsDone = [rd.lotsOk, rd.adminOk, rd.techOk, rd.published];

  /* ── loading screen ── */
  if (loading) return (
    <Layout>
      <FontStyle/>
      <div className="pdp min-h-screen bg-slate-50 flex flex-col items-center justify-center gap-3">
        <div className="w-12 h-12 border-4 border-slate-200 border-t-blue-600 rounded-full spin"/>
        <p className="text-sm font-bold text-slate-400">Loading project…</p>
      </div>
    </Layout>
  );

  if (!project) return (
    <Layout>
      <FontStyle/>
      <div className="pdp min-h-screen bg-slate-50 flex items-center justify-center p-6">
        <div className="max-w-sm w-full bg-white rounded-3xl border border-slate-200 p-8 text-center shadow-sm">
          <div className="w-14 h-14 bg-red-50 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <AlertCircle className="w-7 h-7 text-red-500"/>
          </div>
          <h2 className="text-lg font-black text-slate-800 mb-2">Project Not Found</h2>
          <p className="text-sm text-slate-500 mb-6">{error||'This project may have been deleted.'}</p>
          <button onClick={()=>navigate('/admin/projects')}
            className="btn-blue w-full flex items-center justify-center gap-2 py-3 text-sm font-bold text-white rounded-2xl">
            <ArrowLeft className="w-4 h-4"/>Back to Projects
          </button>
        </div>
      </div>
    </Layout>
  );

  /* ── MAIN RENDER ── */
  return (
    <Layout>
      <FontStyle/>
      <div className="pdp min-h-screen bg-slate-50">

        {toast && <Toast msg={toast.msg} type={toast.type} onClose={()=>setToast(null)}/>}

        {/* ════ Sticky Top Bar ════ */}
        <div className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200 shadow-sm">
          <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3 min-w-0 flex-1">
              <button onClick={()=>navigate('/admin/projects')}
                className="p-2 hover:bg-slate-100 rounded-xl transition-colors flex-shrink-0">
                <ArrowLeft className="w-5 h-5 text-slate-600"/>
              </button>
              <div className="w-px h-6 bg-slate-200 flex-shrink-0"/>
              <div className="min-w-0">
                <h1 className="text-sm font-black text-slate-900 truncate leading-tight">{project.projectName}</h1>
                <div className="flex items-center gap-1.5 mt-0.5">
                  <span className={`text-[10px] font-black px-2 py-0.5 rounded-full
                    ${isConsultation?'bg-violet-100 text-violet-700':'bg-blue-100 text-blue-700'}`}>
                    {isConsultation?'CONSULTATION':'PURCHASE ORDER'}
                  </span>
                  <span className={`text-[10px] font-black px-2 py-0.5 rounded-full
                    ${isPublished?'bg-emerald-100 text-emerald-700':'bg-amber-100 text-amber-600'}`}>
                    {(project.status||'draft').toUpperCase()}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 flex-shrink-0">
              <button onClick={handleSaveChanges} disabled={isSaving}
                className="flex items-center gap-2 px-4 py-2 text-sm font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors disabled:opacity-50">
                {isSaving ? <><Loader2 className="w-4 h-4 spin"/>Saving…</> : <><Save className="w-4 h-4"/>Save Changes</>}
              </button>
              {isConsultation && !isPublished && (
                <button onClick={()=>setShowPublishModal(true)} disabled={!canPublish||isPublishing}
                  className="btn-green flex items-center gap-2 px-5 py-2 text-sm font-black text-white rounded-xl disabled:opacity-40 disabled:cursor-not-allowed disabled:transform-none disabled:shadow-none">
                  <Send className="w-4 h-4"/>Publish
                </button>
              )}
              {isConsultation && isPublished && (
                <button onClick={handleUnpublish} disabled={isPublishing}
                  className="flex items-center gap-2 px-4 py-2 text-sm font-bold text-red-600 bg-red-50 hover:bg-red-100 rounded-xl border border-red-200 transition-colors disabled:opacity-50">
                  Unpublish
                </button>
              )}
            </div>
          </div>
        </div>

        {/* ════ Page Body ════ */}
        <div className="max-w-7xl mx-auto px-6 py-8 space-y-8">

          {/* ── Stats ── */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 fade-up">
            <StatCard icon={DollarSign} label="Total Budget"  value={fmtMoney(totalBudget)} accent="emerald"/>
            <StatCard icon={Layers}     label="Lots"          value={totalLots}              accent="blue"/>
            <StatCard icon={Package}    label="Items"         value={totalItems}             accent="violet"/>
            <StatCard icon={BarChart3}  label="Status"        value={isPublished?'Published':'Draft'} accent={isPublished?'emerald':'amber'}/>
          </div>

          {/* ── Step Tracker (consultation only) ── */}
          {isConsultation && (
            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 fade-up">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h2 className="text-sm font-black text-slate-800">Publication Progress</h2>
                  <p className="text-xs text-slate-400 mt-0.5">Complete all 4 steps to publish</p>
                </div>
                <span className="text-xs font-black text-slate-500 bg-slate-100 px-3 py-1.5 rounded-full">
                  {stepsDone.filter(Boolean).length}/4 done
                </span>
              </div>
              <StepTracker done={stepsDone}/>
            </div>
          )}

          {/* ── Main Grid ── */}
          <div className="grid grid-cols-1 xl:grid-cols-3 gap-8 fade-up">

            {/* LEFT: Lots */}
            <div className="xl:col-span-2 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-base font-black text-slate-800">Procurement Lots</h2>
                  <p className="text-xs text-slate-400 mt-0.5">{totalLots} lot{totalLots!==1?'s':''} · {totalItems} items · {fmtMoney(totalBudget)}</p>
                </div>
                <button onClick={()=>setShowAddLotModal(true)}
                  className="btn-blue flex items-center gap-2 px-5 py-2.5 text-sm font-bold text-white rounded-xl">
                  <Plus className="w-4 h-4"/>Add Lot
                </button>
              </div>

              {error && (
                <div className="flex items-start gap-3 p-4 bg-amber-50 border border-amber-200 rounded-2xl">
                  <AlertCircle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5"/>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-bold text-amber-800">Offline mode</p>
                    <p className="text-xs text-amber-600 mt-0.5">{error}</p>
                  </div>
                  <button onClick={fetchProject} className="p-1.5 hover:bg-amber-100 rounded-lg transition-colors">
                    <RefreshCw className="w-4 h-4 text-amber-600"/>
                  </button>
                </div>
              )}

              {totalLots === 0 ? (
                <div className="bg-white rounded-2xl border-2 border-dashed border-slate-200 flex flex-col items-center justify-center py-24">
                  <div className="w-16 h-16 bg-slate-100 rounded-2xl flex items-center justify-center mb-4">
                    <Layers className="w-7 h-7 text-slate-400"/>
                  </div>
                  <p className="text-base font-black text-slate-600 mb-1">No lots yet</p>
                  <p className="text-sm text-slate-400 mb-6 max-w-xs text-center">Create your first lot to organize procurement items</p>
                  <button onClick={()=>setShowAddLotModal(true)}
                    className="btn-blue flex items-center gap-2 px-6 py-3 text-sm font-bold text-white rounded-2xl">
                    <Plus className="w-4 h-4"/>Create First Lot
                  </button>
                </div>
              ) : (
                <div className="space-y-3">
                  {project.lots.map(lot => (
                    <LotCard key={lot.lotId} lot={lot}
                      expanded={expandedLots.has(lot.lotId)}
                      onToggle={()=>toggleLot(lot.lotId)}
                      onAddItem={()=>{ setSelectedLotId(lot.lotId); setShowAddItemModal(true); }}
                      onDeleteLot={()=>handleDeleteLot(lot.lotId)}
                      onUpdateItem={handleUpdateItem}
                      onDeleteItem={handleDeleteItem}
                    />
                  ))}
                </div>
              )}
            </div>

            {/* RIGHT: Consultation panels */}
            {isConsultation && (
              <div className="xl:col-span-1 space-y-4">
                <AdminInfoSection adminInfo={project.adminInfo} onSave={handleSaveAdminInfo}/>
                <TechnicalDocsPanel technicalDocs={project.technicalDocs}/>

                {/* Publish Panel */}
                <div className={`rounded-2xl border shadow-sm overflow-hidden
                  ${canPublish ? 'border-emerald-200' : 'border-slate-200'}`}>
                  <div className={`px-5 py-4 ${canPublish
                    ? 'bg-gradient-to-r from-emerald-700 to-teal-700'
                    : 'bg-gradient-to-r from-slate-700 to-slate-600'}`}>
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 bg-white/20 rounded-xl flex items-center justify-center">
                        {canPublish ? <Zap className="w-4 h-4 text-white"/> : <FileCheck className="w-4 h-4 text-white"/>}
                      </div>
                      <div>
                        <p className="text-sm font-black text-white">
                          {canPublish ? 'Ready to Publish!' : 'Publication Requirements'}
                        </p>
                        <p className="text-xs text-white/70">{canPublish ? 'All conditions met' : 'Complete checklist below'}</p>
                      </div>
                    </div>
                  </div>

                  <div className="bg-white p-4 space-y-2">
                    <ReadinessRow ok={rd.lotsOk}  label="Lots & Items"    sub={rd.lotsOk?`${totalLots} lots, ${totalItems} items`:'Add lots with items'}/>
                    <ReadinessRow ok={rd.adminOk}  label="Admin Info"      sub={rd.adminOk?'Legal details saved':'Fill admin section above'}/>
                    <ReadinessRow ok={rd.techOk}   label="Technical Docs"  sub={rd.techOk?'Submitted':'Awaiting technical office'}/>

                    {isPublished ? (
                      <div className="pt-1 space-y-2">
                        <div className="p-4 bg-emerald-50 rounded-xl border border-emerald-200 space-y-2">
                          {[['Published', project.publicationDate],['Deadline',project.submissionDeadline],['Offers open',project.offersOpeningDate]].map(([l,d])=>(
                            <div key={l} className="flex justify-between text-xs">
                              <span className="font-semibold text-emerald-700">{l}</span>
                              <span className="font-black text-emerald-900 mono">{fmtDate(d)}</span>
                            </div>
                          ))}
                        </div>
                        <button onClick={handleUnpublish} disabled={isPublishing}
                          className="w-full py-2.5 text-sm font-bold text-red-600 bg-red-50 hover:bg-red-100 rounded-xl border border-red-200 transition-colors disabled:opacity-50">
                          Unpublish
                        </button>
                      </div>
                    ) : (
                      <div className="pt-1">
                        <button onClick={()=>setShowPublishModal(true)} disabled={!canPublish}
                          className="btn-green w-full flex items-center justify-center gap-2 py-3 text-sm font-black text-white rounded-xl disabled:opacity-40 disabled:cursor-not-allowed disabled:transform-none disabled:shadow-none">
                          <Send className="w-4 h-4"/>Publish Consultation
                        </button>
                        {!canPublish && (
                          <p className="text-[11px] text-slate-400 text-center mt-2">Complete all items above to unlock</p>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* RIGHT: Purchase Order */}
            {!isConsultation && totalLots > 0 && (
              <div className="xl:col-span-1">
                <div className="bg-white rounded-2xl border border-blue-200 shadow-sm overflow-hidden">
                  <div className="bg-gradient-to-r from-blue-700 to-indigo-700 px-5 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 bg-white/20 rounded-xl flex items-center justify-center">
                        <FileCheck className="w-5 h-5 text-white"/>
                      </div>
                      <div>
                        <p className="text-sm font-black text-white">Purchase Order Ready</p>
                        <p className="text-xs text-blue-200">Direct order · no bidding</p>
                      </div>
                    </div>
                  </div>
                  <div className="p-5 space-y-4">
                    <div className="grid grid-cols-3 gap-2">
                      {[['Lots',totalLots],['Items',totalItems],['Budget',fmtMoney(totalBudget)]].map(([l,v])=>(
                        <div key={l} className="bg-slate-50 rounded-xl p-3 text-center">
                          <p className="text-[10px] font-black text-slate-400 uppercase">{l}</p>
                          <p className="text-sm font-black text-slate-800 mt-0.5 mono">{v}</p>
                        </div>
                      ))}
                    </div>
                    <button onClick={()=>alert('Send to supplier')}
                      className="btn-blue w-full flex items-center justify-center gap-2 py-3 text-sm font-black text-white rounded-xl">
                      <Share2 className="w-4 h-4"/>Send to Supplier
                    </button>
                  </div>
                </div>
              </div>
            )}

          </div>
        </div>
      </div>

      {/* Modals */}
      <AddLotModal isOpen={showAddLotModal} onClose={()=>setShowAddLotModal(false)} onSubmit={handleAddLot}/>
      <AddItemModal
        isOpen={showAddItemModal}
        onClose={()=>{ setShowAddItemModal(false); setSelectedLotId(null); }}
        onSubmit={item=>handleAddItem(selectedLotId,item)}
        lotId={selectedLotId}
      />
      <PublishConsultationModal isOpen={showPublishModal} onClose={()=>setShowPublishModal(false)} onSubmit={handlePublish} project={project}/>
    </Layout>
  );
};

export default ProjectDetailsPage;