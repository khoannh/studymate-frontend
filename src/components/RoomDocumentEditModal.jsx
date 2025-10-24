import React, { useState, useEffect } from "react";
import { Modal, Button, Form, Spinner } from "react-bootstrap";
import { updateDocument } from "../services/document";
import { useToast } from "../context/ToastContext";

const RoomDocumentEditModal = ({ show, onHide, document, onUpdateSuccess }) => {
  const toast = useToast();
  const [form, setForm] = useState({
    documentName: "",
    description: "",
    documentURL: "",
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (document) {
      setForm({
        documentName: document.documentName || "",
        description: document.description || "",
        documentURL: document.documentURL || "",
      });
    }
  }, [document]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async () => {
    if (!form.documentName.trim()) {
      toast.showToast({ message: "Tên tài liệu không được để trống", variant: "warning" });
      return;
    }
    setLoading(true);
    try {
      const res = await updateDocument(document.documentID, form);
      if (res.code === 200) {
        toast.showToast({ message: res.message || "Cập nhật thành công!", variant: "success" });
        onUpdateSuccess(); // reload danh sách
        onHide();
      } else {
        toast.showToast({ message: res.message || "Cập nhật thất bại", variant: "warning" });
      }
    } catch (err) {
      toast.showToast({ message: "Lỗi khi cập nhật tài liệu", variant: "danger" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal show={show} onHide={onHide} centered>
      <Modal.Header closeButton>
        <Modal.Title>Chỉnh sửa tài liệu</Modal.Title>
      </Modal.Header>

      <Modal.Body>
        <Form>
          <Form.Group className="mb-3">
            <Form.Label>Tên tài liệu</Form.Label>
            <Form.Control
              type="text"
              name="documentName"
              value={form.documentName}
              onChange={handleChange}
            />
          </Form.Group>

          <Form.Group className="mb-3">
            <Form.Label>Mô tả</Form.Label>
            <Form.Control
              as="textarea"
              name="description"
              rows={3}
              value={form.description}
              onChange={handleChange}
            />
          </Form.Group>

          <Form.Group className="mb-3">
            <Form.Label>Đường dẫn (URL)</Form.Label>
            <Form.Control
              type="text"
              name="documentURL"
              value={form.documentURL}
              onChange={handleChange}
              placeholder="https://example.com"
            />
          </Form.Group>
        </Form>
      </Modal.Body>

      <Modal.Footer>
        <Button variant="secondary" onClick={onHide}>
          Hủy
        </Button>
        <Button variant="primary" onClick={handleSubmit} disabled={loading}>
          {loading ? <Spinner animation="border" size="sm" /> : "Cập nhật"}
        </Button>
      </Modal.Footer>
    </Modal>
  );
};

export default RoomDocumentEditModal;
