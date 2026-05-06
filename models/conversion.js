const mongoose = require('mongoose');

const conversionSchema = new mongoose.Schema(
  {
    fromCurrency: {
      type: String,
      required: true,
      uppercase: true,
      trim: true,
    },
    toCurrency: {
      type: String,
      required: true,
      uppercase: true,
      trim: true,
    },
    amount: {
      type: Number,
      required: true,
      min: 0,
    },
    exchangeRate: {
      type: Number,
      required: true,
      min: 0,
    },
    convertedAmount: {
      type: Number,
      required: true,
      min: 0,
    },
    requestMeta: {
      type: Object,
      default: {},
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('Conversion', conversionSchema);
