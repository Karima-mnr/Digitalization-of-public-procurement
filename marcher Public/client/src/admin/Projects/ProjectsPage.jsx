import React, { useState, useEffect } from 'react';
import Layout from '../components/Layout.jsx';
import api from '../../api/axios.js';
import { useNavigate } from 'react-router-dom';
import { 
  Plus, 
  Search, 
  Filter, 
  Download,
  MoreVertical,
  Eye,
  Edit2,
  Trash2,
  Calendar,
  FileText,
  CheckCircle,
  Clock,
  TrendingUp,
  ChevronDown,
  Building2,
  Users,
  DollarSign,
  BarChart3,
  RefreshCw,
  Package,
  AlertCircle
} from 'lucide-react';
import AddProjectModal from './components/AddProjectModal.jsx';
import { mockProjects } from './mockData.js';

const ProjectsPage = () => {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingProject, setEditingProject] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');
  const [selectedProjects, setSelectedProjects] = useState([]);
  const [sortConfig, setSortConfig] = useState({ key: 'lastUpdated', direction: 'desc' });
  
  const navigate = useNavigate();

  // Calculate budget from lots
  const calculateTotalBudget = (projectLots) => {
    if (!projectLots || projectLots.length === 0) return 0;
    
    return projectLots.reduce((total, lot) => {
      const lotTotal = (lot.items || []).reduce((lotSum, item) => {
        // Use montant if available, otherwise calculate from quantity * price
        if (item.montant) {
          return lotSum + item.montant;
        } else if (item.quantity && item.price) {
          return lotSum + (item.quantity * item.price);
        }
        return lotSum;
      }, 0);
      return total + lotTotal;
    }, 0);
  };

  // Format date function
  const formatDate = (dateString) => {
    if (!dateString) return 'Never';
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = Math.abs(now - date);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays === 0) return 'Today';
    if (diffDays === 1) return 'Yesterday';
    if (diffDays < 7) return `${diffDays} days ago`;
    
    return date.toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric',
      year: diffDays > 365 ? 'numeric' : undefined
    });
  };

  // Function to get status badge styling
  const getStatusBadge = (status, projectType) => {
    // Handle bon_commande separately
    if (projectType === 'bon_commande') {
      return {
        bgColor: 'bg-blue-100',
        textColor: 'text-blue-800',
        borderColor: 'border-blue-200',
        label: 'In Progress',
        dotColor: 'bg-blue-500'
      };
    }
    
    // For consultation, use the status from schema
    switch (status) {
      case 'published':
        return {
          bgColor: 'bg-green-100',
          textColor: 'text-green-800',
          borderColor: 'border-green-200',
          label: 'Published',
          dotColor: 'bg-green-500'
        };
      case 'draft':
        return {
          bgColor: 'bg-amber-100',
          textColor: 'text-amber-800',
          borderColor: 'border-amber-200',
          label: 'Draft',
          dotColor: 'bg-amber-500'
        };
      case 'closed':
        return {
          bgColor: 'bg-gray-100',
          textColor: 'text-gray-800',
          borderColor: 'border-gray-200',
          label: 'Closed',
          dotColor: 'bg-gray-500'
        };
      case 'archived':
        return {
          bgColor: 'bg-purple-100',
          textColor: 'text-purple-800',
          borderColor: 'border-purple-200',
          label: 'Archived',
          dotColor: 'bg-purple-500'
        };
      default:
        return {
          bgColor: 'bg-gray-100',
          textColor: 'text-gray-800',
          borderColor: 'border-gray-200',
          label: 'Unknown',
          dotColor: 'bg-gray-500'
        };
    }
  };

  // Calculate statistics
  const consultationProjects = projects.filter(p => p.type === 'consultation');
  const bonCommandeProjects = projects.filter(p => p.type === 'bon_commande');
  
  const totalProjects = projects.length;
  const publishedProjects = consultationProjects.filter(p => p.status === 'published').length;
  const draftProjects = consultationProjects.filter(p => p.status === 'draft').length;
  const inProgressProjects = bonCommandeProjects.length; // All bon commande are "in progress"
  
  const bonCommandeCount = bonCommandeProjects.length;
  const consultationCount = consultationProjects.length;
  
  // Calculate total budget from all projects
  const totalBudget = projects.reduce((sum, project) => {
    return sum + (project.budget || calculateTotalBudget(project.lots || []));
  }, 0);
  
  // Filter projects
  const filteredProjects = projects.filter(project => {
    const matchesSearch = 
      project.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      project.code.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesType = filterType === 'all' || project.type === filterType;
    
    // Status filtering logic
    let matchesStatus = true;
    if (filterStatus !== 'all') {
      if (filterStatus === 'draft') {
        matchesStatus = project.type === 'consultation' && project.status === 'draft';
      } else if (filterStatus === 'published') {
        matchesStatus = project.type === 'consultation' && project.status === 'published';
      } else if (filterStatus === 'in_progress') {
        matchesStatus = project.type === 'bon_commande';
      }
    }
    
    return matchesSearch && matchesType && matchesStatus;
  });

  // Sort projects
  const sortedProjects = [...filteredProjects].sort((a, b) => {
    const aBudget = a.budget || calculateTotalBudget(a.lots || []);
    const bBudget = b.budget || calculateTotalBudget(b.lots || []);
    
    if (sortConfig.key === 'lastUpdated') {
      return sortConfig.direction === 'asc' 
        ? new Date(a.lastUpdated) - new Date(b.lastUpdated)
        : new Date(b.lastUpdated) - new Date(a.lastUpdated);
    }
    if (sortConfig.key === 'name') {
      return sortConfig.direction === 'asc'
        ? a.name.localeCompare(b.name)
        : b.name.localeCompare(a.name);
    }
    if (sortConfig.key === 'budget') {
      return sortConfig.direction === 'asc'
        ? aBudget - bBudget
        : bBudget - aBudget;
    }
    return 0;
  });

  // Handlers
  const handleSort = (key) => {
    setSortConfig(current => ({
      key,
      direction: current.key === key && current.direction === 'asc' ? 'desc' : 'asc'
    }));
  };

  const handleSubmitProject = async (projectData) => {
    try {
      console.log('Project submitted:', projectData);
      setProjects(prev => [projectData, ...prev]);
      setShowAddModal(false);
      setEditingProject(null);
    } catch (error) {
      console.error('Error in handleSubmitProject:', error);
    }
  };

  const fetchProjectsFromBackend = async () => {
    try {
      setLoading(true);
      console.log('Fetching projects from backend...');
      
      const response = await api.get('/projects');
      console.log('Backend response:', response.data);
      
      if (response.data.status === "success") {
        const formattedProjects = response.data.data.projects.map(project => {
          // Calculate budget from lots
          const budget = calculateTotalBudget(project.lots || []);
          
          // Determine status based on project type
          let status = 'draft';
          if (project.type === 'consultation') {
            // For consultation, use the status from schema
            status = project.status || 'draft';
          } else if (project.type === 'bon_commande') {
            // Bon commande always "in_progress"
            status = 'in_progress';
          }
          
          return {
            id: project._id,
            name: project.projectName,
            type: project.type,
            status: status,
            schemaStatus: project.status,
            code: `PRJ-${new Date(project.createdAt).getFullYear()}-${project._id.slice(-4)}`,
            lastUpdated: project.updatedAt,
            budget: budget,
            department: "General",
            manager: "Admin",
            lots: project.lots || [],
            createdAt: project.createdAt,
            updatedAt: project.updatedAt,
            publicationDate: project.publicationDate,
            submissionDeadline: project.submissionDeadline,
            offersOpeningDate: project.offersOpeningDate
          };
        });
        
        console.log('Formatted projects:', formattedProjects);
        setProjects(formattedProjects);
      }
    } catch (error) {
      console.error('Error fetching from backend:', error);
      console.log('Using mock data as fallback');
      // Create updated mock data
      const updatedMockProjects = mockProjects.map(project => {
        const budget = calculateTotalBudget(project.lots || []);
        const status = project.type === 'consultation' 
          ? (project.announced ? 'published' : 'draft')
          : 'in_progress';
        
        return {
          ...project,
          status: status,
          budget: budget
        };
      });
      setProjects(updatedMockProjects);
    } finally {
      setLoading(false);
    }
  };

  const handleEditProject = (project) => {
    setEditingProject(project);
    setShowAddModal(true);
  };

  const handleDeleteProject = (project) => {
    if (window.confirm(`Are you sure you want to delete project "${project.name}"?`)) {
      setProjects(prev => prev.filter(p => p.id !== project.id));
    }
  };

  const handleViewProject = (project) => {
    navigate(`/admin/projects/${project.id}`);
  };

  const handleRefresh = () => {
    fetchProjectsFromBackend();
    setSearchTerm('');
    setFilterType('all');
    setFilterStatus('all');
  };

  useEffect(() => {
    fetchProjectsFromBackend();
  }, []);

  const handleSelectAll = () => {
    if (selectedProjects.length === sortedProjects.length) {
      setSelectedProjects([]);
    } else {
      setSelectedProjects(sortedProjects.map(p => p.id));
    }
  };

  const handleSelectProject = (id) => {
    setSelectedProjects(prev => 
      prev.includes(id) 
        ? prev.filter(projectId => projectId !== id)
        : [...prev, id]
    );
  };

  const formatCurrency = (amount) => {
    if (amount === 0 || amount === null || amount === undefined) return '0 DA';
    
    return new Intl.NumberFormat('fr-DZ', {
      style: 'decimal',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount) + ' DA';
  };

  const formatStatNumber = (num) => {
    if (num >= 1000000) {
      return (num / 1000000).toFixed(1) + 'M';
    }
    if (num >= 1000) {
      return (num / 1000).toFixed(1) + 'K';
    }
    return num.toString();
  };

  return (
    <Layout>
      <div className="max-w-[1800px] mx-auto px-4 py-4">
        <div className="mb-6">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between mb-4">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">
                Procurement Projects
              </h1>
              <p className="text-gray-600 text-sm">
                University Management System
              </p>
            </div>
            <div className="flex items-center space-x-2 mt-2 lg:mt-0">
              <button 
                className="px-3 py-1.5 border border-gray-300 text-gray-700 text-sm font-bold rounded-3xl hover:bg-gray-50 transition-colors flex items-center"
                onClick={handleRefresh}
              >
                <RefreshCw size={14} className="mr-1.5" />
                Refresh
              </button>

              <button
                onClick={() => {
                  setEditingProject(null);
                  setShowAddModal(true);
                }}
                className="px-4 py-1.5 bg-[#def9dc] text-[#455A44] border border-[#455A44] text-sm font-bold rounded-3xl shadow-lg hover:bg-[#cde7cb] transition-colors flex items-center"
              >
                <Plus size={16} className="mr-1.5" />
                New Project
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4">
            <div className="bg-white p-3 rounded-xl border border-gray-200 shadow-lg">
              <div className="flex items-center mb-2">
                <div className="p-1.5 bg-blue-50 rounded mr-2">
                  <Package className="text-blue-600" size={16} />
                </div>
                <span className="text-xs font-medium text-gray-500">TOTAL</span>
              </div>
              <div className="text-lg font-bold text-gray-900">{totalProjects}</div>
              <div className="text-xs text-gray-400 mt-1">Projects</div>
            </div>

            <div className="bg-white p-3 rounded-xl border border-gray-200 shadow-lg">
              <div className="flex items-center mb-2">
                <div className="p-1.5 bg-green-50 rounded mr-2">
                  <CheckCircle className="text-green-600" size={16} />
                </div>
                <span className="text-xs font-medium text-gray-500">PUBLISHED</span>
              </div>
              <div className="text-lg font-bold text-green-700">{publishedProjects}</div>
              <div className="text-xs text-gray-400 mt-1">Consultation Projects</div>
            </div>

            <div className="bg-white p-3 rounded-xl border border-gray-200 shadow-lg">
              <div className="flex items-center mb-2">
                <div className="p-1.5 bg-amber-50 rounded mr-2">
                  <Clock className="text-amber-600" size={16} />
                </div>
                <span className="text-xs font-medium text-gray-500">DRAFT</span>
              </div>
              <div className="text-lg font-bold text-amber-700">{draftProjects}</div>
              <div className="text-xs text-gray-400 mt-1">Consultation Projects</div>
            </div>

            <div className="bg-white p-3 rounded-xl border border-gray-200 shadow-lg">
              <div className="flex items-center mb-2">
                <div className="p-1.5 bg-blue-50 rounded mr-2">
                  <DollarSign className="text-blue-600" size={16} />
                </div>
                <span className="text-xs font-medium text-gray-500">TOTAL BUDGET</span>
              </div>
              <div className="text-lg font-bold text-gray-900">{formatStatNumber(totalBudget)} DA</div>
              <div className="text-xs text-gray-400 mt-1">Algerian Dinar</div>
            </div>
          </div>

          {/* Summary Bar */}
          <div className="bg-gray-50 p-2 rounded-xl border border-gray-200 mb-4">
            <div className="flex items-center justify-between text-xs">
              <div className="flex items-center space-x-4">
                <div className="flex items-center">
                  <div className="w-2 h-2 rounded-full bg-blue-600 mr-1.5"></div>
                  <span className="text-gray-600">Bon Commande: {bonCommandeCount} (In Progress)</span>
                </div>
                <div className="flex items-center">
                  <div className="w-2 h-2 rounded-full bg-purple-600 mr-1.5"></div>
                  <span className="text-gray-600">Consultation: {consultationCount} (Draft/Published)</span>
                </div>
              </div>
              <div className="text-gray-500">
                Showing {filteredProjects.length} of {projects.length} records
              </div>
            </div>
          </div>
        </div>

        {/* Search and Filter Bar */}
        <div className="bg-white rounded-xl border border-gray-200 p-3 mb-4 shadow-sm">
          <div className="flex flex-col md:flex-row md:items-center gap-3">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={16} />
                <input
                  type="text"
                  placeholder="Search projects by name"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-9 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-1 focus:ring-blue-500 focus:border-blue-500 outline-none text-sm"
                />
              </div>
            </div>
            
            <div className="flex flex-col sm:flex-row sm:items-center gap-2">
              <div className="flex items-center space-x-2">
                <Filter className="text-gray-400" size={14} />
                <select
                  value={filterType}
                  onChange={(e) => setFilterType(e.target.value)}
                  className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-1 focus:ring-blue-500 focus:border-blue-500 outline-none text-sm w-full sm:w-auto"
                >
                  <option value="all">All Types</option>
                  <option value="bon_commande">Bon Commande</option>
                  <option value="consultation">Consultation</option>
                </select>
              </div>
              
              <div className="flex items-center space-x-2">
                <AlertCircle className="text-gray-400" size={14} />
                <select
                  value={filterStatus}
                  onChange={(e) => setFilterStatus(e.target.value)}
                  className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-1 focus:ring-blue-500 focus:border-blue-500 outline-none text-sm w-full sm:w-auto"
                >
                  <option value="all">All Status</option>
                  <option value="draft">Draft (Consultation)</option>
                  <option value="published">Published (Consultation)</option>
                  <option value="in_progress">In Progress (Bon Commande)</option>
                </select>
              </div>
            </div>
          </div>
        </div>

        {/* Projects Table */}
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden mb-6 shadow-lg">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th 
                    className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
                    onClick={() => handleSort('name')}
                  >
                    <div className="flex items-center">
                      Project
                      {sortConfig.key === 'name' && (
                        <ChevronDown className={`ml-1 ${sortConfig.direction === 'desc' ? 'rotate-0' : 'rotate-180'}`} size={12} />
                      )}
                    </div>
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Type
                  </th>
                  <th 
                    className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
                    onClick={() => handleSort('budget')}
                  >
                    <div className="flex items-center">
                      Budget (DA)
                      {sortConfig.key === 'budget' && (
                        <ChevronDown className={`ml-1 ${sortConfig.direction === 'desc' ? 'rotate-0' : 'rotate-180'}`} size={12} />
                      )}
                    </div>
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th 
                    className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
                    onClick={() => handleSort('lastUpdated')}
                  >
                    <div className="flex items-center">
                      Last Updated
                      {sortConfig.key === 'lastUpdated' && (
                        <ChevronDown className={`ml-1 ${sortConfig.direction === 'desc' ? 'rotate-0' : 'rotate-180'}`} size={12} />
                      )}
                    </div>
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {loading ? (
                  <tr>
                    <td colSpan="6" className="px-4 py-8 text-center">
                      <div className="inline-block animate-spin rounded-full h-6 w-6 border-t-2 border-b-2 border-blue-500"></div>
                      <p className="mt-2 text-gray-500 text-xs">Loading projects...</p>
                    </td>
                  </tr>
                ) : sortedProjects.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="px-4 py-8 text-center">
                      <FileText className="mx-auto text-gray-300" size={32} />
                      <h3 className="mt-3 text-sm font-semibold text-gray-700">No projects found</h3>
                      <p className="text-gray-500 text-xs mt-1">
                        {searchTerm || filterType !== 'all' || filterStatus !== 'all'
                          ? 'Try adjusting your search criteria' 
                          : 'Create your first project to get started'}
                      </p>
                    </td>
                  </tr>
                ) : (
                  sortedProjects.map((project) => {
                    const projectBudget = project.budget || calculateTotalBudget(project.lots || []);
                    const statusBadge = getStatusBadge(project.status, project.type);
                    
                    return (
                      <tr 
                        key={project.id} 
                        className={`hover:bg-gray-50 transition-colors ${selectedProjects.includes(project.id) ? 'bg-blue-50' : ''}`}
                      >
                        <td className="px-4 py-3">
                          <div>
                            <div className="font-medium text-gray-900 text-sm">{project.name}</div>
                            <div className="text-xs text-gray-500 flex items-center mt-0.5">
                              <FileText size={10} className="mr-1" />
                              {project.code}
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <span className={`inline-flex items-center px-2 py-0.5 rounded-xl text-xs font-medium ${
                            project.type === 'consultation' 
                              ? 'bg-purple-100 text-purple-800 border border-purple-200' 
                              : 'bg-blue-100 text-blue-800 border border-blue-200'
                          }`}>
                            {project.type === 'consultation' ? 'Consultation' : 'Bon Commande'}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <div className="text-sm font-medium text-gray-900">{formatCurrency(projectBudget)}</div>
                          <div className="text-xs text-gray-500">
                            {project.lots?.length || 0} lot(s)
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center">
                            <div className={`w-2 h-2 rounded-full mr-1.5 ${statusBadge.dotColor}`}></div>
                            <span className={`inline-flex items-center px-2 py-0.5 rounded-xl text-xs font-medium ${
                              statusBadge.bgColor + ' ' + statusBadge.textColor + ' border ' + statusBadge.borderColor
                            }`}>
                              {statusBadge.label}
                            </span>
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center text-xs text-gray-500">
                            <Calendar size={12} className="mr-1.5 text-gray-400" />
                            {formatDate(project.lastUpdated)}
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center space-x-1">
                            <button
                              onClick={() => handleViewProject(project)}
                              className="p-1 text-gray-500 hover:text-blue-600 hover:bg-blue-50 rounded transition-colors"
                              title="View Details & Add Lots"
                            >
                              <Eye size={14} />
                            </button>
                            <button
                              onClick={() => handleEditProject(project)}
                              className="p-1 text-gray-500 hover:text-green-600 hover:bg-green-50 rounded transition-colors"
                              title="Edit"
                            >
                              <Edit2 size={14} />
                            </button>
                            <button
                              onClick={() => handleDeleteProject(project)}
                              className="p-1 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded transition-colors"
                              title="Delete"
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          {/* Table Footer */}
          <div className="px-4 py-3 border-t border-gray-200 bg-gray-50">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="text-xs text-gray-500">
                {selectedProjects.length > 0 ? (
                  <div className="flex items-center space-x-2">
                    <span className="font-medium text-gray-900">{selectedProjects.length} selected</span>
                    <button className="text-xs text-red-600 hover:text-red-700">
                      Delete Selected
                    </button>
                  </div>
                ) : (
                  <span>{filteredProjects.length} projects</span>
                )}
              </div>
              <div className="flex items-center space-x-2">
                <button className="px-2.5 py-1 border border-gray-300 rounded text-xs text-gray-700 hover:bg-gray-50">
                  Previous
                </button>
                <span className="text-xs text-gray-500">Page 1 of 1</span>
                <button className="px-2.5 py-1 border border-gray-300 rounded text-xs text-gray-700 hover:bg-gray-50">
                  Next
                </button>
              </div>
            </div>
          </div>
        </div>

        <AddProjectModal
          isOpen={showAddModal}
          onClose={() => {
            setShowAddModal(false);
            setEditingProject(null);
          }}
          project={editingProject}
          onSubmit={handleSubmitProject}
        />
      </div>
    </Layout>
  );
};

export default ProjectsPage;