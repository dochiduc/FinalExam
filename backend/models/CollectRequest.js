const mongoose = require('mongoose');

const collectRequestSchema = new mongoose.Schema(
  {
    citizenId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    routeId: { type: mongoose.Schema.Types.ObjectId, ref: 'Route', default: null },
    collectorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    pickupAddress: { type: String, required: [true, 'Vui lòng nhập địa chỉ thu gom'], trim: true },
    estimatedCategories: {
      type: [String],
      enum: ['plastic', 'paper', 'metal', 'ewaste'],
      required: true,
    },
    estimatedWeightKg: { type: Number, default: 1, min: 0.1 },
    citizenImageUrl: { type: String, default: '' },
    note: { type: String, default: '' },
    status: { type: String, enum: ['pending', 'assigned', 'completed', 'cancelled'], default: 'pending' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('CollectRequest', collectRequestSchema);
