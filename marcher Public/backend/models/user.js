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
      enum: ["admin", "vendor", "controller", "pending"],
      default: "pending"
    },

    isDeleted: { type: Boolean, default: false }
  },
  { timestamps: true }
);

module.exports = mongoose.model("User", userSchema);
