const mongoose = require('mongoose');

const collectionPointSchema = new mongoose.Schema(
  {
    name: { type: String, required: [true, 'Tên điểm thu gom là bắt buộc'], trim: true },
    district: { type: String, required: [true, 'Khu vực/Quận là bắt buộc'], trim: true },
    address: { type: String, required: [true, 'Địa chỉ là bắt buộc'], trim: true },
    acceptedTypes: {
      type: [String],
      enum: ['plastic', 'paper', 'metal', 'ewaste'],
      default: ['plastic', 'paper'],
    },
    capacityKg: { type: Number, default: 500, min: 0 },
    status: { type: String, enum: ['active', 'full', 'maintenance'], default: 'active' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('CollectionPoint', collectionPointSchema);
