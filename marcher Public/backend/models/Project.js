const mongoose = require("mongoose");

const itemSchema = new mongoose.Schema(
  {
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
    lots: {
      type: [lotSchema],
      default: []
    },
    dateDebut: Date,
    dateFin: Date,
    dateOuverture: Date
  },
  { timestamps: true }
);

module.exports = mongoose.model("Project", projectSchema);
