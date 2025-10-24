import React, { useState, useEffect } from "react";
import { Modal, Button, Form, Spinner } from "react-bootstrap";
import { getSchedulesByRoom, createSchedule } from "../services/schedule";
import { useToast } from "../context/ToastContext";

const statusColors = {
  "CHƯA_BẮT_ĐẦU": "secondary",
  "ĐANG_DIỄN_RA": "success",
  "ĐÃ_KẾT_THÚC": "danger",
  "Chưa bắt đầu": "secondary",
  "Đang diễn ra": "success",
  "Đã kết thúc": "danger"
};

const RoomScheduleModal = ({ show, onHide, roomId }) => {
  const [schedules, setSchedules] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [form, setForm] = useState({
    title: "",
    description: "",
    meetingLink: "",
    startTime: "",
    endTime: ""
  });
  const toast = useToast();

  const fetchSchedules = async () => {
    if (!roomId) return;
    setLoading(true);
    try {
      const res = await getSchedulesByRoom(roomId);
      if (res.code === 200 && res.result?.schedules) {
        setSchedules(res.result.schedules);
      } else {
        setSchedules([]);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (show) fetchSchedules();
  }, [show]);

  const handleCreateSchedule = async (e) => {
    e.preventDefault();
    try {
      const res = await createSchedule(roomId, form);
      if (res.code === 200) {
        toast.showToast({ message: "Tạo lịch học thành công!", variant: "success" });
        setShowCreateForm(false);
        setForm({ title: "", description: "", meetingLink: "", startTime: "", endTime: "" });
        fetchSchedules();
      } else {
        toast.showToast({ message: res.message || "Không thể tạo lịch học", variant: "danger" });
      }
    } catch (err) {
      console.error(err);
      toast.showToast({ message: "Lỗi khi tạo lịch học", variant: "danger" });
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
                onChange={(e) => setForm({ ...form, description: e.target.value })}
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Link học</Form.Label>
              <Form.Control
                type="text"
                value={form.meetingLink}
                onChange={(e) => setForm({ ...form, meetingLink: e.target.value })}
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Thời gian bắt đầu</Form.Label>
              <Form.Control
                type="datetime-local"
                value={form.startTime}
                onChange={(e) => setForm({ ...form, startTime: e.target.value })}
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
              <Button variant="secondary" className="me-2" onClick={() => setShowCreateForm(false)}>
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
          <div className="list-group">
            {schedules.map((s) => (
              <div key={s.scheduleID} className={`list-group-item border-start border-4 border-${statusColors[s.status] || "secondary"}`}>
                <div className="d-flex justify-content-between">
                  <h6 className="mb-1 fw-bold">{s.title}</h6>
                  <span className={`badge bg-${statusColors[s.status] || "secondary"}`}>
                    {s.status}
                  </span>
                </div>
                <small className="text-muted">
                  🕓 {new Date(s.startTime).toLocaleString()} → {new Date(s.endTime).toLocaleString()}
                </small>
                <div>
                  <a href={s.meetingLink} target="_blank" rel="noreferrer">
                    🔗 {s.meetingLink}
                  </a>
                </div>
              </div>
            ))}
          </div>
        )}
      </Modal.Body>
    </Modal>
  );
};

export default RoomScheduleModal;
