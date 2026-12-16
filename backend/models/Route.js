const mongoose = require('mongoose');

const routeSchema = new mongoose.Schema(
  {
    routeCode: { type: String, required: true, unique: true, trim: true },
    routeName: { type: String, required: true, trim: true },
    pointId: { type: mongoose.Schema.Types.ObjectId, ref: 'CollectionPoint', required: true },
    collectorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    scheduleDate: { type: Date, required: true },
    timeSlot: { type: String, default: '07:30 - 11:30' },
    status: { type: String, enum: ['scheduled', 'in_progress', 'completed'], default: 'scheduled' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Route', routeSchema);
