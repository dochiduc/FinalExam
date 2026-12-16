const mongoose = require('mongoose');
const CollectionPoint = require('../models/CollectionPoint');

const isValidId = (id) => mongoose.Types.ObjectId.isValid(id);

exports.getPoints = async (req, res) => {
  try {
    const { district, status, search } = req.query;
    const query = {};

    if (district) query.district = { $regex: district, $options: 'i' };
    if (status) query.status = status;
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { address: { $regex: search, $options: 'i' } },
      ];
    }

    const points = await CollectionPoint.find(query).sort({ createdAt: -1 });
    return res.status(200).json({ success: true, count: points.length, data: points });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

exports.createPoint = async (req, res) => {
  try {
    const { name, district, address, acceptedTypes, capacityKg, status } = req.body;
    if (!name || !district || !address) {
      return res.status(400).json({ success: false, message: 'Thiếu tên, khu vực hoặc địa chỉ điểm thu gom' });
    }
    const point = await CollectionPoint.create({
      name,
      district,
      address,
      acceptedTypes: acceptedTypes || ['plastic', 'paper'],
      capacityKg: capacityKg ?? 500,
      status: status || 'active',
    });
    return res.status(201).json({ success: true, data: point });
  } catch (err) {
    return res.status(400).json({ success: false, message: err.message });
  }
};

exports.updatePoint = async (req, res) => {
  try {
    const { id } = req.params;
    if (!isValidId(id)) return res.status(400).json({ success: false, message: 'ID không hợp lệ' });

    const updated = await CollectionPoint.findByIdAndUpdate(id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!updated) return res.status(404).json({ success: false, message: 'Không tìm thấy điểm thu gom' });
    return res.status(200).json({ success: true, data: updated });
  } catch (err) {
    return res.status(400).json({ success: false, message: err.message });
  }
};

exports.deletePoint = async (req, res) => {
  try {
    const { id } = req.params;
    if (!isValidId(id)) return res.status(400).json({ success: false, message: 'ID không hợp lệ' });

    const deleted = await CollectionPoint.findByIdAndDelete(id);
    if (!deleted) return res.status(404).json({ success: false, message: 'Không tìm thấy điểm thu gom' });
    return res.status(200).json({ success: true, message: 'Đã xóa điểm thu gom' });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};