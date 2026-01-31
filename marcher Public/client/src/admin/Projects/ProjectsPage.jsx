// src/admin/Projects/ProjectsPage.jsx
import React, { useState, useEffect } from 'react';
import Layout from '../components/Layout.jsx';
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
  Package
} from 'lucide-react';
import AddProjectModal from './components/AddProjectModal.jsx';
import { mockProjects } from './mockData.js';

const ProjectsPage = () => {
  const [projects, setProjects] = useState(mockProjects);
  const [loading, setLoading] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingProject, setEditingProject] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('all');
  const [selectedProjects, setSelectedProjects] = useState([]);
  const [sortConfig, setSortConfig] = useState({ key: 'lastUpdated', direction: 'desc' });
  
  // Professional Stats Calculation
  const totalProjects = projects.length;
  const announcedProjects = projects.filter(p => p.announced).length;
  const inProgressProjects = totalProjects - announcedProjects;
  const bonCommandeCount = projects.filter(p => p.type === 'bon commande').length;
  const consultationCount = projects.filter(p => p.type === 'consultation').length;
  
  // Budget calculations
  const totalBudget = projects.reduce((sum, p) => sum + (p.budget || 0), 0);
  const avgBudget = totalProjects > 0 ? Math.round(totalBudget / totalProjects) : 0;
  const maxBudget = projects.length > 0 ? Math.max(...projects.map(p => p.budget || 0)) : 0;
  const minBudget = projects.length > 0 ? Math.min(...projects.map(p => p.budget || 0)) : 0;

  // Recent activity (last 7 days)
  const recentProjects = projects.filter(p => {
    const projectDate = new Date(p.lastUpdated);
    const weekAgo = new Date();
    weekAgo.setDate(weekAgo.getDate() - 7);
    return projectDate >= weekAgo;
  }).length;

  // Filter projects
  const filteredProjects = projects.filter(project => {
    const matchesSearch = 
      project.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      project.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
      project.department?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesType = filterType === 'all' || project.type === filterType;
    
    return matchesSearch && matchesType;
  });

  // Sort projects
  const sortedProjects = [...filteredProjects].sort((a, b) => {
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
        ? (a.budget || 0) - (b.budget || 0)
        : (b.budget || 0) - (a.budget || 0);
    }
    return 0;
  });

  // Format date professionally
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = Math.abs(now - date);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays === 1) return 'Yesterday';
    if (diffDays < 7) return `${diffDays} days ago`;
    
    return date.toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric',
      year: diffDays > 365 ? 'numeric' : undefined
    });
  };

  // Handle sorting
  const handleSort = (key) => {
    setSortConfig(current => ({
      key,
      direction: current.key === key && current.direction === 'asc' ? 'desc' : 'asc'
    }));
  };

  // Handle project operations
  const handleSubmitProject = (projectData) => {
    const newProject = {
      ...projectData,
      id: editingProject ? editingProject.id : Math.max(...projects.map(p => p.id), 0) + 1,
      code: editingProject ? editingProject.code : `PRJ-${new Date().getFullYear()}-${String(Math.max(...projects.map(p => p.id), 0) + 1).padStart(3, '0')}`,
      lastUpdated: new Date().toISOString().split('T')[0],
      budget: Math.floor(Math.random() * 200000) + 50000, // Mock budget
      department: ['Computer Science', 'Engineering', 'Business', 'Medicine', 'Arts'][Math.floor(Math.random() * 5)],
      manager: ['Dr. Smith', 'Prof. Johnson', 'Dr. Williams', 'Prof. Brown'][Math.floor(Math.random() * 4)]
    };

    if (editingProject) {
      setProjects(prev => prev.map(p => p.id === editingProject.id ? newProject : p));
    } else {
      setProjects(prev => [newProject, ...prev]);
    }
    
    setShowAddModal(false);
    setEditingProject(null);
  };

  const handleDeleteProject = (project) => {
    if (window.confirm(`Are you sure you want to delete project "${project.name}"?`)) {
      setProjects(prev => prev.filter(p => p.id !== project.id));
    }
  };

  const handleViewProject = (project) => {
    const details = `
      Project Details
      ===============
      
      Name: ${project.name}
      Code: ${project.code}
      Type: ${project.type}
      Status: ${project.announced ? 'Announced' : 'In Progress'}
      Last Updated: ${formatDate(project.lastUpdated)}
      Budget: €${project.budget?.toLocaleString()}
      Department: ${project.department}
      Manager: ${project.manager}
      
      Description: University procurement project
    `;
    alert(details);
  };

  const handleRefresh = () => {
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      setSearchTerm('');
      setFilterType('all');
    }, 300);
  };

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

  // Format currency
  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'EUR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount);
  };

  return (
    <Layout>
      <div className="max-w-[1800px] mx-auto px-4 py-4">
        {/* Header with Professional Stats */}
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
                className="px-4 py-1.5 bg-blue-600 text-white text-sm font-bold rounded-3xl shadow-lg hover:bg-blue-700 transition-colors flex items-center "
              >
                <Plus size={16} className="mr-1.5" />
                New Project
              </button>
            </div>
          </div>

          {/* Professional Stats Grid */}
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 mb-4">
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
                <span className="text-xs font-medium text-gray-500">ACTIVE</span>
              </div>
              <div className="text-lg font-bold text-green-700">{announcedProjects}</div>
              <div className="text-xs text-gray-400 mt-1">Announced</div>
            </div>

            <div className="bg-white p-3 rounded-xl border border-gray-200 shadow-lg">
              <div className="flex items-center mb-2">
                <div className="p-1.5 bg-amber-50 rounded mr-2">
                  <Clock className="text-amber-600" size={16} />
                </div>
                <span className="text-xs font-medium text-gray-500">PENDING</span>
              </div>
              <div className="text-lg font-bold text-amber-700">{inProgressProjects}</div>
              <div className="text-xs text-gray-400 mt-1">In Progress</div>
            </div>

            <div className="bg-white p-3 rounded-xl border border-gray-200 shadow-lg">
              <div className="flex items-center mb-2">
                <div className="p-1.5 bg-blue-50 rounded mr-2">
                  <DollarSign className="text-blue-600" size={16} />
                </div>
                <span className="text-xs font-medium text-gray-500">BUDGET</span>
              </div>
              <div className="text-lg font-bold text-gray-900">{formatCurrency(totalBudget)}</div>
              <div className="text-xs text-gray-400 mt-1">Total</div>
            </div>

          </div>

          {/* Summary Bar */}
          <div className="bg-gray-50 p-2 rounded-xl border border-gray-200 mb-4 ">
            <div className="flex items-center justify-between text-xs">
              <div className="flex items-center space-x-4">
                <div className="flex items-center">
                  <div className="w-2 h-2 rounded-full bg-blue-600 mr-1.5"></div>
                  <span className="text-gray-600">Bon Commande: {bonCommandeCount}</span>
                </div>
                <div className="flex items-center">
                  <div className="w-2 h-2 rounded-full bg-purple-600 mr-1.5"></div>
                  <span className="text-gray-600">Consultation: {consultationCount}</span>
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
          <div className="flex flex-col sm:flex-row sm:items-center gap-3">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={16} />
                <input
                  type="text"
                  placeholder="Search projects by name, code, or department..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-9 pr-4 py-2 border border-gray-300 rounded focus:ring-1 focus:ring-blue-500 focus:border-blue-500 outline-none text-sm"
                />
              </div>
            </div>
            
            <div className="flex items-center space-x-2">
              <Filter className="text-gray-400" size={14} />
              <select
                value={filterType}
                onChange={(e) => setFilterType(e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded focus:ring-1 focus:ring-blue-500 focus:border-blue-500 outline-none text-sm"
              >
                <option value="all">All Types</option>
                <option value="bon commande">Bon Commande</option>
                <option value="consultation">Consultation</option>
              </select>
            </div>
          </div>
        </div>

        {/* Projects Table */}
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden mb-6 shadow-lg">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="w-10 px-4 py-3">
                    <input
                      type="checkbox"
                      checked={selectedProjects.length === sortedProjects.length && sortedProjects.length > 0}
                      onChange={handleSelectAll}
                      className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                    />
                  </th>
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
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Department
                  </th>
                  <th 
                    className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
                    onClick={() => handleSort('budget')}
                  >
                    <div className="flex items-center">
                      Budget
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
                    <td colSpan="8" className="px-4 py-8 text-center">
                      <div className="inline-block animate-spin rounded-full h-6 w-6 border-t-2 border-b-2 border-blue-500"></div>
                      <p className="mt-2 text-gray-500 text-xs">Loading projects...</p>
                    </td>
                  </tr>
                ) : sortedProjects.length === 0 ? (
                  <tr>
                    <td colSpan="8" className="px-4 py-8 text-center">
                      <FileText className="mx-auto text-gray-300" size={32} />
                      <h3 className="mt-3 text-sm font-semibold text-gray-700">No projects found</h3>
                      <p className="text-gray-500 text-xs mt-1">
                        {searchTerm || filterType !== 'all' 
                          ? 'Try adjusting your search criteria' 
                          : 'Create your first project to get started'}
                      </p>
                    </td>
                  </tr>
                ) : (
                  sortedProjects.map((project) => (
                    <tr 
                      key={project.id} 
                      className={`hover:bg-gray-50 transition-colors ${selectedProjects.includes(project.id) ? 'bg-blue-50' : ''}`}
                    >
                      <td className="px-4 py-3">
                        <input
                          type="checkbox"
                          checked={selectedProjects.includes(project.id)}
                          onChange={() => handleSelectProject(project.id)}
                          className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                        />
                      </td>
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
                        <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${
                          project.type === 'consultation' 
                            ? 'bg-purple-100 text-purple-800 border border-purple-200' 
                            : 'bg-blue-100 text-blue-800 border border-blue-200'
                        }`}>
                          {project.type === 'consultation' ? 'Consultation' : 'Bon Commande'}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="text-sm text-gray-900">{project.department}</div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="text-sm font-medium">{formatCurrency(project.budget)}</div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center">
                          <div className={`w-2 h-2 rounded-full mr-1.5 ${
                            project.announced ? 'bg-green-500' : 'bg-amber-500'
                          }`}></div>
                          <span className={`text-xs font-medium ${
                            project.announced ? 'text-green-700' : 'text-amber-700'
                          }`}>
                            {project.announced ? 'Announced' : 'In Progress'}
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
                            title="View Details"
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
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Table Footer */}
          <div className="px-4 py-3 border-t border-gray-200 bg-gray-50">
            <div className="flex items-center justify-between">
              <div className="text-xs text-gray-500">
                {selectedProjects.length > 0 ? (
                  <span className="font-medium text-gray-900">{selectedProjects.length} selected</span>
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

        {/* Add/Edit Project Modal (Top Position) */}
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