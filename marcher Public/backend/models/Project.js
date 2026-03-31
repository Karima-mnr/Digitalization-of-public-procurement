const mongoose = require("mongoose");

const itemSchema = new mongoose.Schema(
  {
    numLots: {
      type: Number,
      required: true
    },
    designation: {
      type: String,
      required: true
    },
    quantity: {
      type: Number,
      required: true
    },
    price: {
      type: Number,
      required: true
    },
    montant: {
      type: Number,
      default: 0
    }
  },
  { timestamps: true }
);

const lotSchema = new mongoose.Schema({
  lotId: {
    type: Number,
    required: true
  },
  lotName: {
    type: String,
    required: true
  },
  items: {
    type: [itemSchema],
    default: []
  }
});

const projectSchema = new mongoose.Schema(
  {
    projectName: {
      type: String,
      required: true
    },
    type: {
      type: String,
      enum: ["consultation", "bon_commande"],
      required: true
    },
    status: {
      type: String,
      enum: ["draft", "published", "closed", "archived"],
      default: "draft"
    },
    lots: {
      type: [lotSchema],
      default: []
    },
    adminInfo: {
      legalClauses: String,
      procurementMethod: String,
      paymentMethod: String,
      performanceGuarantee: String,
      delayPenalties: String,
      isCompleted: { type: Boolean, default: false }
    },
    
    technicalDocs: {
      quantitativeBill: String,
      descriptiveBill: String,
      selectionCriteria: String,
      duration: String,
      isCompleted: { type: Boolean, default: false }
    },
    publicationDate: {
      type: Date,
      default: null
    },
    submissionDeadline: {
      type: Date,
      default: null
    },
    offersOpeningDate: {
      type: Date,
      default: null
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Project", projectSchema);