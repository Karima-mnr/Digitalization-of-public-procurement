import React, { useState, useEffect } from 'react';
import { Calendar, Clock, Eye, X, CheckCircle } from 'lucide-react';

const PublishConsultationModal = ({ isOpen, onClose, onSubmit, project }) => {
  const [formData, setFormData] = useState({
    publicationDate: '',
    submissionDeadline: '',
    offersOpeningDate: ''
  });

  useEffect(() => {
    if (isOpen) {
      const today = new Date();
      const nextWeek = new Date();
      nextWeek.setDate(today.getDate() + 7);
      const twoWeeks = new Date();
      twoWeeks.setDate(today.getDate() + 14);

      setFormData({
        publicationDate: today.toISOString().split('T')[0],
        submissionDeadline: nextWeek.toISOString().split('T')[0],
        offersOpeningDate: twoWeeks.toISOString().split('T')[0]
      });
    }
  }, [isOpen]);

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(formData);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
      <div className="bg-white rounded-xl w-full max-w-md">
        {/* Header */}
        <div className="px-6 py-4 border-b">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-green-100 rounded-lg">
                <CheckCircle className="w-5 h-5 text-green-600" />
              </div>
              <div>
                <h3 className="font-semibold text-gray-900">Publish Consultation</h3>
                <p className="text-sm text-gray-500">Set visibility timeline</p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-2 hover:bg-gray-100 rounded-lg"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6">
          <div className="space-y-4">
            {/* Publication Date */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <div className="flex items-center">
                  <Calendar className="w-4 h-4 mr-2 text-blue-600" />
                  Publication Date
                </div>
              </label>
              <input
                type="date"
                value={formData.publicationDate}
                onChange={(e) => setFormData({...formData, publicationDate: e.target.value})}
                className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                min={new Date().toISOString().split('T')[0]}
                required
              />
              <p className="text-xs text-gray-500 mt-1">
                When suppliers can see and start submitting offers
              </p>
            </div>

            {/* Submission Deadline */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <div className="flex items-center">
                  <Clock className="w-4 h-4 mr-2 text-amber-600" />
                  Submission Deadline
                </div>
              </label>
              <input
                type="date"
                value={formData.submissionDeadline}
                onChange={(e) => setFormData({...formData, submissionDeadline: e.target.value})}
                className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                min={formData.publicationDate}
                required
              />
              <p className="text-xs text-gray-500 mt-1">
                Last day for suppliers to submit offers
              </p>
            </div>

            {/* Offers Opening Date */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <div className="flex items-center">
                  <Eye className="w-4 h-4 mr-2 text-purple-600" />
                  Offers Opening Date
                </div>
              </label>
              <input
                type="date"
                value={formData.offersOpeningDate}
                onChange={(e) => setFormData({...formData, offersOpeningDate: e.target.value})}
                className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                min={formData.submissionDeadline}
                required
              />
              <p className="text-xs text-gray-500 mt-1">
                When you can view and evaluate offers (ensures fairness)
              </p>
            </div>
          </div>

          {/* Timeline Summary */}
          <div className="mt-6 p-4 bg-gray-50 rounded-lg">
            <h4 className="text-sm font-medium text-gray-900 mb-3">Timeline Summary</h4>
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Visible to suppliers:</span>
                <span className="font-medium">
                  {formData.publicationDate ? new Date(formData.publicationDate).toLocaleDateString() : ''}
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Offers accepted until:</span>
                <span className="font-medium">
                  {formData.submissionDeadline ? new Date(formData.submissionDeadline).toLocaleDateString() : ''}
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Offers visible from:</span>
                <span className="font-medium">
                  {formData.offersOpeningDate ? new Date(formData.offersOpeningDate).toLocaleDateString() : ''}
                </span>
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="mt-6 flex justify-end space-x-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 border rounded-xl font-bold hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-green-600 text-white font-bold rounded-xl hover:bg-green-700"
            >
              Publish Consultation
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default PublishConsultationModal;