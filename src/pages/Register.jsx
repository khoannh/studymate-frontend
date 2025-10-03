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
      // basic validation
      if (!formData.username || !formData.password || !formData.confirmPassword || !formData.email) {
        setError('Please fill in all fields');
        toast.showToast({ message: 'Please fill in all fields', variant: 'danger' });
        return;
      }
      if (formData.password !== formData.confirmPassword) {
        setError('Passwords do not match');
        toast.showToast({ message: 'Passwords do not match', variant: 'danger' });
        return;
      }

      const resp = await apiRegister({ username: formData.username, password: formData.password, confirmPassword: formData.confirmPassword, email: formData.email });
      const success = resp && (resp.code === 0 || resp.code === 200 || resp.code === 201);
      toast.showToast({ message: (resp && resp.message) || (success ? 'Registration successful' : 'Registration failed'), variant: success ? 'success' : 'danger' });
      if (success) {
        setTimeout(() => navigate('/login'), 700);
      }
    } catch (err) {
      console.error('Register error', err);
      toast.showToast({ message: 'Registration failed', variant: 'danger' });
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
                <div className="text-start mb-3">
                  <Link to="/" className="back-home-btn">
                    <i className="bi bi-arrow-left me-2"></i>
                    Back to Home
                  </Link>
                </div>

                <div className="text-center mb-4">
                  <div className="login-icon mb-3">
                    <i className="bi bi-person-plus"></i>
                  </div>
                  <h2 className="login-title">Register</h2>
                  <p className="login-subtitle text-muted">Join StudyMate</p>
                </div>

                <Form onSubmit={handleSubmit}>
                  <Form.Group className="mb-3">
                    <Form.Label className="form-label-custom">Username</Form.Label>
                    <Form.Control type="text" name="username" value={formData.username} onChange={handleInputChange} placeholder="Enter username" required />
                  </Form.Group>

                  <Form.Group className="mb-3">
                    <Form.Label className="form-label-custom">Email</Form.Label>
                    <Form.Control type="email" name="email" value={formData.email} onChange={handleInputChange} placeholder="you@example.com" required />
                  </Form.Group>

                  <Form.Group className="mb-3">
                    <Form.Label className="form-label-custom">Password</Form.Label>
                    <div className="password-input-wrapper">
                      <Form.Control type={showPassword ? 'text' : 'password'} name="password" value={formData.password} onChange={handleInputChange} placeholder="Enter password" required />
                      <Button type="button" variant="link" className="password-toggle" onClick={() => setShowPassword(!showPassword)}>
                        <i className={`bi ${showPassword ? 'bi-eye-slash' : 'bi-eye'}`}></i>
                      </Button>
                    </div>
                  </Form.Group>

                  <Form.Group className="mb-3">
                    <Form.Label className="form-label-custom">Confirm Password</Form.Label>
                    <Form.Control type={showPassword ? 'text' : 'password'} name="confirmPassword" value={formData.confirmPassword} onChange={handleInputChange} placeholder="Confirm password" required />
                  </Form.Group>

                  <Button type="submit" className="btn-login-primary w-100 mb-3" disabled={isLoading}>
                    {isLoading ? (<><span className="spinner-border spinner-border-sm me-2" role="status"></span>Creating...</>) : 'Create account'}
                  </Button>

                  <div className="text-center">
                    <span className="text-muted">Already have an account? </span>
                    <Link to="/login" className="register-link">Sign in</Link>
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
