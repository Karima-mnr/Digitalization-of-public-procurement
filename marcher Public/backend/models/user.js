const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    namee: String,
    phonneNumber: String,
    email: { type: String, unique: true },
    passwoord: String,
    name_commerceRegister: String,

    role: {
      type: String,
      enum: ["admine", "vendore"],
      default: "vendore"
    },

    isDeleted: { type: Boolean, default: false }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Users", userSchema);
