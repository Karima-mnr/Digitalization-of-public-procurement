// src/admin/Projects/components/AddLotModal.jsx
import React, { useState, useEffect } from 'react';
import { X, Layers, Plus } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const AddLotModal = ({ isOpen, onClose, onSubmit }) => {
  const [lotName, setLotName] = useState('');
  
  // Reset form when modal opens
  useEffect(() => {
    if (isOpen) {
      setLotName('');
    }
  }, [isOpen]);
  
  const handleSubmit = (e) => {
    e.preventDefault();
    if (!lotName.trim()) return;
    
    // Call onSubmit and pass the data
    onSubmit({ name: lotName });
    
    // Reset form and close modal immediately
    setLotName('');
    onClose();
  };
  
  if (!isOpen) return null;
  
  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-gray-900/40 backdrop-blur-sm"
        />
        
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          className="relative w-full max-w-md"
        >
          <div className="bg-white rounded-xl shadow-2xl overflow-hidden border border-gray-200">
            <div className="px-6 py-5 border-b border-gray-100">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="p-2 bg-blue-50 rounded-lg">
                    <Layers className="w-5 h-5 text-blue-600" />
                  </div>
                  <div>
                    <h2 className="text-lg font-semibold text-gray-900">Add New Lot</h2>
                    <p className="text-sm text-gray-500 mt-0.5">Organize items into a lot</p>
                  </div>
                </div>
                <button
                  onClick={onClose}
                  className="p-2 hover:bg-gray-100 rounded-lg"
                >
                  <X className="w-5 h-5 text-gray-500" />
                </button>
              </div>
            </div>
            
            <form onSubmit={handleSubmit} className="p-6">
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Lot Name *
                </label>
                <input
                  type="text"
                  value={lotName}
                  onChange={(e) => setLotName(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                  placeholder="e.g., Computer Equipment, Furniture, Lab Materials"
                  required
                  autoFocus
                />
                <p className="text-xs text-gray-500 mt-2">
                  Suppliers will see this name when bidding
                </p>
              </div>
              
              <div className="flex justify-end space-x-3 pt-4 border-t border-gray-100">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 text-sm font-medium text-gray-700 hover:text-gray-900 hover:bg-gray-50 rounded-3xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-3xl flex items-center"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Add Lot
                </button>
              </div>
            </form>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

export default AddLotModal;