// src/admin/Projects/components/AddItemModal.jsx
import React, { useState, useEffect } from 'react';
import { X, Package, Calculator } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const AddItemModal = ({ isOpen, onClose, onSubmit, lotId }) => {
  const [formData, setFormData] = useState({
    designation: '',
    unit: '',
    quantity: 1,
    price: 0,
    descriptiveBill: ''
  });
  
  const [montant, setMontant] = useState(0);
  
  useEffect(() => {
    setMontant(formData.quantity * formData.price);
  }, [formData.quantity, formData.price]);
  
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name === 'designation' || name === 'unit' || name === 'descriptiveBill'
        ? value
        : parseFloat(value) || 0
    }));
  };
  
  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.designation.trim()) return;
    
    onSubmit({
      ...formData,
      montant: montant
    });
    setFormData({
      numLot: lotId,
      designation: '',
      quantity: 1,
      price: 0
    });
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
                  <div className="p-2 bg-purple-50 rounded-lg">
                    <Package className="w-5 h-5 text-purple-600" />
                  </div>
                  <div>
                    <h2 className="text-lg font-semibold text-gray-900">Add Item to Lot {lotId}</h2>
                    <p className="text-sm text-gray-500 mt-0.5">Specify item details</p>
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
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Designation *
                  </label>
                  <input
                    type="text"
                    name="designation"
                    value={formData.designation}
                    onChange={handleChange}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                    placeholder="e.g., Dell Laptop, Office Chair, Microscope"
                    required
                    autoFocus
                  />
                </div>
                <div>
                  <label>Unit *</label>
                  <input
                    type="text"
                    name="unit"
                    value={formData.unit}
                    onChange={handleChange}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                    placeholder="e.g., Dell Laptop, Office Chair, Microscope"
                    required
                    autoFocus
                  />
                </div>

                <div>
                  <label>Description *</label>
                  <textarea
                    name="descriptiveBill"
                    value={formData.descriptiveBill}
                    onChange={handleChange}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                    placeholder="e.g., Dell Laptop, Office Chair, Microscope"
                    required
                    autoFocus
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Quantity
                    </label>
                    <input
                      type="number"
                      name="quantity"
                      value={formData.quantity}
                      onChange={handleChange}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                      min="1"
                      required
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Unit Price (DA)
                    </label>
                    <input
                      type="number"
                      name="price"
                      value={formData.price}
                      onChange={handleChange}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                      min="0"
                      required
                    />
                  </div>
                </div>
                
                <div className="p-4 bg-blue-50 rounded-lg">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center">
                      <Calculator className="w-4 h-4 text-blue-600 mr-2" />
                      <span className="text-sm font-medium text-gray-700">Total Amount</span>
                    </div>
                    <div className="text-lg font-bold text-gray-900">
                      {montant.toLocaleString('fr-DZ')} DA
                    </div>
                  </div>
                  <div className="text-xs text-gray-500 mt-1">
                    Automatically calculated: {formData.quantity} × {formData.price.toLocaleString('fr-DZ')} DA
                  </div>
                </div>
              </div>
              
              <div className="flex justify-end space-x-3 pt-6 mt-6 border-t border-gray-100">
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
                  Add Item
                </button>
              </div>
            </form>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

export default AddItemModal;