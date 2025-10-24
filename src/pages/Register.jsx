import React, { useState } from 'react';
import { Container, Row, Col, Card, Form, Button } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import '../styles/login.css';
import { register as apiRegister } from '../services/register';
import { useNavigate } from 'react-router-dom';
import { useToast } from '../context/ToastContext';

const Register = () => {
  const [formData, setFormData] = useState({ username: '', email: '', password: '', confirmPassword: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const toast = useToast();
  const navigate = useNavigate();

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (error) setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    try {
      // ✅ Kiểm tra dữ liệu đầu vào
      if (!formData.username || !formData.password || !formData.confirmPassword || !formData.email) {
        setError('Vui lòng nhập đầy đủ thông tin');
        toast.showToast({ message: 'Vui lòng nhập đầy đủ thông tin', variant: 'danger' });
        return;
      }
      if (formData.password !== formData.confirmPassword) {
        setError('Mật khẩu xác nhận không khớp');
        toast.showToast({ message: 'Mật khẩu xác nhận không khớp', variant: 'danger' });
        return;
      }

      // ✅ Gọi API đăng ký
      const resp = await apiRegister({
        username: formData.username,
        password: formData.password,
        confirmPassword: formData.confirmPassword,
        email: formData.email
      });

      const success = resp && (resp.code === 0 || resp.code === 200 || resp.code === 201);
      toast.showToast({
        message: (resp && resp.message) || (success ? 'Đăng ký tài khoản thành công' : 'Đăng ký thất bại'),
        variant: success ? 'success' : 'danger'
      });

      if (success) {
        setTimeout(() => navigate('/login'), 700);
      }
    } catch (err) {
      console.error('Lỗi khi đăng ký', err);
      toast.showToast({ message: 'Đăng ký thất bại, vui lòng thử lại', variant: 'danger' });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="login-page">
      <Container>
        <Row className="justify-content-center align-items-center min-vh-100">
          <Col md={6} lg={5} xl={4}>
            <Card className="login-card shadow-lg border-0">
              <Card.Body className="p-4">

                {/* 🔙 Quay lại trang chủ */}
                <div className="text-start mb-3">
                  <Link to="/" className="back-home-btn">
                    <i className="bi bi-arrow-left me-2"></i>
                    Trở về trang chủ
                  </Link>
                </div>

                {/* Tiêu đề */}
                <div className="text-center mb-4">
                  <div className="login-icon mb-3">
                    <i className="bi bi-person-plus"></i>
                  </div>
                  <h2 className="login-title">Đăng ký tài khoản</h2>
                  <p className="login-subtitle text-muted">
                    Tạo tài khoản mới để tham gia StudyMate 🚀
                  </p>
                </div>

                {/* Form đăng ký */}
                <Form onSubmit={handleSubmit}>
                  <Form.Group className="mb-3">
                    <Form.Label className="form-label-custom">Tên đăng nhập</Form.Label>
                    <Form.Control
                      type="text"
                      name="username"
                      value={formData.username}
                      onChange={handleInputChange}
                      placeholder="Nhập tên đăng nhập"
                      required
                    />
                  </Form.Group>

                  <Form.Group className="mb-3">
                    <Form.Label className="form-label-custom">Email</Form.Label>
                    <Form.Control
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleInputChange}
                      placeholder="you@example.com"
                      required
                    />
                  </Form.Group>

                  <Form.Group className="mb-3">
                    <Form.Label className="form-label-custom">Mật khẩu</Form.Label>
                    <div className="password-input-wrapper">
                      <Form.Control
                        type={showPassword ? 'text' : 'password'}
                        name="password"
                        value={formData.password}
                        onChange={handleInputChange}
                        placeholder="Nhập mật khẩu"
                        required
                      />
                      <Button
                        type="button"
                        variant="link"
                        className="password-toggle"
                        onClick={() => setShowPassword(!showPassword)}
                      >
                        <i className={`bi ${showPassword ? 'bi-eye-slash' : 'bi-eye'}`}></i>
                      </Button>
                    </div>
                  </Form.Group>

                  <Form.Group className="mb-3">
                    <Form.Label className="form-label-custom">Xác nhận mật khẩu</Form.Label>
                    <Form.Control
                      type={showPassword ? 'text' : 'password'}
                      name="confirmPassword"
                      value={formData.confirmPassword}
                      onChange={handleInputChange}
                      placeholder="Nhập lại mật khẩu"
                      required
                    />
                  </Form.Group>

                  {/* Nút đăng ký */}
                  <Button type="submit" className="btn-login-primary w-100 mb-3" disabled={isLoading}>
                    {isLoading ? (
                      <>
                        <span className="spinner-border spinner-border-sm me-2" role="status"></span>
                        Đang tạo tài khoản...
                      </>
                    ) : (
                      'Tạo tài khoản'
                    )}
                  </Button>

                  {/* Liên kết đăng nhập */}
                  <div className="text-center">
                    <span className="text-muted">Đã có tài khoản? </span>
                    <Link to="/login" className="register-link">
                      Đăng nhập ngay
                    </Link>
                  </div>
                </Form>
              </Card.Body>
            </Card>
          </Col>
        </Row>
      </Container>
    </div>
  );
};

export default Register;
