const mongoose = require('mongoose');
const Route = require('../models/Route');
const CollectRequest = require('../models/CollectRequest');
const WasteRecord = require('../models/WasteRecord');
const User = require('../models/User');
const CollectionPoint = require('../models/CollectionPoint');

const isValidId = (id) => mongoose.Types.ObjectId.isValid(id);

// --- ROUTES ---
exports.getRoutes = async (req, res) => {
  try {
    const { status, collectorId } = req.query;
    const filter = {};
    if (status) filter.status = status;
    if (collectorId && isValidId(collectorId)) filter.collectorId = collectorId;
    if (req.user.role === 'collector') filter.collectorId = req.user._id;

    const routes = await Route.find(filter)
      .populate('pointId', 'name district address')
      .populate('collectorId', 'fullName phone')
      .sort({ scheduleDate: -1 });
    return res.status(200).json({ success: true, count: routes.length, data: routes });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

exports.createRoute = async (req, res) => {
  try {
    const { routeCode, routeName, pointId, collectorId, scheduleDate, timeSlot, status } = req.body;
    if (!routeCode || !routeName || !pointId || !collectorId || !scheduleDate) {
      return res.status(400).json({ success: false, message: 'Thiếu thông tin lịch tuyến bắt buộc' });
    }
    if (!isValidId(pointId) || !isValidId(collectorId)) {
      return res.status(400).json({ success: false, message: 'pointId hoặc collectorId không hợp lệ' });
    }
    const route = await Route.create({
      routeCode,
      routeName,
      pointId,
      collectorId,
      scheduleDate,
      timeSlot: timeSlot || '07:30 - 11:30',
      status: status || 'scheduled',
    });
    return res.status(201).json({ success: true, data: route });
  } catch (err) {
    return res.status(400).json({ success: false, message: err.message });
  }
};

exports.updateRoute = async (req, res) => {
  try {
    const { id } = req.params;
    if (!isValidId(id)) return res.status(400).json({ success: false, message: 'ID tuyến không hợp lệ' });

    const updated = await Route.findByIdAndUpdate(id, req.body, { new: true, runValidators: true });
    if (!updated) return res.status(404).json({ success: false, message: 'Không tìm thấy lịch tuyến' });
    return res.status(200).json({ success: true, data: updated });
  } catch (err) {
    return res.status(400).json({ success: false, message: err.message });
  }
};

exports.deleteRoute = async (req, res) => {
  try {
    const { id } = req.params;
    if (!isValidId(id)) return res.status(400).json({ success: false, message: 'ID tuyến không hợp lệ' });

    const deleted = await Route.findByIdAndDelete(id);
    if (!deleted) return res.status(404).json({ success: false, message: 'Không tìm thấy lịch tuyến' });
    return res.status(200).json({ success: true, message: 'Đã xóa lịch tuyến' });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

// --- WASTE RECORDS (Nhân viên xác nhận loại & lượng rác thực tế) ---
exports.createRecord = async (req, res) => {
  try {
    const { requestId, pointId, items, proofImageUrl } = req.body;
    if (!requestId || !isValidId(requestId)) {
      return res.status(400).json({ success: false, message: 'requestId không hợp lệ' });
    }
    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ success: false, message: 'Cần nhập ít nhất một loại rác và khối lượng' });
    }

    const request = await CollectRequest.findById(requestId);
    if (!request) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy yêu cầu thu gom' });
    }

    const totalWeightKg = items.reduce((sum, item) => sum + Number(item.weightKg || 0), 0);

    const record = await WasteRecord.create({
      requestId,
      collectorId: req.user._id,
      pointId: pointId && isValidId(pointId) ? pointId : null,
      items,
      totalWeightKg,
      proofImageUrl: proofImageUrl || '',
    });

    request.status = 'completed';
    await request.save();

    // Cộng điểm xanh cho người dân (10 điểm / kg)
    const earnedPoints = Math.max(10, Math.round(totalWeightKg * 10));
    await User.findByIdAndUpdate(request.citizenId, { $inc: { greenPoints: earnedPoints } });

    return res.status(201).json({ success: true, earnedPoints, data: record });
  } catch (err) {
    return res.status(400).json({ success: false, message: err.message });
  }
};

exports.getRecords = async (req, res) => {
  try {
    const records = await WasteRecord.find()
      .populate('collectorId', 'fullName')
      .populate('pointId', 'name district')
      .sort({ confirmedAt: -1 });
    return res.status(200).json({ success: true, count: records.length, data: records });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

// --- DASHBOARD STATS ---
exports.getDashboardStats = async (req, res) => {
  try {
    const [totalPoints, pendingRequests, completedRequests, weightAgg, byCategoryAgg] = await Promise.all([
      CollectionPoint.countDocuments(),
      CollectRequest.countDocuments({ status: 'pending' }),
      CollectRequest.countDocuments({ status: 'completed' }),
      WasteRecord.aggregate([{ $group: { _id: null, totalKg: { $sum: '$totalWeightKg' } } }]),
      WasteRecord.aggregate([
        { $unwind: '$items' },
        { $group: { _id: '$items.category', weightKg: { $sum: '$items.weightKg' } } },
      ]),
    ]);

    return res.status(200).json({
      success: true,
      data: {
        totalPoints,
        pendingRequests,
        completedRequests,
        totalWasteKg: weightAgg[0]?.totalKg || 0,
        byCategory: byCategoryAgg,
      },
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};