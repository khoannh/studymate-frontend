import React, { useState, useEffect } from "react";
import { Modal, Button, Table, Spinner } from "react-bootstrap";
import { getDocumentsByRoom, deleteDocument } from "../services/document";
import { useToast } from "../context/ToastContext";
import "../styles/RoomDocumentModal.css";
import RoomDocumentUploadModal from "./RoomDocumentUploadModal";
import RoomDocumentEditModal from "./RoomDocumentEditModal";

const RoomDocumentModal = ({ show, onHide, roomId }) => {
  const toast = useToast();
  const [docs, setDocs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [pageInput, setPageInput] = useState(1);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [editingDoc, setEditingDoc] = useState(null);


  // === FETCH DANH SÁCH TÀI LIỆU ===
  const fetchDocs = async (pageNum = 0) => {
    if (!roomId) return;
    setLoading(true);
    try {
      const res = await getDocumentsByRoom(roomId, pageNum, 4);
      if (res.code === 200 && res.result) {
        const data = res.result;
        setDocs(data.documents || []);
        setTotalPages(data.totalPages || 1);
        setPage(data.pageNumber || 0);
        setPageInput((data.pageNumber || 0) + 1);
      } else {
        toast.showToast({
          message: res.message || "Không tải được tài liệu",
          variant: "warning",
        });
      }
    } catch (err) {
      toast.showToast({
        message: "Lỗi khi tải tài liệu",
        variant: "danger",
      });
    } finally {
      setLoading(false);
    }
  };

  // === CHUYỂN TRANG ===
  const handlePageChange = (newPage) => {
    if (newPage >= 0 && newPage < totalPages) fetchDocs(newPage);
  };

  // === XÓA TÀI LIỆU (thật bằng API) ===
  const handleDelete = async (docId) => {
    if (!window.confirm("Bạn có chắc muốn xóa tài liệu này không?")) return;

    try {
      const res = await deleteDocument(docId);

      if (res.code === 200) {
        toast.showToast({
          message: "Xóa tài liệu thành công!",
          variant: "success",
        });
        // Cập nhật danh sách tài liệu ngay mà không cần reload
        setDocs((prev) => prev.filter((d) => d.documentID !== docId));
      } else {
        toast.showToast({
          message: res.message || "Không thể xóa tài liệu",
          variant: "warning",
        });
      }
    } catch (err) {
      console.error("Error deleting document:", err);
      toast.showToast({
        message: "Lỗi khi xóa tài liệu",
        variant: "danger",
      });
    }
  };


  const handleEdit = (doc) => {
    setEditingDoc(doc);
  };

  // === Lấy dữ liệu khi mở modal ===
  useEffect(() => {
    if (show) fetchDocs(page);
  }, [show]);

  return (
    <>
      {/* === MODAL DANH SÁCH TÀI LIỆU === */}
      <Modal show={show} onHide={onHide} size="lg" centered>
        <Modal.Header closeButton>
          <Modal.Title>Danh sách tài liệu</Modal.Title>
          <div className="upload-btn-container">
            <Button
              size="sm"
              variant="success"
              onClick={() => setShowUploadModal(true)} // ✅ mở modal upload
            >
              <i className="bi bi-upload"></i> Tải tài liệu lên
            </Button>
          </div>
        </Modal.Header>

        <Modal.Body>
          {loading ? (
            <div className="text-center py-3">
              <Spinner animation="border" size="sm" /> Đang tải...
            </div>
          ) : docs.length === 0 ? (
            <div className="text-center text-muted small">
              Không có tài liệu nào trong phòng này.
            </div>
          ) : (
            <Table bordered hover responsive size="sm" className="text-center align-middle">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Tên tài liệu</th>
                  <th>Mô tả</th>
                  <th>Người upload</th>
                  <th>Ngày upload</th>
                  <th>Thao tác</th>
                </tr>
              </thead>
              <tbody>
                {docs.map((doc, i) => (
                  <tr key={doc.documentID}>
                    <td>{i + 1 + page * 10}</td>
                    <td className="text-start">{doc.documentName}</td>
                    <td className="text-start">{doc.description}</td>
                    <td>{doc.uploader}</td>
                    <td>{new Date(doc.uploadedAt).toLocaleString()}</td>
                    <td>
                      <div className="d-flex justify-content-center gap-2">
                        <Button
                          size="sm"
                          variant="outline-primary"
                          onClick={() => window.open(doc.documentURL, "_blank")}
                        >
                          <i className="bi bi-eye"></i>
                        </Button>
                        <Button
                          size="sm"
                          variant="outline-warning"
                          onClick={() => handleEdit(doc)}
                        >
                          <i className="bi bi-pencil"></i>
                        </Button>
                        <Button
                          size="sm"
                          variant="outline-danger"
                          onClick={() => handleDelete(doc.documentID)}
                        >
                          <i className="bi bi-trash"></i>
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </Table>
          )}

          {/* === PHÂN TRANG === */}
          {!loading && totalPages > 1 && (
            <div className="pagination-controls">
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
        </Modal.Body>
      </Modal>

      {/* === MODAL UPLOAD TÀI LIỆU === */}
      <RoomDocumentUploadModal
        show={showUploadModal}
        onHide={() => setShowUploadModal(false)}
        roomId={roomId}
        onUploadSuccess={() => {
          setShowUploadModal(false);
          fetchDocs(page); // reload lại danh sách
        }}
      />
      {/* === MODAL CHỈNH SỬA TÀI LIỆU === */}
      <RoomDocumentEditModal
        show={!!editingDoc}
        onHide={() => setEditingDoc(null)}
        document={editingDoc}
        onUpdateSuccess={() => fetchDocs(page)}
      />
    </>
  );
};

export default RoomDocumentModal;
