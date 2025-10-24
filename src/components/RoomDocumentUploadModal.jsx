import React, { useState } from "react";
import { Modal, Button, Form, Spinner } from "react-bootstrap";
import { uploadDocument } from "../services/document";
import { useToast } from "../context/ToastContext";
import "../styles/RoomDocumentUploadModal.css";

const RoomDocumentUploadModal = ({ show, onHide, roomId, onUploadSuccess  }) => {
  const toast = useToast();
  const [form, setForm] = useState({
    documentName: "",
    documentURL: "",
    description: "",
  });
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!form.documentName.trim() || !form.documentURL.trim()) {
      toast.showToast({
        message: "Vui lòng nhập đầy đủ tên và URL tài liệu!",
        variant: "warning",
      });
      return;
    }

    setLoading(true);
    try {
      const res = await uploadDocument(roomId, form);
      if (res.code === 201) {
        toast.showToast({
          message: "Tải tài liệu thành công!",
          variant: "success",
        });
        onUploadSuccess?.(); // reload danh sách
        onHide();
        setForm({ documentName: "", documentURL: "", description: "" });
      } else {
        toast.showToast({
          message: res.message || "Không thể tải tài liệu",
          variant: "danger",
        });
      }
    } catch (err) {
      toast.showToast({ message: "Lỗi khi tải tài liệu", variant: "danger" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal show={show} onHide={onHide} centered>
      <Modal.Header closeButton>
        <Modal.Title>Tải tài liệu lên</Modal.Title>
      </Modal.Header>
      <Modal.Body>
        <Form onSubmit={handleSubmit}>
          <Form.Group className="mb-3">
            <Form.Label>Tên tài liệu</Form.Label>
            <Form.Control
              type="text"
              name="documentName"
              value={form.documentName}
              onChange={handleChange}
              placeholder="Nhập tên tài liệu"
              required
            />
          </Form.Group>

          <Form.Group className="mb-3">
            <Form.Label>URL tài liệu</Form.Label>
            <Form.Control
              type="text"
              name="documentURL"
              value={form.documentURL}
              onChange={handleChange}
              placeholder="https://example.com/..."
              required
            />
          </Form.Group>

          <Form.Group className="mb-3">
            <Form.Label>Mô tả</Form.Label>
            <Form.Control
              as="textarea"
              rows={3}
              name="description"
              value={form.description}
              onChange={handleChange}
              placeholder="Nhập mô tả ngắn về tài liệu"
            />
          </Form.Group>

          <div className="text-end">
            <Button
              variant="secondary"
              className="me-2"
              onClick={onHide}
              disabled={loading}
            >
              Hủy
            </Button>
            <Button
              variant="success"
              type="submit"
              disabled={loading}
            >
              {loading ? (
                <>
                  <Spinner size="sm" animation="border" /> Đang tải...
                </>
              ) : (
                "Tải lên"
              )}
            </Button>
          </div>
        </Form>
      </Modal.Body>
    </Modal>
  );
};

export default RoomDocumentUploadModal;
