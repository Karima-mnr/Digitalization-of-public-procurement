// src/admin/Projects/components/ProjectCard.jsx
import React from 'react';
import { 
  Calendar,
  Eye,
  Edit2,
  Trash2,
  FileText,
  CheckCircle,
  Clock,
  Building2
} from 'lucide-react';

const ProjectCard = ({ project, onView, onEdit, onDelete }) => {
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric',
      year: 'numeric'
    });
  };

  return (
    <div className="bg-white rounded-lg border border-gray-200 shadow-sm hover:shadow-md transition-all duration-200 overflow-hidden group">
      {/* Card Header */}
      <div className="p-4 border-b border-gray-100">
        <div className="flex justify-between items-start mb-2">
          <div className="flex items-start">
            <Building2 className="text-blue-500 mt-0.5 mr-2 flex-shrink-0" size={16} />
            <div>
              <h3 className="font-semibold text-gray-900 text-sm leading-tight line-clamp-2">
                {project.name}
              </h3>
              <p className="text-xs text-gray-500 mt-0.5">{project.code}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Card Body */}
      <div className="p-4">
        {/* Type Badge */}
        <div className="mb-3">
          <span className={`px-2.5 py-1 text-xs font-medium rounded-full ${
            project.type === 'consultation' 
              ? 'bg-purple-100 text-purple-800 border border-purple-200' 
              : 'bg-indigo-100 text-indigo-800 border border-indigo-200'
          }`}>
            {project.type}
          </span>
        </div>

        {/* Status & Date */}
        <div className="flex items-center justify-between mb-4">
          <span className={`px-2.5 py-1 text-xs font-medium rounded-full flex items-center ${
            project.announced 
              ? 'bg-green-100 text-green-800 border border-green-200' 
              : 'bg-yellow-100 text-yellow-800 border border-yellow-200'
          }`}>
            {project.announced ? (
              <>
                <CheckCircle size={12} className="mr-1" />
                Announced
              </>
            ) : (
              <>
                <Clock size={12} className="mr-1" />
                In Progress
              </>
            )}
          </span>
          
          <div className="flex items-center text-xs text-gray-500">
            <Calendar size={12} className="mr-1" />
            {formatDate(project.lastUpdated)}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex justify-end space-x-1 pt-3 border-t border-gray-100">
          <button 
            onClick={() => onView(project)}
            className="p-1.5 text-gray-500 hover:text-blue-600 hover:bg-blue-50 rounded transition-colors"
            title="View Details"
          >
            <Eye size={16} />
          </button>
          <button 
            onClick={() => onEdit(project)}
            className="p-1.5 text-gray-500 hover:text-green-600 hover:bg-green-50 rounded transition-colors"
            title="Edit Project"
          >
            <Edit2 size={16} />
          </button>
          <button 
            onClick={() => onDelete(project)}
            className="p-1.5 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded transition-colors"
            title="Delete Project"
          >
            <Trash2 size={16} />
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProjectCard;