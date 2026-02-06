const mongoose = require('mongoose');

const quoteItemSchema = new mongoose.Schema({
  numLot: { type: String, required: true },
  designation: { type: String, required: true },
  quantity: { type: Number, required: true },
  vendorPrice: { type: Number, required: true },
  vendorDescription: { type: String, required: true },
  vendorMontant: { type: Number, required: true }
});

const quoteSchema = new mongoose.Schema({
  projectId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'Project', 
    required: true 
  },
  lotId: { 
    type: String, 
    required: true 
  },
  
  // Vendor ID (optional - for authenticated vendors)
  vendorId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User', 
    required: false
  },
  
  // Vendor information
  vendorName: { 
    type: String, 
    required: true 
  },
  vendorEmail: { 
    type: String, 
    required: true 
  },
  vendorPhone: { 
    type: String, 
    default: '' 
  },
  
  // Project commitment from vendor
  projectDeadline: {
    type: Date,
    required: false
  },
  warrantyDuration: {
    type: Number,
    required: false
  },
  
  // Quote items
  items: [quoteItemSchema],
  
  // Total amount
  totalAmount: { 
    type: Number, 
    required: true 
  },
  // Tax (TVA) percent and amount
  tvaPercent: {
    type: Number,
    default: 0
  },
  tvaAmount: {
    type: Number,
    default: 0
  },
  // Total including tax
  totalWithTax: {
    type: Number,
    default: 0
  },
  
  // Status
  status: { 
    type: String, 
    enum: ['pending', 'accepted', 'rejected'], 
    default: 'pending' 
  },
  
  // Notes
  notes: { 
    type: String, 
    default: '' 
  },
  
  // Timestamps
  submittedAt: { 
    type: Date, 
    default: Date.now 
  }
}, { 
  timestamps: true 
});

// ⭐ REMOVED THE PRE-SAVE HOOK ENTIRELY
// Total is now calculated in the controller before saving

// Indexes for performance
quoteSchema.index({ projectId: 1, lotId: 1, vendorEmail: 1 });
quoteSchema.index({ vendorId: 1, createdAt: -1 });
quoteSchema.index({ status: 1 });

module.exports = mongoose.model('Quotes', quoteSchema);