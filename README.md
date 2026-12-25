# Waste Collect — Nền tảng Quản lý Thu gom & Tái chế Rác thải

## 1. Thông tin sinh viên & dự án
- **Tên dự án:** Waste Collect (Cổng quản lý thu gom tái chế Web & Ứng dụng di động)
- **Họ và tên:** Đỗ Chí Đức (cơ sở user database: `dochiduc`, tài khoản Expo/Snack: `grondwalker`)
- **Lớp:** CD-CNTT18A
- **MSSV:** *(Chưa có trong dữ liệu phiên — cần điền MSSV thực tế trước khi nộp)*

## 2. Liên kết triển khai, API & bản build
- **Backend / Website quản trị (Free Host - Render):** https://waste-collect-web.onrender.com
- **API Base URL:** https://waste-collect-web.onrender.com/api
- **Trang đăng nhập quản trị:** https://waste-collect-web.onrender.com/login
- **Dashboard quản trị:** https://waste-collect-web.onrender.com/dashboard
- **Dự án Expo Snack (mã nguồn di động):** https://snack.expo.dev/@grondwalker/waste-collect
- **Trang build EAS / tải APK (lần build gần nhất):** https://expo.dev/accounts/grondwalker/projects/snack-59fc1ec9-b52a-4779-83d4-e219930744c6/builds/8c763f26-92ad-4bb6-9afd-58ca935f2dac

## 3. Tài khoản trình diễn (dữ liệu giả lập / seed)
| Vai trò | Email | Mật khẩu | Ghi chú |
| :--- | :--- | :--- | :--- |
| Quản trị viên (Admin) | `admin@wastecollect.vn` | `Admin@123` | Đăng nhập Web Dashboard (`/login`) |
| Nhân viên thu gom (Collector) | `collector@wastecollect.vn` | `Collector@123` | Đăng nhập Mobile App, xem & xác nhận thu gom |
| Người dân (Citizen) | `citizen@wastecollect.vn` | `Citizen@123` | Đăng nhập Mobile App, đặt lịch & theo dõi Điểm Xanh |

## 4. Chức năng chính
- **Cổng Web Quản trị (Node.js, Express, Pug, JWT):**
  - Xác thực đăng nhập quản trị qua `/login` và điều hướng `/dashboard`.
  - Theo dõi tổng quan: tổng khối lượng tái chế (kg), yêu cầu chờ xử lý, số lượng hoàn thành, điểm thu gom, thống kê theo loại rác.
  - Quản lý điểm thu gom, lịch tuyến, yêu cầu thu gom, khối lượng & thống kê.
- **Ứng dụng Di động (React Native / Expo SDK 58):**
  - Kết nối REST API qua `axios` (`src/api/client.js`) và lưu token bằng `AsyncStorage`.
  - Màn hình trang chủ (`HomeScreen.js`): hiển thị Điểm Xanh (Citizen) hoặc tiến độ thu gom (Collector), danh sách điểm tập kết, kéo làm mới (`RefreshControl`).
  - Đặt lịch thu gom, lịch sử yêu cầu, xác nhận thu gom kèm ảnh (`expo-image-picker`).
- **Cơ sở dữ liệu (MongoDB Atlas):**
  - Cluster `cluster0.snudrsa.mongodb.net`, database `waste_collect_prod`, khởi tạo dữ liệu mẫu bằng `seed.js`.

## 5. Sơ đồ kiến trúc hệ thống
```text
+-----------------------------------+        HTTPS / REST API        +-----------------------------------+
|   Mobile App (React Native/Expo)  | ------------------------------> |   Backend & Web (Render Free)     |
|   - Citizen / Collector flows     |        JWT Bearer Token         |   - Node.js / Express / Pug       |
|   - AsyncStorage (wc_mobile_token)| <------------------------------ |   - waste-collect-web.onrender... |
+-----------------------------------+                                 +-----------------------------------+
                                                                                   |
                                                                           Mongoose / SRV
                                                                                   v
                                                                      +-----------------------------------+
                                                                      |         MongoDB Atlas             |
                                                                      |   cluster0.snudrsa.mongodb.net    |
                                                                      |   DB: waste_collect_prod          |
                                                                      +-----------------------------------+
