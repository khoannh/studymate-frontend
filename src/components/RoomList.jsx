import React, { useEffect, useState, useRef } from 'react';
import { Row, Col, Button, Card, Spinner, Modal } from 'react-bootstrap';
import { useToast } from '../context/ToastContext';
import { getRooms, getRoomById, joinRoom } from '../services/rooms';
import '../styles/roomdetailmodal.css';

const RoomList = ({ refreshSignal = 0 }) => {
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(0);
  const [size] = useState(9);
  const [totalPages, setTotalPages] = useState(0);
  const [pageInput, setPageInput] = useState(1);
  const toast = useToast();

  const [showModal, setShowModal] = useState(false);
  const [selectedRoom, setSelectedRoom] = useState(null);
  const [modalLoading, setModalLoading] = useState(false);

  const mountedRef = useRef(false);

  const fetchRooms = async (requestedPage = 0) => {
    setLoading(true);
    try {
      const resp = await getRooms({ page: requestedPage, size });
      if (resp && (resp.code === 0 || resp.code === 200)) {
        const result = resp.result || {};
        setRooms(result.content || []);
        setTotalPages(result.totalPages ?? 0);
      } else {
        toast.showToast({
          message: resp?.message || 'Lỗi lấy danh sách phòng',
          variant: 'warning',
        });
      }
    } catch (e) {
      toast.showToast({ message: 'Không thể kết nối tới máy chủ', variant: 'danger' });
    } finally {
      if (mountedRef.current) setLoading(false);
    }
  };

  const openRoomModal = async (roomId) => {
    setShowModal(true);
    setModalLoading(true);
    setSelectedRoom(null);
    try {
      const resp = await getRoomById(roomId);
      if (resp?.code === 0 || resp?.code === 200) {
        setSelectedRoom(resp.result);
      } else {
        toast.showToast({ message: resp?.message || 'Không thể lấy thông tin phòng', variant: 'danger' });
        setShowModal(false);
      }
    } catch {
      toast.showToast({ message: 'Lỗi khi lấy chi tiết phòng', variant: 'danger' });
      setShowModal(false);
    } finally {
      setModalLoading(false);
    }
  };

  const handleJoinRoom = async (roomId) => {
    if (showModal) setModalLoading(true);
    else setLoading(true);

    try {
      const resp = await joinRoom(roomId);
      if (resp?.code === 0 || resp?.code === 200) {
        toast.showToast({ message: resp.message || 'Tham gia thành công!', variant: 'success' });
        if (showModal) setShowModal(false);
        fetchRooms(page);
      } else {
        toast.showToast({ message: resp?.message || 'Tham gia thất bại', variant: 'danger' });
      }
    } catch {
      toast.showToast({ message: 'Lỗi khi tham gia phòng', variant: 'danger' });
    } finally {
      if (showModal) setModalLoading(false);
      else setLoading(false);
    }
  };

  useEffect(() => {
    mountedRef.current = true;
    fetchRooms(0);
    return () => {
      mountedRef.current = false;
    };
  }, []);

  // Khi nhận tín hiệu refresh từ parent (Home), refetch danh sách phòng về trang 0
  useEffect(() => {
    if (!mountedRef.current) return;
    setPage(0);
    fetchRooms(0);
  }, [refreshSignal]);

  useEffect(() => {
    setPageInput(page + 1);
  }, [page]);

  const handlePageChange = (newPage) => {
    if (newPage >= 0 && newPage < totalPages && newPage !== page && !loading) {
      setPage(newPage);
      fetchRooms(newPage);
    }
  };

  return (
    <>
      {/* ===== DANH SÁCH PHÒNG ===== */}
      <Row className="g-4">
        {loading && (
          <div className="text-center w-100 py-4">
            <Spinner animation="border" /> Đang tải...
          </div>
        )}
        {!loading && rooms.length === 0 && <div className="text-center w-100 py-4">Không có phòng nào.</div>}
        {!loading &&
          rooms.map((r) => (
            <Col md={4} key={r.roomID || r.id || r.roomId}>
              <Card className="room-card shadow-sm border-0 rounded-4 hover-scale">
                <Card.Body className="p-4">
                  <div className="d-flex justify-content-between align-items-start mb-3">
                    <div>
                      <h5 className="fw-bold mb-1 text-dark">{r.roomName || r.name}</h5>
                      <div className="text-muted small">{r.topic || 'No topic'}</div>
                    </div>
                    <div className="text-end">
                      <div className="small text-muted mb-1">
                        <i className={`bi ${r.public ? 'bi-globe' : 'bi-lock-fill'} me-1`}></i>
                        {r.public ? 'Public' : 'Private'}
                      </div>
                      <div className="fw-semibold small">
                        <i className="bi bi-people-fill text-success me-1"></i>
                        {(r.numberOfMembers ?? 0)}/{(r.maxNumberOfMembers ?? '-')}
                      </div>
                    </div>
                  </div>

                  <div className="d-flex justify-content-between align-items-center mt-4">
                    <Button
                      variant="outline-primary"
                      className="rounded-pill px-3"
                      onClick={() => openRoomModal(r.roomID || r.id || r.roomId)}
                    >
                      View room
                    </Button>
                    <Button
                      variant="primary"
                      className="rounded-pill px-4 fw-semibold"
                      onClick={() => handleJoinRoom(r.roomID || r.id || r.roomId)}
                    >
                      Join
                    </Button>
                  </div>
                </Card.Body>
              </Card>
            </Col>
          ))}
      </Row>

      {/* ===== PHÂN TRANG ===== */}
      {!loading && totalPages > 1 && (
        <div className="d-flex justify-content-center align-items-center gap-3 mt-4">
          <Button
            variant="outline-primary"
            className="rounded-pill px-3"
            disabled={page === 0}
            onClick={() => handlePageChange(page - 1)}
          >
            <i className="bi bi-chevron-left"></i> Prev
          </Button>

          <div className="d-flex align-items-center gap-2">
            <input
              type="number"
              className="form-control text-center"
              style={{ width: '70px' }}
              value={pageInput}
              onChange={(e) => setPageInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  const p = parseInt(pageInput, 10) - 1;
                  if (!isNaN(p)) handlePageChange(p);
                }
              }}
            />
            <span className="text-muted small">/ {totalPages}</span>
          </div>

          <Button
            variant="outline-primary"
            className="rounded-pill px-3"
            disabled={page + 1 >= totalPages}
            onClick={() => handlePageChange(page + 1)}
          >
            Next <i className="bi bi-chevron-right"></i>
          </Button>
        </div>
      )}

      {/* ===== MODAL CHI TIẾT PHÒNG ===== */}
      <Modal show={showModal} onHide={() => setShowModal(false)} centered className="room-detail-modal">
        <Modal.Header closeButton className="border-0 pb-0">
          <Modal.Title className="fw-bold fs-4 text-primary">
            {selectedRoom ? selectedRoom.roomName || selectedRoom.name : 'Room Detail'}
          </Modal.Title>
        </Modal.Header>

        <Modal.Body className="px-4 pt-2 pb-4">
          {modalLoading && (
            <div className="text-center my-3">
              <Spinner animation="border" variant="primary" />
            </div>
          )}
          {!modalLoading && selectedRoom && (
            <>
              <div className="d-flex justify-content-between align-items-center mb-3">
                <div className="d-flex align-items-center gap-2">
                  <i
                    className={`bi ${selectedRoom.public ? 'bi-globe2 text-success' : 'bi-lock-fill text-danger'
                      } fs-5`}
                  ></i>
                  <span className="fw-semibold">
                    {selectedRoom.public ? 'Public Room' : 'Private Room'}
                  </span>
                </div>
                <span
                  className="badge text-white border-0 px-3 py-2"
                  style={{ backgroundColor: '#ff5f13' }}
                >
                  <i className="bi bi-people-fill me-1 text-white"></i>
                  {selectedRoom.numberOfMembers ?? 0}/{selectedRoom.maxNumberOfMembers ?? '-'} members
                </span>

              </div>

              <div className="bg-light rounded-4 p-3 mb-4">
                <p className="mb-2 text-secondary small">Topic</p>
                <h6 className="fw-semibold mb-3">{selectedRoom.topic || 'No topic provided'}</h6>
                <p className="mb-2 text-secondary small">Description</p>
                <p className="text-dark mb-0">{selectedRoom.roomDescription || 'No description available.'}</p>
              </div>

              <div className="d-flex flex-wrap gap-3 align-items-center justify-content-between">
                <div className="text-secondary small">
                  <i className="bi bi-person-workspace me-1"></i>
                  Host:{' '}
                  <span className="fw-semibold text-dark">
                    {selectedRoom.ownerName || 'Unknown'}
                  </span>
                </div>

                <div className="text-secondary small">
                  <i className="bi bi-calendar-event me-1"></i>
                  Created:{' '}
                  <span className="fw-semibold text-dark">
                    {selectedRoom.createdAt
                      ? new Date(selectedRoom.createdAt).toLocaleDateString()
                      : 'N/A'}
                  </span>
                </div>
              </div>
            </>
          )}
        </Modal.Body>

        <Modal.Footer className="border-0 pt-0 d-flex justify-content-between px-4">
          <Button
            variant="outline-secondary"
            className="rounded-pill px-4"
            onClick={() => setShowModal(false)}
          >
            Close
          </Button>
          <Button
            variant="primary"
            className="rounded-pill px-4 fw-semibold"
            onClick={() => selectedRoom && handleJoinRoom(selectedRoom.roomID || selectedRoom.id || selectedRoom.roomId)}
            disabled={modalLoading}
          >
            {modalLoading ? <Spinner animation="border" size="sm" /> : 'Join Room'}
          </Button>
        </Modal.Footer>
      </Modal>
    </>
  );
};

export default RoomList;
