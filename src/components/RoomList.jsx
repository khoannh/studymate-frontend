import React, { useEffect, useState, useRef } from 'react';
import { Row, Col, Button, Card, Spinner, Modal } from 'react-bootstrap';
import { useToast } from '../context/ToastContext';
import { getRooms, getRoomById, joinRoom } from '../services/rooms';
import '../styles/roomdetailmodal.css';
import { useAuth } from '../context/AuthContext';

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

  const { requireLogin } = useAuth();

  const mountedRef = useRef(false);

  // 🧩 Hàm lấy danh sách phòng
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
          message: resp?.message || 'Lỗi khi lấy danh sách phòng',
          variant: 'warning',
        });
      }
    } catch (e) {
      toast.showToast({ message: 'Không thể kết nối đến máy chủ', variant: 'danger' });
    } finally {
      if (mountedRef.current) setLoading(false);
    }
  };

  // 🔍 Mở modal xem chi tiết phòng
  const openRoomModal = async (roomId) => {
    requireLogin(async () => {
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
    });
  };

 const handleJoinRoom = (roomId) => {
  requireLogin(async () => {
    if (showModal) setModalLoading(true);
    else setLoading(true);

    try {
      const resp = await joinRoom(roomId);
      if (resp?.code === 0 || resp?.code === 200) {
        toast.showToast({ message: resp.message || 'Tham gia phòng thành công!', variant: 'success' });
        if (showModal) setShowModal(false);
        fetchRooms(page);
      } else {
        toast.showToast({ message: resp?.message || 'Không thể tham gia phòng', variant: 'danger' });
      }
    } catch {
      toast.showToast({ message: 'Đã xảy ra lỗi khi tham gia phòng', variant: 'danger' });
    } finally {
      if (showModal) setModalLoading(false);
      else setLoading(false);
    }
  });
};


  useEffect(() => {
    mountedRef.current = true;
    fetchRooms(0);
    return () => {
      mountedRef.current = false;
    };
  }, []);

  // Khi có tín hiệu refresh từ trang cha (Home)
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
        {!loading && rooms.length === 0 && <div className="text-center w-100 py-4">Chưa có phòng nào.</div>}
        {!loading &&
          rooms.map((r) => (
            <Col md={4} key={r.roomID || r.id || r.roomId}>
              <Card className="room-card shadow-sm border-0 rounded-4 hover-scale">
                <Card.Body className="p-4">
                  <div className="d-flex justify-content-between align-items-start mb-3">
                    <div>
                      <h5 className="fw-bold mb-1 text-dark">{r.roomName || r.name}</h5>
                      <div className="text-muted small">{r.topic || 'Chưa có chủ đề'}</div>
                    </div>
                    <div className="text-end">
                      <div className="small text-muted mb-1">
                        <i className={`bi ${r.public ? 'bi-globe' : 'bi-lock-fill'} me-1`}></i>
                        {r.public ? 'Công khai' : 'Riêng tư'}
                      </div>
                      <div className="fw-semibold small">
                        <i className="bi bi-people-fill text-success me-1"></i>
                        {(r.numberOfMembers ?? 0)}/{(r.maxNumberOfMembers ?? '-')} thành viên
                      </div>
                    </div>
                  </div>

                  <div className="d-flex justify-content-between align-items-center mt-4">
                    <Button
                      variant="outline-primary"
                      className="rounded-pill px-3"
                      onClick={() => openRoomModal(r.roomID || r.id || r.roomId)}
                    >
                      Xem chi tiết
                    </Button>
                    <Button
                      variant="primary"
                      className="rounded-pill px-4 fw-semibold"
                      onClick={() => handleJoinRoom(r.roomID || r.id || r.roomId)}
                    >
                      Tham gia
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
            <i className="bi bi-chevron-left"></i> Trước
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
            Tiếp <i className="bi bi-chevron-right"></i>
          </Button>
        </div>
      )}

      {/* ===== MODAL CHI TIẾT PHÒNG ===== */}
      <Modal show={showModal} onHide={() => setShowModal(false)} centered className="room-detail-modal">
        <Modal.Header closeButton className="border-0 pb-0">
          <Modal.Title className="fw-bold fs-4 text-primary">
            {selectedRoom ? selectedRoom.roomName || selectedRoom.name : 'Chi tiết phòng'}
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
                    className={`bi ${selectedRoom.public ? 'bi-globe2 text-success' : 'bi-lock-fill text-danger'} fs-5`}
                  ></i>
                  <span className="fw-semibold">
                    {selectedRoom.public ? 'Phòng công khai' : 'Phòng riêng tư'}
                  </span>
                </div>
                <span
                  className="badge text-white border-0 px-3 py-2"
                  style={{ backgroundColor: '#ff5f13' }}
                >
                  <i className="bi bi-people-fill me-1 text-white"></i>
                  {selectedRoom.numberOfMembers ?? 0}/{selectedRoom.maxNumberOfMembers ?? '-'} thành viên
                </span>
              </div>

              <div className="bg-light rounded-4 p-3 mb-4">
                <p className="mb-2 text-secondary small">Chủ đề</p>
                <h6 className="fw-semibold mb-3">{selectedRoom.topic || 'Chưa có chủ đề'}</h6>
                <p className="mb-2 text-secondary small">Mô tả</p>
                <p className="text-dark mb-0">{selectedRoom.roomDescription || 'Không có mô tả.'}</p>
              </div>

              <div className="d-flex flex-wrap gap-3 align-items-center justify-content-between">
                <div className="text-secondary small">
                  <i className="bi bi-person-workspace me-1"></i>
                  Chủ phòng:{' '}
                  <span className="fw-semibold text-dark">
                    {selectedRoom.ownerName || 'Không rõ'}
                  </span>
                </div>

                <div className="text-secondary small">
                  <i className="bi bi-calendar-event me-1"></i>
                  Ngày tạo:{' '}
                  <span className="fw-semibold text-dark">
                    {selectedRoom.createdAt
                      ? new Date(selectedRoom.createdAt).toLocaleDateString()
                      : 'Không có dữ liệu'}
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
            Đóng
          </Button>
          <Button
            variant="primary"
            className="rounded-pill px-4 fw-semibold"
            onClick={() => selectedRoom && handleJoinRoom(selectedRoom.roomID || selectedRoom.id || selectedRoom.roomId)}
            disabled={modalLoading}
          >
            {modalLoading ? <Spinner animation="border" size="sm" /> : 'Tham gia phòng'}
          </Button>
        </Modal.Footer>
      </Modal>
    </>
  );
};

export default RoomList;
