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
        // Clear error when user starts typing
        if (error) setError('');
    };

    const { login } = useAuth() || {};
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
    setIsLoading(true);
    setError('');

        try {
            // Validate form
            if (!formData.username || !formData.password) {
                setError('Please fill in all fields');
                toast.showToast({ message: 'Please fill in all fields', variant: 'danger', duration: 3000 });
                return;
            }

                        // Call login from context (which uses the API service)
                        if (!login) throw new Error('Auth not available');
                                    const apiResp = await login({ username: formData.username, password: formData.password });

                                                // apiResp expected: { code, message, result }
                                                const success = isSuccessResponse(apiResp);
                                                const message = (apiResp && apiResp.message) || (success ? 'Login successful' : 'Login failed');
                                                toast.showToast({ message, variant: success ? 'success' : 'danger', duration: 3000 });

                                                if (success) {
                                                    // delay a little so user sees the toast
                                                    setTimeout(() => navigate('/'), 700);
                                                }

        } catch (err) {
            setError('Username or password is incorrect');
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
                                {/* Back to Home Button */}
                                <div className="text-start mb-3">
                                    <Link to="/" className="back-home-btn">
                                        <i className="bi bi-arrow-left me-2"></i>
                                        Back to Home
                                    </Link>
                                </div>

                                {/* Header */}
                                <div className="text-center mb-4">
                                    <div className="login-icon mb-3">
                                        <i className="bi bi-person-circle"></i>
                                    </div>
                                    <h2 className="login-title">Sign in</h2>
                                    <p className="login-subtitle text-muted">
                                        Welcome back to StudyMate
                                    </p>
                                </div>

                                {/* Toasts are handled globally by ToastProvider */}

                                {/* Login Form */}
                                <Form onSubmit={handleSubmit}>
                                    <Form.Group className="mb-3">
                                        <Form.Label className="form-label-custom">
                                            <i className="bi bi-person me-2"></i>
                                            Username
                                        </Form.Label>
                                        <Form.Control
                                            type="text"
                                            name="username"
                                            value={formData.username}
                                            onChange={handleInputChange}
                                            placeholder="Enter your username"
                                            className="form-input-custom"
                                            required
                                        />
                                    </Form.Group>

                                    <Form.Group className="mb-3">
                                        <Form.Label className="form-label-custom">
                                            <i className="bi bi-lock me-2"></i>
                                            Password
                                        </Form.Label>
                                        <div className="password-input-wrapper">
                                            <Form.Control
                                                type={showPassword ? 'text' : 'password'}
                                                name="password"
                                                value={formData.password}
                                                onChange={handleInputChange}
                                                placeholder="Enter your password"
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

                                    {/* Remember me & Forgot password */}
                                    <div className="d-flex justify-content-between align-items-center mb-4">
                                        <Form.Check
                                            type="checkbox"
                                            id="remember-me"
                                            label="Remember me"
                                            className="remember-checkbox"
                                        />
                                        <Link to="/forgot-password" className="forgot-link">
                                            Forgot password?
                                        </Link>
                                    </div>

                                    {/* Login Button */}
                                    <Button
                                        type="submit"
                                        className="btn-login-primary w-100 mb-3"
                                        disabled={isLoading}
                                    >
                                        {isLoading ? (
                                            <>
                                                <span className="spinner-border spinner-border-sm me-2" role="status"></span>
                                                Signing in...
                                            </>
                                        ) : (
                                            <>
                                                <i className="bi bi-box-arrow-in-right me-2"></i>
                                                Sign In
                                            </>
                                        )}
                                    </Button>

                                    {/* Divider */}
                                    <div className="divider">
                                        <span>or</span>
                                    </div>

                                    {/* Social Login */}
                                    <div className="social-login mb-3">
                                        <Button variant="outline-secondary" className="social-btn w-100">
                                            <i className="bi bi-google me-2"></i>
                                            Sign in with Google
                                        </Button>
                                    </div>

                                    {/* Register Link */}
                                    <div className="text-center">
                                        <span className="text-muted">Don't have an account? </span>
                                        <Link to="/register" className="register-link">
                                            Sign up now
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