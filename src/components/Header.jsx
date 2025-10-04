import React from 'react';
import { Navbar, Container, Button, Nav, Image } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import '../styles/header.css';
import logoImage from '../assets/logo.png';
import { useAuth } from '../context/AuthContext';

const Header = () => {
  const { user, logout } = useAuth() || {};

  return (
    <Navbar expand="lg" className="studystream-header">
      <Container fluid>
        {/* LOGO */}
        <Navbar.Brand 
          as={Link} 
          to="/" 
          className="studystream-logo"
        >
          <div className="logo-icon">
            <img src={logoImage} alt="StudyMate Logo" className="logo-image" />
          </div>
        </Navbar.Brand>
        
        <Navbar.Toggle aria-controls="main-navbar-nav" className="border-0" />
        <Navbar.Collapse id="main-navbar-nav">
          
          {/* NAVBAR LINKS */}
          <Nav className="me-auto">
            <Nav.Link as={Link} to="/rooms" className="nav-link-studystream">
              <i className="bi bi-easel me-2"></i>
              Phòng Học
            </Nav.Link>
            <Nav.Link as={Link} to="/documents" className="nav-link-studystream">
              <i className="bi bi-folder me-2"></i>
              Tài liệu
            </Nav.Link>
            <Nav.Link as={Link} to="/pricing" className="nav-link-studystream">
              <i className="bi bi-star me-2"></i>
              Mua Token
            </Nav.Link>
          </Nav>

          {/* AUTH SECTION */}
          <Nav className="gap-2 align-items-center">
            {!user ? (
              <>
                <Button 
                  as={Link} 
                  to="/login" 
                  variant="outline-primary" 
                  className="btn-login"
                >
                  Login
                </Button>
                <Button 
                  as={Link} 
                  to="/register" 
                  variant="primary" 
                  className="btn-register"
                >
                  Create an account
                </Button>
              </>
            ) : (
              <div className="d-flex align-items-center gap-3 user-chip">
                <Image src={user.avatarUrl} roundedCircle width={40} height={40} alt="avatar" />
                  <div className="d-flex flex-column pe-2">
                      <Link to="/account" className="user-name-link">
                          <strong className="user-name">{user.username}</strong>
                      </Link>
                      <small className="text-muted">Tokens: {user.tokens}</small>
                  </div>
                <Button variant="outline-secondary" size="sm" onClick={logout}>Logout</Button>
              </div>
            )}
          </Nav>

        </Navbar.Collapse>
      </Container>
    </Navbar>
  );
};

export default Header;
