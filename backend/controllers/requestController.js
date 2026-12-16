const mongoose = require('mongoose');
const CollectRequest = require('../models/CollectRequest');

const isValidObjectId = (id) => mongoose.Types.ObjectId.isValid(id);

exports.getRequests = async (req, res) => {
  try {
    const { status, search } = req.query;
    const filter = {};
    if (req.user.role === 'citizen') filter.citizenId = req.user._id;
    else if (req.user.role === 'collector') filter.collectorId = req.user._id;
    if (status) filter.status = status;
    if (search) filter.pickupAddress = { $regex: search, $options: 'i' };

    const requests = await CollectRequest.find(filter)
      .populate('citizenId', 'fullName phone')
      .populate('collectorId', 'fullName phone')
      .populate('routeId', 'routeCode routeName scheduleDate')
      .sort({ createdAt: -1 });

    return res.status(200).json({ success: true, count: requests.length, data: requests });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

exports.createRequest = async (req, res) => {
  try {
    const { pickupAddress, estimatedCategories, estimatedWeightKg, citizenImageUrl, note } = req.body;
    if (!pickupAddress || !Array.isArray(estimatedCategories) || estimatedCategories.length === 0) {
      return res.status(400).json({ success: false, message: 'Địa chỉ thu gom và ít nhất một loại rác là bắt buộc' });
    }
    const created = await CollectRequest.create({
      citizenId: req.user._id,
      pickupAddress,
      estimatedCategories,
      estimatedWeightKg: estimatedWeightKg ?? 1,
      citizenImageUrl: citizenImageUrl || '',
      note: note || '',
    });
    return res.status(201).json({ success: true, data: created });
  } catch (error) {
    return res.status(400).json({ success: false, message: error.message });
  }
};

exports.updateRequest = async (req, res) => {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) return res.status(400).json({ success: false, message: 'ID yêu cầu không hợp lệ' });
    const request = await CollectRequest.findById(id);
    if (!request) return res.status(404).json({ success: false, message: 'Không tìm thấy yêu cầu' });

    const isOwner = request.citizenId.toString() === req.user._id.toString();
    if (req.user.role !== 'admin' && !isOwner) {
      return res.status(403).json({ success: false, message: 'Không có quyền sửa yêu cầu này' });
    }
    if (req.user.role === 'citizen' && request.status !== 'pending') {
      return res.status(400).json({ success: false, message: 'Chỉ có thể sửa/hủy yêu cầu đang chờ xử lý' });
    }

    ['pickupAddress', 'estimatedCategories', 'estimatedWeightKg', 'note', 'status'].forEach((field) => {
      if (req.body[field] !== undefined) request[field] = req.body[field];
    });
    await request.save();
    return res.status(200).json({ success: true, data: request });
  } catch (error) {
    return res.status(400).json({ success: false, message: error.message });
  }
};

exports.assignRequest = async (req, res) => {
  try {
    const { id } = req.params;
    const { routeId, collectorId } = req.body;
    if (!isValidObjectId(id)) return res.status(400).json({ success: false, message: 'ID yêu cầu không hợp lệ' });

    const updated = await CollectRequest.findByIdAndUpdate(
      id,
      { routeId, collectorId, status: 'assigned' },
      { new: true, runValidators: true }
    );
    if (!updated) return res.status(404).json({ success: false, message: 'Không tìm thấy yêu cầu' });
    return res.status(200).json({ success: true, data: updated });
  } catch (error) {
    return res.status(400).json({ success: false, message: error.message });
  }
};

exports.deleteRequest = async (req, res) => {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) return res.status(400).json({ success: false, message: 'ID yêu cầu không hợp lệ' });
    const request = await CollectRequest.findById(id);
    if (!request) return res.status(404).json({ success: false, message: 'Không tìm thấy yêu cầu' });

    const isOwner = request.citizenId.toString() === req.user._id.toString();
    if (req.user.role !== 'admin' && !isOwner) {
      return res.status(403).json({ success: false, message: 'Không có quyền xóa yêu cầu này' });
    }
    await request.deleteOne();
    return res.status(200).json({ success: true, message: 'Đã xóa yêu cầu thành công' });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};
