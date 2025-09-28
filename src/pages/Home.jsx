import React from 'react';
import { Container, Row, Col, Button, Card } from 'react-bootstrap';
import Header from '../components/Header';
import { Link } from 'react-router-dom';
import '../styles/home.css';

const Home = () => {
  return (
    <div className="studystream-layout">
      {/* HEADER */}
      <Header />

      {/* MAIN CONTENT AREA */}
      <div className="content-area">
        <Container fluid>
          {/* PAGE TITLE */}
          <div className="page-header">
            <h1 className="page-title">Home</h1>
          </div>

          {/* WELCOME CARD */}
          <Card className="welcome-card mb-4">
            <Card.Body>
              <div className="welcome-content">
                <div className="welcome-text">
                  <h3 className="welcome-title">Welcome to StudyMate!</h3>
                  <p className="welcome-description">
                    Our Focus Rooms are especially designed to elevate your study experience, 
                    getting accountability and motivation from others
                    <i className="bi bi-mortarboard-fill ms-2"></i>
                  </p>
                  <p className="welcome-description">
                    Whether you're a student, a professional, or a ? lifelong learner, 
                    our rooms connect you with others who share your passion for progress.
                    <i className="bi bi-person-fill ms-1"></i>
                    <i className="bi bi-briefcase-fill ms-1"></i>
                    <span className="question-mark">?</span>
                  </p>
                </div>
                <Button variant="outline-primary" className="report-btn">
                  <i className="bi bi-exclamation-circle me-2"></i>
                  Report an issue
                </Button>
              </div>
            </Card.Body>
          </Card>

          {/* FOCUS ROOMS */}
          <Row className="g-4">
              <Col md={4}>
                <Card className="focus-room-card room-1">
                  <Card.Body>
                    <div className="room-header">
                      <h5 className="room-title">Focus Room 1</h5>
                      <div className="online-status">
                        <span className="status-dot"></span>
                        <span className="online-count">449 online</span>
                        <i className="bi bi-info-circle ms-1"></i>
                      </div>
                    </div>
                    <div className="room-actions">
                      <Button variant="outline-primary" className="btn-join-lite">
                        Join lite
                      </Button>
                      <Button variant="primary" className="btn-join">
                        Join
                      </Button>
                    </div>
                  </Card.Body>
                </Card>
              </Col>

              <Col md={4}>
                <Card className="focus-room-card room-2">
                  <Card.Body>
                    <div className="room-header">
                      <h5 className="room-title">Focus Room 2</h5>
                      <div className="online-status">
                        <span className="status-dot"></span>
                        <span className="online-count">50 online</span>
                        <i className="bi bi-info-circle ms-1"></i>
                      </div>
                    </div>
                    <div className="room-actions">
                      <Button variant="outline-primary" className="btn-join-lite">
                        Join lite
                      </Button>
                      <Button variant="primary" className="btn-join">
                        Join
                      </Button>
                    </div>
                  </Card.Body>
                </Card>
              </Col>

              <Col md={4}>
                <Card className="focus-room-card room-3">
                  <Card.Body>
                    <div className="room-header">
                      <h5 className="room-title">"Do Anything" Room</h5>
                      <div className="online-status">
                        <span className="status-dot"></span>
                        <span className="online-count">5 online</span>
                      </div>
                    </div>
                    {/* <div className="room-requirement">
                      <i className="bi bi-lock-fill me-1"></i>
                      <span>Requires sign up</span>
                    </div> */}
                    <div className="room-actions">
                      <Button variant="outline-primary" className="btn-join-lite">
                        Join lite
                      </Button>
                      <Button variant="primary" className="btn-join">
                        Join
                      </Button>
                    </div>
                  </Card.Body>
                </Card>
              </Col>
            </Row>
        </Container>
      </div>
      
    </div>
  );
};

export default Home;
