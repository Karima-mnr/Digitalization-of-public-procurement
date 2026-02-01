const mongoose = require('mongoose');

const MemberCommissionSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  phone: { type: String, default: '' },
  grade: { type: String, default: '' },
  memberId: { type: String, required: true, unique: true },
}, { timestamps: true });

module.exports = mongoose.model('MemberCommission', MemberCommissionSchema);
