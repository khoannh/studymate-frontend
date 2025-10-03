import React, { useEffect, useState, useRef } from 'react';
import { Container, Row, Col, Button, Card } from 'react-bootstrap';
import Header from '../components/Header';
import '../styles/home.css';
import { getRooms } from '../services/rooms';
import { useToast } from '../context/ToastContext';

const Home = () => {
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(0);
  const [size] = useState(9);
  const [totalPages, setTotalPages] = useState(0);
  const [pageInput, setPageInput] = useState(1);
  const toast = useToast();

  const fetchedRef = useRef(false);
  const reqIdRef = useRef(0);
  const mountedRef = useRef(false);

  const fetchRooms = async (requestedPage = 0) => {
    const reqId = ++reqIdRef.current;
    if (!mountedRef.current) return;
    setLoading(true);
    try {
      const resp = await getRooms({ page: requestedPage, size });
      if (resp && (resp.code === 0 || resp.code === 200 || resp.code === 201)) {
        const list = resp.result && resp.result.content ? resp.result.content : [];
        if (mountedRef.current && reqId === reqIdRef.current) {
          setRooms(list);
          if (resp.result && typeof resp.result.totalPages === 'number') setTotalPages(resp.result.totalPages);
          else if (resp.result && typeof resp.result.totalElements === 'number') setTotalPages(Math.max(1, Math.ceil(resp.result.totalElements / size)));
          else setTotalPages(1);
        }
      } else {
        if (resp && resp.message) {
          if ((resp.code === 401 || resp.code === 403) || (resp.status === 401 || resp.status === 403)) {
            toast.showToast({ message: 'Bạn không được phép xem danh sách phòng (401/403). Hãy đăng nhập lại.', variant: 'danger' });
          } else {
            toast.showToast({ message: resp.message, variant: 'warning' });
          }
        }
        if (resp && Array.isArray(resp.result)) {
          if (mountedRef.current && reqId === reqIdRef.current) setRooms(resp.result);
        }
      }
    } catch (e) {
      console.error('Error fetching rooms', e);
      toast.showToast({ message: 'Lỗi khi lấy danh sách phòng', variant: 'danger' });
    } finally {
      if (mountedRef.current && reqId === reqIdRef.current) {
        setLoading(false);
        fetchedRef.current = true;
      }
    }
  };

  useEffect(() => {
    mountedRef.current = true;
    if (!fetchedRef.current) fetchRooms(page);
    // keep the page input in sync with the current page (1-based for users)
    setPageInput(page + 1);
    return () => { mountedRef.current = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [toast]);

  // keep pageInput in sync when page or totalPages change (e.g., pagination clicks)
  useEffect(() => {
    setPageInput(page + 1);
  }, [page, totalPages]);

  return (
    <div className="studystream-layout">
      <Header />

      <div className="content-area">
        <Container fluid>
          <div className="page-header">
            <h1 className="page-title">Home</h1>
          </div>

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

          <Row className="g-4">
            {loading && (
              <div className="text-center w-100 py-4">Loading rooms...</div>
            )}

            {!loading && rooms && rooms.length === 0 && (
              <div className="text-center w-100 py-4">No rooms available.</div>
            )}

            {rooms && rooms.map((r) => (
              <Col md={4} key={r.roomID || r.id || r.roomId}>
                <Card className="focus-room-card">
                  <Card.Body>
                    <div className="room-header d-flex justify-content-between align-items-start">
                      <div>
                        <h5 className="room-title">{r.roomName || r.name || `Room ${r.roomID || r.id || ''}`}</h5>
                        <div className="text-muted small">{r.topic || r.roomDescription || ''}</div>
                      </div>
                      <div className="online-status text-end">
                        <span className="status-dot"></span>
                        <div className="small">{(r.numberOfMembers ?? r.numberOfMember ?? r.currentMembers ?? 0)}/{r.maxNumberOfMembers ?? r.maxMembers ?? r.capacity ?? '-'}</div>
                      </div>
                    </div>
                    <div className="room-actions mt-3 d-flex gap-2">
                      <Button variant="outline-primary" className="btn-view">View room</Button>
                      <Button variant="primary" className="btn-join">Join</Button>
                    </div>
                  </Card.Body>
                </Card>
              </Col>
            ))}
          </Row>

          <div className="d-flex justify-content-center align-items-center my-4">
            <Button variant="outline-secondary" size="sm" className="me-2" disabled={page <= 0 || loading} onClick={() => { if (page > 0) { const np = page - 1; setPage(np); fetchRooms(np); } }}>
              Prev
            </Button>

            

            <div className="d-flex align-items-center mx-2 pagination-center">
              <span className="me-2 d-none d-sm-inline">Trang</span>
              <div className="d-flex align-items-center bg-transparent p-0">
                {/* input shows current page (1-based) */}
                <input
                  type="number"
                  min={1}
                  max={Math.max(1, totalPages)}
                  value={pageInput}
                  onChange={(e) => {
                    const raw = e.target.value;
                    if (raw === '') { setPageInput(''); return; }
                    if (raw.includes('-')) return;
                    const parsed = parseInt(raw, 10);
                    if (Number.isNaN(parsed)) setPageInput('');
                    else setPageInput(parsed);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      let parsed = parseInt(pageInput, 10);
                      if (!Number.isFinite(parsed)) parsed = 1;
                      if (parsed < 1) parsed = 1;
                      const maxP = Math.max(1, totalPages);
                      const bounded = Math.min(parsed, maxP);
                      setPageInput(bounded);
                      const targetZeroBased = bounded - 1;
                      if (targetZeroBased !== page && !loading) {
                        setPage(targetZeroBased);
                        fetchRooms(targetZeroBased);
                      }
                    }
                  }}
                  className="form-control form-control-sm text-center"
                  style={{ width: '64px' }}
                  disabled={loading || totalPages <= 1}
                  aria-label="Go to page"
                />
                <span className="ms-2">/ {Math.max(1, totalPages)}</span>
              </div>
            </div>

            <Button variant="outline-secondary" size="sm" className="ms-2" disabled={page >= (Math.max(1,totalPages)-1) || loading} onClick={() => { const np = Math.min((Math.max(1,totalPages)-1), page+1); setPage(np); fetchRooms(np); }}>
              Next
            </Button>
          </div>
        </Container>
      </div>
    </div>
  );
};

export default Home;
