const mongoose = require("mongoose");

const vendorQuoteItemSchema = new mongoose.Schema({
  numLot: {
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
  vendorPrice: {
    type: Number,
    required: true
  },
  vendorDescription: {
    type: String,
    default: ""
  },
  vendorMontant: {
    type: Number,
    default: 0
  }
});

const quoteSchema = new mongoose.Schema(
  {
    projectId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Project",
      required: true
    },
    lotId: {
      type: Number,
      required: true
    },
    lotName: {
      type: String,
      required: true
    },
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
      default: ""
    },
    items: {
      type: [vendorQuoteItemSchema],
      default: []
    },
    totalPrice: {
      type: Number,
      default: 0
    },
    status: {
      type: String,
      enum: ["pending", "accepted", "rejected"],
      default: "pending"
    },
    notes: {
      type: String,
      default: ""
    },
    submittedAt: {
      type: Date,
      default: Date.now
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Quote", quoteSchema);
