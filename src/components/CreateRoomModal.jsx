import React, { useState } from 'react';
import { Modal, Button, Form } from 'react-bootstrap';
import { createRoom } from '../services/rooms';
import { useToast } from '../context/ToastContext';


const CreateRoomModal = ({ show, handleClose, onRoomCreated }) => {
  const initialFormData = {
    roomName: '',
    roomDescription: '',
    topic: '',
    public: true,
    maxNumberOfMembers: 10,
  };
  const [formData, setFormData] = useState(initialFormData);

  const [loading, setLoading] = useState(false);
  const toast = useToast();

  const resetForm = () => {
    setFormData(initialFormData);
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData({
      ...formData,
      [name]: type === 'checkbox' ? checked : value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    const payload = {
      roomName: formData.roomName.trim(),
      roomDescription: formData.roomDescription.trim(),
      topic: formData.topic.trim(),
      public: formData.public,
      maxNumberOfMembers: parseInt(formData.maxNumberOfMembers, 10),
    };

    const res = await createRoom(payload);
    setLoading(false);

    if (res?.code === 200 || res?.code === 201) {
      toast.showToast({ message: 'Tạo room thành công!', variant: 'success' });
      resetForm();
      handleClose();
      if (onRoomCreated) onRoomCreated(res.result || res.data);
    } else {
      toast.showToast({ message: res?.message || 'Tạo room thất bại!', variant: 'danger' });
    }
  };

  return (
    <Modal
      show={show}
      onHide={() => { resetForm(); handleClose(); }}
      centered
      contentClassName="border-0 shadow-lg rounded-4"
    >
      <Modal.Header
        closeButton
        className="border-0 pb-0"
        style={{
          background: 'linear-gradient(135deg, #6a11cb, #2575fc)',
          color: 'white',
          borderTopLeftRadius: '1rem',
          borderTopRightRadius: '1rem',
        }}
      >
        <Modal.Title className="fw-semibold">🎓 Tạo phòng mới</Modal.Title>
      </Modal.Header>

      <Modal.Body className="p-4 bg-light">
        <Form onSubmit={handleSubmit} className="d-flex flex-column gap-3">
          <Form.Group>
            <Form.Label className="fw-medium text-secondary">Tên phòng</Form.Label>
            <Form.Control
              type="text"
              name="roomName"
              value={formData.roomName}
              onChange={handleChange}
              required
              placeholder="Nhập tên phòng..."
              className="rounded-3 shadow-sm border-0"
            />
          </Form.Group>

          <Form.Group>
            <Form.Label className="fw-medium text-secondary">Mô tả</Form.Label>
            <Form.Control
              as="textarea"
              rows={2}
              name="roomDescription"
              value={formData.roomDescription}
              onChange={handleChange}
              placeholder="Mô tả ngắn về phòng"
              className="rounded-3 shadow-sm border-0"
            />
          </Form.Group>

          <Form.Group>
            <Form.Label className="fw-medium text-secondary">Chủ đề (Topic)</Form.Label>
            <Form.Control
              type="text"
              name="topic"
              value={formData.topic}
              onChange={handleChange}
              placeholder="Ví dụ: English, Math..."
              required
              className="rounded-3 shadow-sm border-0"
            />
          </Form.Group>

          <Form.Group>
            <Form.Label className="fw-medium text-secondary">Số lượng thành viên tối đa</Form.Label>
            <Form.Control
              type="number"
              name="maxNumberOfMembers"
              value={formData.maxNumberOfMembers}
              onChange={handleChange}
              min="2"
              max="200"
              className="rounded-3 shadow-sm border-0"
            />
          </Form.Group>

          <Form.Group className="d-flex align-items-center justify-content-between mt-3">
            <Form.Label className="fw-medium mb-0 text-secondary">
              {formData.public ? 'Phòng công khai' : 'Phòng riêng tư'}
            </Form.Label>
            <Form.Check
              type="switch"
              id="public"
              name="public"
              checked={formData.public}
              onChange={handleChange}
              className="fs-5"
            />
          </Form.Group>

          <Button
            variant="primary"
            type="submit"
            className="w-100 rounded-3 fw-semibold mt-3"
            disabled={loading}
            style={{
              background: 'linear-gradient(135deg, #6a11cb, #2575fc)',
              border: 'none',
              transition: '0.3s',
            }}
          >
            {loading ? 'Đang tạo...' : '🚀 Tạo phòng'}
          </Button>
        </Form>
      </Modal.Body>
    </Modal>
  );
};

export default CreateRoomModal;
