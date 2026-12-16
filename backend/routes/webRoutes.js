const express = require('express');
const router = express.Router();

router.get('/', (req, res) => res.redirect('/dashboard'));
router.get('/login', (req, res) => res.render('login', { title: 'Đăng nhập - Waste Collect' }));
router.get('/dashboard', (req, res) => res.render('dashboard', { title: 'Dashboard - Waste Collect' }));
router.get('/points', (req, res) => res.render('points', { title: 'Điểm thu gom - Waste Collect' }));
router.get('/routes', (req, res) => res.render('routes', { title: 'Lịch tuyến - Waste Collect' }));
router.get('/requests', (req, res) => res.render('requests', { title: 'Yêu cầu thu gom - Waste Collect' }));
router.get('/records', (req, res) => res.render('records', { title: 'Khối lượng & Thống kê - Waste Collect' }));

module.exports = router;