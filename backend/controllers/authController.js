const jwt = require('jsonwebtoken');
const User = require('../models/User');

const signToken = (id) => jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '7d' });

exports.register = async (req, res) => {
  try {
    const { fullName, email, password, phone, address, role } = req.body;
    if (!fullName || !email || !password) {
      return res.status(400).json({ success: false, message: 'Thiếu họ tên, email hoặc mật khẩu' });
    }
    const exists = await User.findOne({ email: email.toLowerCase() });
    if (exists) {
      return res.status(400).json({ success: false, message: 'Email đã được đăng ký' });
    }
    const safeRole = role === 'collector' ? 'collector' : 'citizen';
    const user = await User.create({ fullName, email, passwordHash: password, phone, address, role: safeRole });
    return res.status(201).json({
      success: true,
      token: signToken(user._id),
      user: { id: user._id, fullName: user.fullName, email: user.email, role: user.role, greenPoints: user.greenPoints },
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Vui lòng nhập email và mật khẩu' });
    }
    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user || !(await user.matchPassword(password))) {
      return res.status(401).json({ success: false, message: 'Email hoặc mật khẩu không đúng' });
    }
    return res.status(200).json({
      success: true,
      token: signToken(user._id),
      user: { id: user._id, fullName: user.fullName, email: user.email, phone: user.phone, address: user.address, role: user.role, greenPoints: user.greenPoints },
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

exports.getProfile = async (req, res) => res.status(200).json({ success: true, user: req.user });
