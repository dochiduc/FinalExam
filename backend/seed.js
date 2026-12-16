require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('./config/db');
const User = require('./models/User');
const CollectionPoint = require('./models/CollectionPoint');
const CollectRequest = require('./models/CollectRequest');

const seedData = async () => {
  try {
    await connectDB();

    // Xóa các user cũ bị lưu mật khẩu chưa băm
    await User.deleteMany({
      email: { $in: ['admin@wastecollect.vn', 'collector@wastecollect.vn', 'citizen@wastecollect.vn'] },
    });

    // Dùng User.create() để hook pre('save') tự động băm passwordHash bằng bcrypt
    const [admin, collector, citizen] = await User.create([
      {
        fullName: 'Quan tri vien He thong',
        email: 'admin@wastecollect.vn',
        passwordHash: 'Admin@123',
        phone: '0901000001',
        address: 'Trung tam Dieu hanh Moi truong Xanh',
        role: 'admin',
      },
      {
        fullName: 'Nguyen Van Thu (Nhan vien)',
        email: 'collector@wastecollect.vn',
        passwordHash: 'Collector@123',
        phone: '0901000002',
        address: 'Doi thu gom Khu vuc 1',
        role: 'collector',
      },
      {
        fullName: 'Tran Thi Dan (Nguoi dan)',
        email: 'citizen@wastecollect.vn',
        passwordHash: 'Citizen@123',
        phone: '0901000003',
        address: '12 Nguyen Thien Thuat, Nha Trang',
        role: 'citizen',
        greenPoints: 50,
      },
    ]);

    const existingPoints = await CollectionPoint.countDocuments();
    if (existingPoints === 0) {
      await CollectionPoint.create([
        {
          name: 'Tram Tai che Trung tam',
          district: 'Nha Trang',
          address: '45 Le Thanh Ton, Nha Trang',
          acceptedTypes: ['plastic', 'paper', 'metal', 'ewaste'],
          capacityKg: 800,
          status: 'active',
        },
        {
          name: 'Diem Thu gom Xanh Vinh Hai',
          district: 'Nha Trang',
          address: '108 Mai Xuan Thuong, Vinh Hai',
          acceptedTypes: ['plastic', 'paper'],
          capacityKg: 500,
          status: 'active',
        },
      ]);
    }

    const existingReq = await CollectRequest.countDocuments();
    if (existingReq === 0) {
      await CollectRequest.create({
        citizenId: citizen._id,
        pickupAddress: citizen.address,
        estimatedCategories: ['plastic', 'paper'],
        estimatedWeightKg: 4.5,
        note: 'Chai nhua PET va thung carton da xep gon truoc cong',
        status: 'pending',
      });
    }

    console.log('Da tao lai tai khoan voi mat khau da bam bcrypt!');
    console.log('Admin:     admin@wastecollect.vn / Admin@123');
    console.log('Collector: collector@wastecollect.vn / Collector@123');
    console.log('Citizen:   citizen@wastecollect.vn / Citizen@123');

    await mongoose.connection.close();
    process.exit(0);
  } catch (err) {
    console.error('Loi seed du lieu:', err);
    process.exit(1);
  }
};

seedData();
