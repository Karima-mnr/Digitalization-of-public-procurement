import React, { useState, useEffect } from 'react';
import { Calendar, Clock, Eye, X, CheckCircle } from 'lucide-react';

const PublishConsultationModal = ({ isOpen, onClose, onSubmit, project }) => {
  const [formData, setFormData] = useState({
    publicationDate:    '',
    submissionDeadline: '',
    offersOpeningTime:  ''  // Now will store datetime string
  });

  const [timeValue, setTimeValue] = useState('09:00'); // Default opening time

  useEffect(() => {
    if (isOpen) {
      const today     = new Date();
      const nextWeek  = new Date(); nextWeek.setDate(today.getDate() + 7);
      const sameDay   = new Date(nextWeek);
      
      // Set default date for offers opening (same as submission deadline)
      const defaultOpeningDate = nextWeek.toISOString().split('T')[0];
      const defaultDateTime = `${defaultOpeningDate}T09:00:00`;
      
      setFormData({
        publicationDate:    today.toISOString().split('T')[0],
        submissionDeadline: nextWeek.toISOString().split('T')[0],
        offersOpeningTime:  defaultDateTime,
      });
      setTimeValue('09:00');
    }
  }, [isOpen]);

  const handleDateChange = (field, value) => {
    const newFormData = { ...formData, [field]: value };
    
    // If changing submission deadline, update offers opening date to same day
    if (field === 'submissionDeadline' && value) {
      const newDateTime = `${value}T${timeValue}:00`;
      newFormData.offersOpeningTime = newDateTime;
    }
    
    setFormData(newFormData);
  };

  const handleTimeChange = (value) => {
    setTimeValue(value);
    // Update the datetime with new time
    if (formData.submissionDeadline) {
      const newDateTime = `${formData.submissionDeadline}T${value}:00`;
      setFormData({ ...formData, offersOpeningTime: newDateTime });
    }
  };

  const handleSubmit = e => {
    e.preventDefault();
    
    // Validate dates
    const pubDate = new Date(formData.publicationDate);
    const deadline = new Date(formData.submissionDeadline);
    const openingTime = new Date(formData.offersOpeningTime);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    if (pubDate < today) {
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
    
    onSubmit(formData);
  };

  // Format datetime for display
  const formatDateTime = (dateTimeStr) => {
    if (!dateTimeStr) return 'Not set';
    const date = new Date(dateTimeStr);
    return date.toLocaleString('en-GB', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
      <div className="bg-white rounded-xl w-full max-w-md max-h-[90vh] overflow-y-auto">

        {/* Header */}
        <div className="px-6 py-4 border-b sticky top-0 bg-white">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-green-100 rounded-lg">
                <CheckCircle className="w-5 h-5 text-green-600"/>
              </div>
              <div>
                <h3 className="font-semibold text-gray-900">Publish Consultation</h3>
                <p className="text-sm text-gray-500">Set visibility timeline</p>
              </div>
            </div>
            <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-lg">
              <X className="w-5 h-5"/>
            </button>
          </div>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6">
          <div className="space-y-5">

            {/* Publication Date */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <div className="flex items-center">
                  <Calendar className="w-4 h-4 mr-2 text-blue-600"/>
                  Publication Date
                </div>
              </label>
              <input 
                type="date"
                value={formData.publicationDate}
                onChange={e => handleDateChange('publicationDate', e.target.value)}
                className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                min={new Date().toISOString().split('T')[0]}
                required
              />
              <p className="text-xs text-gray-500 mt-1">When suppliers can see and start submitting offers</p>
            </div>

            {/* Submission Deadline */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <div className="flex items-center">
                  <Clock className="w-4 h-4 mr-2 text-amber-600"/>
                  Submission Deadline
                </div>
              </label>
              <input 
                type="date"
                value={formData.submissionDeadline}
                onChange={e => handleDateChange('submissionDeadline', e.target.value)}
                className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                min={formData.publicationDate}
                required
              />
              <p className="text-xs text-gray-500 mt-1">Last day for suppliers to submit offers (until 23:59)</p>
            </div>

            {/* Offers Opening Time - Now with TIME picker */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <div className="flex items-center">
                  <Eye className="w-4 h-4 mr-2 text-purple-600"/>
                  Offers Opening Time
                </div>
              </label>
              
              <div className="grid grid-cols-2 gap-3">
                {/* Date picker - same as submission deadline */}
                <div>
                  <input 
                    type="date"
                    value={formData.submissionDeadline}
                    disabled
                    className="w-full px-3 py-2 border rounded-lg bg-gray-50 text-gray-500 cursor-not-allowed"
                  />
                  <p className="text-xs text-gray-400 mt-1">Same day as deadline</p>
                </div>
                
                {/* Time picker */}
                <div>
                  <input 
                    type="time"
                    value={timeValue}
                    onChange={e => handleTimeChange(e.target.value)}
                    className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                    step="60"
                    required
                  />
                  <p className="text-xs text-gray-400 mt-1">Select opening time</p>
                </div>
              </div>
              
              <div className="mt-2">
                <p className="text-xs text-blue-600 flex items-center">
                  <Clock className="w-3 h-3 mr-1" />
                  Offers will open on {formData.submissionDeadline ? new Date(formData.submissionDeadline).toLocaleDateString('en-GB') : 'the deadline date'} at {timeValue}
                </p>
              </div>
            </div>
          </div>

          {/* Timeline Summary */}
          <div className="mt-6 p-4 bg-gray-50 rounded-lg">
            <h4 className="text-sm font-medium text-gray-900 mb-3">Timeline Summary</h4>
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">📅 Publication Date:</span>
                <span className="font-medium">
                  {formData.publicationDate ? new Date(formData.publicationDate).toLocaleDateString('en-GB', {
                    day: 'numeric',
                    month: 'short',
                    year: 'numeric'
                  }) : 'Not set'}
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">⏰ Submission Deadline:</span>
                <span className="font-medium">
                  {formData.submissionDeadline ? new Date(formData.submissionDeadline).toLocaleDateString('en-GB', {
                    day: 'numeric',
                    month: 'short',
                    year: 'numeric'
                  }) + ' (23:59)' : 'Not set'}
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">👁️ Offers Opening Time:</span>
                <span className="font-medium text-purple-600">
                  {formData.submissionDeadline && timeValue ? 
                    `${new Date(formData.submissionDeadline).toLocaleDateString('en-GB', {
                      day: 'numeric',
                      month: 'short',
                      year: 'numeric'
                    })} at ${timeValue}` : 'Not set'}
                </span>
              </div>
            </div>
            
            {/* Status indicator */}
            <div className="mt-3 pt-3 border-t border-gray-200">
              <div className="flex items-center justify-between text-xs">
                <span className="text-gray-500">Submission period:</span>
                <span className="font-medium text-gray-700">
                  {formData.publicationDate && formData.submissionDeadline 
                    ? `${Math.ceil((new Date(formData.submissionDeadline) - new Date(formData.publicationDate)) / (1000 * 60 * 60 * 24))} days`
                    : '—'}
                </span>
              </div>
              <div className="flex items-center justify-between text-xs mt-1">
                <span className="text-gray-500">Opening time:</span>
                <span className="font-medium text-purple-600">
                  {formData.submissionDeadline && timeValue
                    ? `Immediately after deadline at ${timeValue}`
                    : '—'}
                </span>
              </div>
            </div>
          </div>

          {/* Info Note */}
          <div className="mt-4 p-3 bg-blue-50 rounded-lg border border-blue-100">
            <p className="text-xs text-blue-700">
              <strong>Note:</strong> Offers will become visible for evaluation on the deadline date at {timeValue || 'the selected time'}.
              Suppliers cannot submit after the deadline date (23:59).
            </p>
          </div>

          {/* Actions */}
          <div className="mt-6 flex justify-end space-x-3">
            <button type="button" onClick={onClose}
              className="px-4 py-2 border rounded-xl font-bold hover:bg-gray-50 transition-colors">
              Cancel
            </button>
            <button type="submit"
              className="px-4 py-2 bg-green-600 text-white font-bold rounded-xl hover:bg-green-700 transition-colors">
              Publish Consultation
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default PublishConsultationModal;