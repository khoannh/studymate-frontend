import React, { useRef, useState } from "react";
import { Modal, Button, Form } from "react-bootstrap";
import { ReactSketchCanvas } from "react-sketch-canvas";

const WhiteboardModal = ({ show, onHide }) => {
  const canvasRef = useRef(null);
  const [strokeColor, setStrokeColor] = useState("#000000");
  const [strokeWidth, setStrokeWidth] = useState(4);

  // 🧽 Xóa toàn bộ
  const handleClear = () => {
    canvasRef.current.clearCanvas();
  };

  // 🔙 Hoàn tác
  const handleUndo = () => {
    canvasRef.current.undo();
  };

  // 💾 Lưu hình
  const handleSave = async () => {
    const dataUrl = await canvasRef.current.exportImage("png");
    const link = document.createElement("a");
    link.href = dataUrl;
    link.download = "whiteboard.png";
    link.click();
  };

  return (
    <Modal show={show} onHide={onHide} size="lg" centered>
      <Modal.Header closeButton>
        <Modal.Title>Bảng trắng</Modal.Title>
      </Modal.Header>
      <Modal.Body>
        {/* ⚙️ Thanh công cụ */}
        <div className="d-flex align-items-center gap-3 mb-3 flex-wrap">
          <Form.Label className="m-0">Màu vẽ:</Form.Label>
          <Form.Control
            type="color"
            value={strokeColor}
            onChange={(e) => setStrokeColor(e.target.value)}
            style={{ width: "60px" }}
          />

          <Form.Label className="m-0">Cỡ nét:</Form.Label>
          <Form.Range
            min={1}
            max={20}
            value={strokeWidth}
            onChange={(e) => setStrokeWidth(parseInt(e.target.value))}
            style={{ width: "150px" }}
          />

          <Button variant="secondary" onClick={handleUndo}>
            Hoàn tác
          </Button>
          <Button variant="danger" onClick={handleClear}>
            Xóa
          </Button>
          <Button variant="success" onClick={handleSave}>
            Lưu ảnh
          </Button>
        </div>

        {/* 🧾 Canvas */}
        <ReactSketchCanvas
          ref={canvasRef}
          strokeColor={strokeColor}
          strokeWidth={strokeWidth}
          width="100%"
          height="500px"
          style={{
            border: "1px solid #ccc",
            borderRadius: "8px",
            background: "#fff",
          }}
        />
      </Modal.Body>
    </Modal>
  );
};

export default WhiteboardModal;
