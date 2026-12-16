const express = require('express');
const router = express.Router();

const authController = require('../controllers/authController');
const pointController = require('../controllers/pointController');
const requestController = require('../controllers/requestController');
const User = require('../models/User');
const {
  getRoutes,
  createRoute,
  updateRoute,
  deleteRoute,
  createRecord,
  getRecords,
  getDashboardStats,
} = require('../controllers/routeAndRecordController');
const { protect, authorize } = require('../middleware/authMiddleware');

// Auth
router.post('/auth/register', authController.register);
router.post('/auth/login', authController.login);
router.get('/auth/profile', protect, authController.getProfile);

// Users (Admin lấy danh sách nhân viên thu gom)
router.get('/users', protect, authorize('admin'), async (req, res) => {
  try {
    const filter = {};
    if (req.query.role) filter.role = req.query.role;
    const users = await User.find(filter).select('_id fullName email phone role');
    return res.status(200).json({ success: true, count: users.length, data: users });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

// Collection Points
router.get('/points', protect, pointController.getPoints);
router.post('/points', protect, authorize('admin'), pointController.createPoint);
router.put('/points/:id', protect, authorize('admin'), pointController.updatePoint);
router.delete('/points/:id', protect, authorize('admin'), pointController.deletePoint);

// Routes
router.get('/routes', protect, authorize('admin', 'collector'), getRoutes);
router.post('/routes', protect, authorize('admin'), createRoute);
router.put('/routes/:id', protect, authorize('admin', 'collector'), updateRoute);
router.delete('/routes/:id', protect, authorize('admin'), deleteRoute);

// Collect Requests
router.get('/requests', protect, requestController.getRequests);
router.post('/requests', protect, authorize('citizen', 'admin'), requestController.createRequest);
router.put('/requests/:id', protect, requestController.updateRequest);
router.put('/requests/:id/assign', protect, authorize('admin'), requestController.assignRequest);
router.delete('/requests/:id', protect, requestController.deleteRequest);

// Waste Records & Dashboard
router.post('/records', protect, authorize('collector', 'admin'), createRecord);
router.get('/records', protect, authorize('admin', 'collector'), getRecords);
router.get('/dashboard/stats', protect, authorize('admin'), getDashboardStats);

module.exports = router;
