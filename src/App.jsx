import Home from './pages/Home';
import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import 'bootstrap/dist/css/bootstrap.min.css';
// RẤT QUAN TRỌNG: Import Bootstrap Icons để các icon (bi bi-search, bi-plus...) hiển thị
import 'bootstrap-icons/font/bootstrap-icons.css'; 
import './App.css'
import './styles/custom.css'
import Login from './pages/Login';
import Register from './pages/Register';
import AccountPage from "./pages/AccountPage.jsx";
import UpdateAccountPage from "./pages/UpdateAccountPage.jsx";
import RenewPasswordPage from "./pages/RenewPasswordPage.jsx";
import PricingPage from "./pages/PricingPage.jsx";
import AboutUs from "./pages/AboutUs";
import RoomLayout from './pages/RoomLayout.jsx';
import TopicManagementPage from "./pages/TopicManagementPage.jsx";
import PackageManagementPage from "./pages/PackageManagementPage.jsx";
import CreateReportPage from "./pages/CreateReportPage.jsx";
import ReportManagementPage from "./pages/ReportManagementPage.jsx";
import UserManagementPage from "./pages/UserManagementPage.jsx";
import Quiz from "./pages/Quiz.jsx";
import AdminDashboardPage from "./pages/AdminDashboardPage.jsx";
import PaymentSuccess from "./pages/PaymentSuccess.jsx";
import PaymentCancel from "./pages/PaymentCancel.jsx";
import UserProfilePage from "./pages/UserProfilePage.jsx";
// Component Placeholder cho các trang chưa xây dựng (Tạm thời)
const Placeholder = ({ title }) => (
    <div style={{ backgroundColor: '#f0f8ff', minHeight: '100vh', padding: '100px', textAlign: 'center' }}>
        <h1 className="text-primary">{title}</h1>
        <p className="lead">OMG 😱 Bạn đã vào nhầm đường dẫn rồi !</p>
    </div>
);

const App = () => {

  return (
    // BrowserRouter bao bọc toàn bộ ứng dụng
    <Router>
      <Routes>
        {/* ---------------------------------- */}
        {/* I. PUBLIC ROUTES (Truy cập không cần đăng nhập) */}
        {/* ---------------------------------- */}

        {/* Trang chủ - Landing Page */}
        <Route path="/" element={<Home />} />
        
        {/* Trang Auth - Sắp xây dựng */}
        <Route path="/login" element={<Login/>} />
        <Route path="/register" element={<Register/>} />
        <Route path="/about" element={<AboutUs />} />
        {/* route có id */}
        <Route path="/room/:roomId" element={<RoomLayout />} />

        {/* route không id */}
        <Route path="/room" element={<RoomLayout />} />

        {/* Các trang Điều hướng phụ */}
        <Route path="/rooms" element={<Placeholder title="Danh sách Phòng Học" />} />
        <Route path="/documents" element={<Placeholder title="Kho Tài liệu" />} />
        <Route path="/pricing" element={<PricingPage />} />
        <Route path="/payment-success" element={<PaymentSuccess />} />
        <Route path="/payment-cancel" element={<PaymentCancel />} />
        <Route path="/update-account" element={<UpdateAccountPage />} />
        <Route path="/renew-password" element={<RenewPasswordPage />} />
        <Route path="/account" element={<AccountPage/>} />
        {/* ---------------------------------- */}
        {/* II. USER ROUTES (Truy cập sau khi đăng nhập) */}
        {/* ---------------------------------- */}
        <Route path="/quiz/:quizSetId" element={<Quiz />} />
        {/* Trang Room chi tiết (Sẽ cần bảo vệ bằng Auth Guard sau) */}
        <Route path="/room/:id" element={<Placeholder title="Phòng Học Nhóm" />} />
        <Route path="/profile" element={<Placeholder title="Trang Cá Nhân" />} />

        {/* Các trang khác */}
        <Route path="/contact" element={<Placeholder title="Liên Hệ" />} />
        <Route path="/terms" element={<Placeholder title="Điều Khoản Dịch Vụ" />} />
        <Route path="/faq" element={<Placeholder title="Câu hỏi thường gặp" />} />
          <Route path="/admin/topics" element={<TopicManagementPage />} />
          <Route path="/admin/packages" element={<PackageManagementPage />} />
          <Route path="/create-report" element={<CreateReportPage />} />
          <Route path="/admin/reports" element={<ReportManagementPage />} />
          <Route path="/admin/users" element={<UserManagementPage />} />
          <Route path="/admin/dashboard" element={<AdminDashboardPage />} />
          <Route path="/users/:username" element={<UserProfilePage />} />
        {/* 404 - Not Found */}
        <Route path="*" element={<Placeholder title="404 - Trang không tồn tại" />} />

      </Routes>
    </Router>
  )
};

export default App
