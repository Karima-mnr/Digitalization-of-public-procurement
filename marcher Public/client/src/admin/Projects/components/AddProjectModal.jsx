import React, { useState, useEffect, useRef } from 'react';
import { X, Save, Sparkles, Briefcase, Globe } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../../../api/axios'; 

const AddProjectModal = ({ isOpen, onClose, project, onSubmit }) => {
  const [formData, setFormData] = useState({
    name: '',
    type: 'bon_commande' 
  });
  
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const inputRef = useRef(null);

  useEffect(() => {
    if (project) {
      setFormData({
        name: project.name || '',
        type: project.type === 'bon commande' ? 'bon_commande' : 'consultation'
      });
    } else {
      setFormData({
        name: '',
        type: 'bon_commande'
      });
    }
    setError('');
  }, [project, isOpen]);

  useEffect(() => {
    const handleEscape = (e) => {
      if (e.key === 'Escape') onClose();
    };

    if (isOpen) {
      document.addEventListener('keydown', handleEscape);
      document.body.style.overflow = 'hidden';
      setTimeout(() => inputRef.current?.focus(), 150);
    }

    return () => {
      document.removeEventListener('keydown', handleEscape);
      document.body.style.overflow = 'unset';
    };
  }, [isOpen, onClose]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.name.trim()) {
      setError('Project name is required');
      return;
    }
    
    setIsSubmitting(true);
    setError('');
    
    try {
      const projectData = {
        projectName: formData.name,
        type: formData.type
      };
      
      console.log('Submitting project to backend:', projectData);
      
      let response;
      
      if (project) {
        console.log('Edit not implemented yet, creating new project instead');
        response = await api.post('/projects', projectData);
      } else {
        response = await api.post('/projects', projectData);
      }
      
      console.log('Backend response:', response.data);
      
      if (response.data.status === "success") {
        const createdProject = response.data.data.project;
        const frontendProject = {
          id: createdProject._id,
          name: createdProject.projectName,
          type: createdProject.type,
          code: `PRJ-${new Date(createdProject.createdAt).getFullYear()}-${createdProject._id.slice(-4)}`,
          lastUpdated: createdProject.updatedAt,
          budget: 0,
          department: "General",
          manager: "Admin",
          announced: false
        };
        
        onSubmit(frontendProject);
        onClose();
      } else {
        setError(response.data.message || 'Failed to create project');
      }
    } catch (error) {
      console.error('Error submitting project:', error);
      
      if (error.response?.data?.message) {
        setError(error.response.data.message);
      } else if (error.response?.status === 404) {
        setError('Backend server not found. Please make sure the backend is running.');
      } else if (error.response?.status === 500) {
        setError('Server error. Please try again.');
      } else if (error.message === 'Network Error') {
        setError('Cannot connect to server. Please check if backend is running.');
      } else {
        setError('An unexpected error occurred. Please try again.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const projectTypes = [
    {
      id: 'bon_commande',
      label: 'Bon Commande',
      icon: Briefcase,
      description: 'Standard project with purchase orders',
      accent: 'border-blue-500 bg-blue-50',
      iconColor: 'text-blue-600',
      bgColor: 'bg-blue-100'
    },
    {
      id: 'consultation',
      label: 'Consultation',
      icon: Globe,
      description: 'Consultation and advisory services',
      accent: 'border-purple-500 bg-purple-50',
      iconColor: 'text-purple-600',
      bgColor: 'bg-purple-100'
    }
  ];

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex justify-center pt-8 px-4 pb-4 overflow-y-auto">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-gray-900/40 backdrop-blur-sm"
        />

        <motion.div
          initial={{ opacity: 0, y: -30, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -30, scale: 0.98 }}
          transition={{ 
            type: "spring", 
            damping: 25, 
            stiffness: 400 
          }}
          className="relative w-full max-w-md"
        >
          <div className="bg-white rounded-xl shadow-2xl overflow-hidden border border-gray-200">
            <div className="px-6 py-5 border-b border-gray-100">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="p-2.5 bg-gradient-to-br from-blue-50 to-blue-100 rounded-lg">
                    {project ? (
                      <Briefcase className="w-5 h-5 text-blue-600" />
                    ) : (
                      <Sparkles className="w-5 h-5 text-blue-600" />
                    )}
                  </div>
                  <div>
                    <h2 className="text-lg font-semibold text-gray-900">
                      {project ? 'Edit Project' : 'Create New Project'}
                    </h2>
                    <p className="text-sm text-gray-500 mt-0.5">
                      {project ? 'Update project details' : 'Add a new project to your workspace'}
                    </p>
                  </div>
                </div>
                <button
                  onClick={onClose}
                  disabled={isSubmitting}
                  className="p-2 hover:bg-gray-100 rounded-lg transition-colors duration-150 disabled:opacity-50"
                >
                  <X className="w-5 h-5 text-gray-500" />
                </button>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="p-6">
              <div className="space-y-6">
                {error && (
                  <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
                    <p className="text-sm text-red-700">{error}</p>
                  </div>
                )}

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Project Name *
                  </label>
                  <div className="relative">
                    <input
                      ref={inputRef}
                      type="text"
                      name="name"
                      value={formData.name}
                      onChange={handleChange}
                      required
                      className="w-full px-4 py-3 bg-white border border-gray-300 rounded-lg focus:border-blue-500 focus:ring-2 focus:ring-blue-100 focus:outline-none transition-all duration-200 placeholder-gray-400 disabled:bg-gray-50 disabled:cursor-not-allowed"
                      placeholder="Enter project name"
                      maxLength={100}
                      disabled={isSubmitting}
                    />
                    <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
                      <span className={`text-xs ${formData.name.length === 100 ? 'text-red-500' : 'text-gray-400'}`}>
                        {formData.name.length}/100
                      </span>
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-3">
                    Project Type *
                  </label>
                  <div className="grid grid-cols-2 gap-3">
                    {projectTypes.map((type) => (
                      <button
                        key={type.id}
                        type="button"
                        onClick={() => !isSubmitting && setFormData(prev => ({ ...prev, type: type.id }))}
                        className={`p-4 border rounded-lg transition-all duration-200 hover:shadow-sm ${
                          formData.type === type.id
                            ? `${type.accent} ring-1 ring-blue-200 ring-opacity-50`
                            : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                        } ${isSubmitting ? 'opacity-50 cursor-not-allowed' : ''}`}
                        disabled={isSubmitting}
                      >
                        <div className="flex flex-col items-center space-y-2">
                          <div className={`p-2.5 rounded-lg ${formData.type === type.id ? type.bgColor : 'bg-gray-100'}`}>
                            <type.icon className={`w-5 h-5 ${formData.type === type.id ? type.iconColor : 'text-gray-500'}`} />
                          </div>
                          <div className="text-center">
                            <span className={`block text-sm font-medium ${
                              formData.type === type.id ? 'text-gray-900' : 'text-gray-700'
                            }`}>
                              {type.label}
                            </span>
                            <span className="block text-xs text-gray-500 mt-1">
                              {type.description}
                            </span>
                          </div>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="flex justify-end space-x-3 pt-6 mt-6 border-t border-gray-100">
                <button
                  type="button"
                  onClick={onClose}
                  disabled={isSubmitting}
                  className="px-4 py-2.5 text-sm font-medium text-gray-700 hover:text-gray-900 hover:bg-gray-50 rounded-lg transition-colors duration-150 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting || !formData.name.trim()}
                  className={`px-4 py-2.5 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-all duration-150 flex items-center justify-center min-w-[120px] ${
                    (isSubmitting || !formData.name.trim()) 
                      ? 'opacity-50 cursor-not-allowed' 
                      : 'shadow-sm hover:shadow'
                  }`}
                >
                  {isSubmitting ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                      {project ? 'Updating...' : 'Creating...'}
                    </>
                  ) : (
                    <>
                      <Save className="w-4 h-4 mr-2" />
                      {project ? 'Update Project' : 'Create Project'}
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

export default AddProjectModal;