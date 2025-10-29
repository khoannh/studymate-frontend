import React, { useState } from 'react';
import { Container, Row, Col, Card, Form, Button } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import '../styles/login.css';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { useToast } from '../context/ToastContext';
import { isSuccessResponse } from '../utils/apiHelpers';

const Login = () => {
    const [formData, setFormData] = useState({
        username: '',
        password: ''
    });
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const toast = useToast();

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
        if (error) setError('');
    };

    const { login } = useAuth() || {};
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsLoading(true);
        setError('');

        try {
            if (!formData.username || !formData.password) {
                setError('Vui lòng nhập đầy đủ thông tin');
                toast.showToast({ message: 'Vui lòng nhập đầy đủ thông tin', variant: 'danger', duration: 3000 });
                return;
            }

            if (!login) throw new Error('Auth not available');
            const apiResp = await login({ username: formData.username, password: formData.password });

            const success = isSuccessResponse(apiResp);
            const message = (apiResp && apiResp.message) || (success ? 'Đăng nhập thành công' : 'Đăng nhập thất bại');
            toast.showToast({ message, variant: success ? 'success' : 'danger', duration: 3000 });

            if (success) {
                setTimeout(() => navigate('/'), 700);
            }

        } catch (err) {
            setError('Tên đăng nhập hoặc mật khẩu không đúng');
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

                                {/* Nút quay lại trang chủ */}
                                <div className="text-start mb-3">
                                    <Link to="/" className="back-home-btn">
                                        <i className="bi bi-arrow-left me-2"></i>
                                        Trở về trang chủ
                                    </Link>
                                </div>

                                {/* Tiêu đề */}
                                <div className="text-center mb-4">
                                    <div className="login-icon mb-3">
                                        <i className="bi bi-person-circle"></i>
                                    </div>
                                    <h2 className="login-title">Đăng nhập</h2>
                                    <p className="login-subtitle text-muted">
                                        Vui lòng đăng nhập để tiếp tục sử dụng hệ thống.
                                    </p>
                                </div>

                                {/* Form đăng nhập */}
                                <Form onSubmit={handleSubmit}>
                                    <Form.Group className="mb-3">
                                        <Form.Label className="form-label-custom">
                                            <i className="bi bi-person me-2"></i>
                                            Tên đăng nhập
                                        </Form.Label>
                                        <Form.Control
                                            type="text"
                                            name="username"
                                            value={formData.username}
                                            onChange={handleInputChange}
                                            placeholder="Nhập tên đăng nhập"
                                            className="form-input-custom"
                                            required
                                        />
                                    </Form.Group>

                                    <Form.Group className="mb-3">
                                        <Form.Label className="form-label-custom">
                                            <i className="bi bi-lock me-2"></i>
                                            Mật khẩu
                                        </Form.Label>
                                        <div className="password-input-wrapper">
                                            <Form.Control
                                                type={showPassword ? 'text' : 'password'}
                                                name="password"
                                                value={formData.password}
                                                onChange={handleInputChange}
                                                placeholder="Nhập mật khẩu"
                                                className="form-input-custom password-input"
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

                                    {/* Ghi nhớ & Quên mật khẩu */}
                                    <div className="d-flex justify-content-between align-items-center mb-4">
                                        <Form.Check
                                            type="checkbox"
                                            id="remember-me"
                                            label="Ghi nhớ đăng nhập"
                                            className="remember-checkbox"
                                        />
                                        <Link to="/forgot-password" className="forgot-link">
                                            Quên mật khẩu?
                                        </Link>
                                    </div>

                                    {/* Nút đăng nhập */}
                                    <Button
                                        type="submit"
                                        className="btn-login-primary w-100 mb-3"
                                        disabled={isLoading}
                                    >
                                        {isLoading ? (
                                            <>
                                                <span className="spinner-border spinner-border-sm me-2" role="status"></span>
                                                Đang đăng nhập...
                                            </>
                                        ) : (
                                            <>
                                                <i className="bi bi-box-arrow-in-right me-2"></i>
                                                Đăng nhập
                                            </>
                                        )}
                                    </Button>

                                    {/* Đường kẻ phân tách
                                    <div className="divider">
                                        <span>hoặc</span>
                                    </div>

                                    {/* Đăng nhập với Google */}
                                    {/* <div className="social-login mb-3">
                                        <Button variant="outline-secondary" className="social-btn w-100">
                                            <i className="bi bi-google me-2"></i>
                                            Đăng nhập với Google
                                        </Button>
                                    </div> */} 

                                    {/* Liên kết đăng ký */}
                                    <div className="text-center">
                                        <span className="text-muted">Chưa có tài khoản? </span>
                                        <Link to="/register" className="register-link">
                                            Đăng ký ngay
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

export default Login;
