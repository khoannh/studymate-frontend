import React, { useState, useEffect } from "react";
import { Modal, Button, Form, Spinner, Alert } from "react-bootstrap";
import { getSchedulesByRoom, createSchedule } from "../services/schedule";
import { useToast } from "../context/ToastContext";

const statusColors = {
  "CHƯA_BẮT_ĐẦU": "secondary",
  "ĐANG_DIỄN_RA": "success",
  "ĐÃ_KẾT_THÚC": "danger",
  "Chưa bắt đầu": "secondary",
  "Đang diễn ra": "success",
  "Đã kết thúc": "danger",
};

const RoomScheduleModal = ({ show, onHide, roomId }) => {
  const toast = useToast();

  const [schedules, setSchedules] = useState([]);
  const [loading, setLoading] = useState(false);

  // --- Phân trang ---
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [pageInput, setPageInput] = useState(1);

  // --- Tạo lịch học ---
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [form, setForm] = useState({
    title: "",
    description: "",
    meetingLink: "",
    startTime: "",
    endTime: "",
  });

  const [emailNotice, setEmailNotice] = useState(false);

  // 🔹 Lấy danh sách lịch học theo phòng (có phân trang)
  const fetchSchedules = async (pageNum = 0) => {
    if (!roomId) return;
    setLoading(true);
    try {
      const res = await getSchedulesByRoom(roomId, {
        pageNumber: pageNum,
        pageSize: 4,
      });
      if (res.code === 200 && res.result) {
        setSchedules(res.result.schedules || []);
        setPage(res.result.pageNumber || 0);
        setTotalPages(res.result.totalPages || 1);
        setPageInput((res.result.pageNumber || 0) + 1);
      } else {
        setSchedules([]);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // 🔹 Chuyển trang
  const handlePageChange = (newPage) => {
    if (newPage >= 0 && newPage < totalPages) fetchSchedules(newPage);
  };

  // 🔹 Khi mở modal → load danh sách
  useEffect(() => {
    if (show) fetchSchedules(0);
  }, [show]);

  // 🔹 Reload khi form đóng
  useEffect(() => {
    if (!showCreateForm && show) fetchSchedules(page);
  }, [showCreateForm]);

  // 🔹 Tạo lịch học mới
  const handleCreateSchedule = async (e) => {
    e.preventDefault();
    try {
      const res = await createSchedule(roomId, form);
      if (res.code === 200 || res.code === 201) {
        toast.showToast({
          message: " Tạo lịch học thành công!",
          variant: "success",
        });

        setShowCreateForm(false);
        setForm({
          title: "",
          description: "",
          meetingLink: "",
          startTime: "",
          endTime: "",
        });

        // Hiển thị thông báo gửi mail
        setEmailNotice(true);
        setTimeout(() => setEmailNotice(false), 4000);

        // Reload danh sách
        setTimeout(() => fetchSchedules(page), 300);
      } else {
        toast.showToast({
          message: res.message || "Không thể tạo lịch học",
          variant: "danger",
        });
      }
    } catch (err) {
      console.error(err);
      toast.showToast({
        message: "Lỗi khi tạo lịch học",
        variant: "danger",
      });
    }
  };

  return (
    <Modal show={show} onHide={onHide} centered size="lg">
      <Modal.Header closeButton>
        <Modal.Title>📅 Lịch học của phòng</Modal.Title>
        {!showCreateForm && (
          <Button
            variant="primary"
            className="ms-auto"
            onClick={() => setShowCreateForm(true)}
          >
            + Tạo lịch học
          </Button>
        )}
      </Modal.Header>

      <Modal.Body>
        {emailNotice && (
          <Alert variant="info" className="text-center fw-semibold">
            📩 Email thông báo đã được gửi đến các thành viên trong phòng.
          </Alert>
        )}

        {/* --- FORM TẠO LỊCH HỌC --- */}
        {showCreateForm ? (
          <Form onSubmit={handleCreateSchedule}>
            <Form.Group className="mb-3">
              <Form.Label>Tên buổi học</Form.Label>
              <Form.Control
                type="text"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                required
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Mô tả</Form.Label>
              <Form.Control
                as="textarea"
                rows={2}
                value={form.description}
                onChange={(e) =>
                  setForm({ ...form, description: e.target.value })
                }
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Link học</Form.Label>
              <Form.Control
                type="text"
                value={form.meetingLink}
                onChange={(e) =>
                  setForm({ ...form, meetingLink: e.target.value })
                }
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Thời gian bắt đầu</Form.Label>
              <Form.Control
                type="datetime-local"
                value={form.startTime}
                onChange={(e) =>
                  setForm({ ...form, startTime: e.target.value })
                }
                required
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Thời gian kết thúc</Form.Label>
              <Form.Control
                type="datetime-local"
                value={form.endTime}
                onChange={(e) => setForm({ ...form, endTime: e.target.value })}
                required
              />
            </Form.Group>

            <div className="d-flex justify-content-end">
              <Button
                variant="secondary"
                className="me-2"
                onClick={() => setShowCreateForm(false)}
              >
                Hủy
              </Button>
              <Button variant="success" type="submit">
                Tạo lịch học
              </Button>
            </div>
          </Form>
        ) : loading ? (
          <div className="d-flex justify-content-center py-3">
            <Spinner animation="border" />
          </div>
        ) : schedules.length === 0 ? (
          <p className="text-muted text-center">Chưa có lịch học nào</p>
        ) : (
          <>
            <div className="list-group mb-3">
              {schedules.map((s) => (
                <div
                  key={s.scheduleID}
                  className={`list-group-item border-start border-4 border-${
                    statusColors[s.status] || "secondary"
                  }`}
                >
                  <div className="d-flex justify-content-between">
                    <h6 className="mb-1 fw-bold">{s.title}</h6>
                    <span
                      className={`badge bg-${
                        statusColors[s.status] || "secondary"
                      }`}
                    >
                      {s.status}
                    </span>
                  </div>
                  <small className="text-muted">
                    🕓 {new Date(s.startTime).toLocaleString()} →{" "}
                    {new Date(s.endTime).toLocaleString()}
                  </small>
                  <div>
                    <a href={s.meetingLink} target="_blank" rel="noreferrer">
                      🔗 {s.meetingLink}
                    </a>
                  </div>
                </div>
              ))}
            </div>

            {/* --- PHÂN TRANG --- */}
            {totalPages > 1 && (
              <div className="pagination-controls d-flex justify-content-center align-items-center gap-3">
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
                    style={{ width: "70px" }}
                    value={pageInput}
                    onChange={(e) => setPageInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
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
          </>
        )}
      </Modal.Body>
    </Modal>
  );
};

export default RoomScheduleModal;
