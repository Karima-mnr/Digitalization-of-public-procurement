const mongoose = require("mongoose");

const itemSchema = new mongoose.Schema(
  {
    designation: {
      type: String,
      required: true
    },
    unit: {
      type: String,
      required: true
    },
    quantity: {
      type: Number,
      required: true,
      min: 0
    },
    price: {
      type: Number,
      required: true,
      min: 0
    },
    descriptiveBill: {
      type: String
    }
  },
  { timestamps: true }
);

// Virtual: amount = quantity * price
itemSchema.virtual("amount").get(function () {
  return this.quantity * this.price;
});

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

    // Admin Section
    adminInfo: {
      legalClauses: String,
      procurementMethod: String,
      paymentMethod: String,
      performanceGuarantee: String,
      delayPenalties: String,
      isCompleted: { type: Boolean, default: false },
      completedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" }
    },

    // Technical Office Section
    technicalDocs: {
      lots: {
        type: [lotSchema],
        default: []
      },
      selectionCriteria: String,
      duration: String,
      isCompleted: { type: Boolean, default: false },
      completedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" }
    },

    // Important Dates
    publicationDate: { type: Date, default: null },
    submissionDeadline: { type: Date, default: null },
    offersOpeningTime: { type: Date, default: null },

    // Project Creator (optional)
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" }
  },
  { timestamps: true }
);

projectSchema.set("toJSON", { virtuals: true });
projectSchema.set("toObject", { virtuals: true });

module.exports = mongoose.model("Project", projectSchema);