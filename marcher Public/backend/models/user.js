const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    name: String,
    phoneNumber: String,
    email: { type: String, unique: true },
    password: String,
    name_commerceRegister: String,

    role: {
      type: String,
      enum: ["admin_secondary", "technical_office"],
      default: "vendor"
    },

    isDeleted: { type: Boolean, default: false }
  },
  { timestamps: true }
);

module.exports = mongoose.model("User", userSchema);
