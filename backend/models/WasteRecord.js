const mongoose = require('mongoose');

const wasteRecordSchema = new mongoose.Schema(
  {
    requestId: { type: mongoose.Schema.Types.ObjectId, ref: 'CollectRequest', required: true, unique: true },
    collectorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    pointId: { type: mongoose.Schema.Types.ObjectId, ref: 'CollectionPoint', default: null },
    items: [
      {
        category: { type: String, enum: ['plastic', 'paper', 'metal', 'ewaste'], required: true },
        weightKg: { type: Number, required: true, min: 0 },
      },
    ],
    totalWeightKg: { type: Number, required: true, min: 0 },
    proofImageUrl: { type: String, default: '' },
    confirmedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

module.exports = mongoose.model('WasteRecord', wasteRecordSchema);
