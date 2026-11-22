const mongoose = require('mongoose');

const transactionSchema = new mongoose.Schema({
  type: {
    type: String,
    enum: ['CREDIT', 'DEBIT'],
    required: true
  },
  amount: { type: Number, required: true },
  description: { type: String, required: true },
  pnr: { type: String, default: null }, // linked booking PNR if applicable
  balanceAfter: { type: Number, required: true }
}, { timestamps: true });

const userSchema = new mongoose.Schema({
  userId: {
    type: String,
    required: true,
    unique: true,
    index: true
  },
  name: { type: String, required: true },
  email: { type: String, required: true },
  phone: { type: String, required: true },
  walletBalance: { type: Number, default: 0, min: 0 },
  transactions: [transactionSchema]
}, { timestamps: true });

module.exports = mongoose.model('User', userSchema);
