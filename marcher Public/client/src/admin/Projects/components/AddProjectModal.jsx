// src/admin/Projects/components/AddProjectModal.jsx
import React, { useState, useEffect } from 'react';
import { X, Save, Building2, FileText, Bell } from 'lucide-react';

const AddProjectModal = ({ isOpen, onClose, project, onSubmit }) => {
  const [formData, setFormData] = useState({
    name: '',
    type: 'bon commande',
    announced: false
  });

  // If editing, populate form with project data
  useEffect(() => {
    if (project) {
      setFormData({
        name: project.name || '',
        type: project.type || 'bon commande',
        announced: project.announced || false
      });
    } else {
      // Reset form for new project
      setFormData({
        name: '',
        type: 'bon commande',
        announced: false
      });
    }
  }, [project]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(formData);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-md">
        {/* Header */}
        <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
          <div className="flex items-center">
            <Building2 className="text-blue-600 mr-3" size={20} />
            <h2 className="text-lg font-semibold text-gray-900">
              {project ? 'Edit Project' : 'Create Project'}
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-1 hover:bg-gray-100 rounded transition-colors"
          >
            <X size={20} className="text-gray-500" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6">
          <div className="space-y-5">
            {/* Project Name */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Project Name *
              </label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition text-sm"
                placeholder="Enter project name"
              />
            </div>

            {/* Project Type */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Project Type *
              </label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setFormData(prev => ({ ...prev, type: 'bon commande' }))}
                  className={`px-4 py-3 rounded-md border transition-all ${formData.type === 'bon commande' 
                    ? 'bg-indigo-50 border-indigo-500 text-indigo-700 ring-1 ring-indigo-500' 
                    : 'border-gray-300 hover:border-gray-400 text-gray-700'}`}
                >
                  <div className="flex items-center justify-center">
                    <FileText size={16} className="mr-2" />
                    <span className="font-medium">Bon Commande</span>
                  </div>
                </button>
                
                <button
                  type="button"
                  onClick={() => setFormData(prev => ({ ...prev, type: 'consultation' }))}
                  className={`px-4 py-3 rounded-md border transition-all ${formData.type === 'consultation' 
                    ? 'bg-purple-50 border-purple-500 text-purple-700 ring-1 ring-purple-500' 
                    : 'border-gray-300 hover:border-gray-400 text-gray-700'}`}
                >
                  <div className="flex items-center justify-center">
                    <FileText size={16} className="mr-2" />
                    <span className="font-medium">Consultation</span>
                  </div>
                </button>
              </div>
            </div>

            {/* Announcement Status */}
            <div className="flex items-center justify-between p-3 bg-gray-50 rounded-md border border-gray-200">
              <div className="flex items-center">
                <Bell className="text-gray-500 mr-2" size={18} />
                <div>
                  <div className="font-medium text-sm text-gray-900">Project Status</div>
                  <div className="text-xs text-gray-500">Mark as announced to suppliers</div>
                </div>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  name="announced"
                  checked={formData.announced}
                  onChange={handleChange}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-green-500"></div>
              </label>
            </div>
          </div>

          {/* Form Actions */}
          <div className="flex justify-end space-x-3 mt-8 pt-5 border-t border-gray-200">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 border border-gray-300 text-gray-700 font-medium rounded-md hover:bg-gray-50 transition-colors text-sm"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-blue-600 text-white font-medium rounded-md hover:bg-blue-700 transition-colors flex items-center text-sm"
            >
              <Save className="mr-2" size={16} />
              {project ? 'Update' : 'Create'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddProjectModal;