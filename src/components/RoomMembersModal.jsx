import React, { useState, useEffect } from "react";
import { Modal, Table, Spinner, Button } from "react-bootstrap";
import { getMembersByRoom, kickMember } from "../services/rooms";
import { useToast } from "../context/ToastContext";

const RoomMembersModal = ({ show, onHide, roomId, isOwner, currentUser }) => {
  const toast = useToast();
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [pageInput, setPageInput] = useState(1);

  // === FETCH DANH SÁCH THÀNH VIÊN ===
  const fetchMembers = async (pageNum = 0) => {
    if (!roomId) return;
    setLoading(true);
    try {
      const res = await getMembersByRoom(roomId, pageNum, 5);
      if (res.code === 200 && res.result) {
        const data = res.result;
        setMembers(data || []);
        setTotalPages(1); // ⚠️ Nếu API chưa có phân trang thực, set cứng
        setPage(pageNum);
        setPageInput(pageNum + 1);
      } else {
        toast.showToast({
          message: res.message || "Không tải được danh sách thành viên",
          variant: "warning",
        });
      }
    } catch (err) {
      toast.showToast({
        message: "Lỗi khi tải danh sách thành viên",
        variant: "danger",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (show) fetchMembers(page);
  }, [show]);

  const handlePageChange = (newPage) => {
    if (newPage >= 0 && newPage < totalPages) fetchMembers(newPage);
  };

  // === 🧨 KICK THÀNH VIÊN ===
  const handleKick = async (memberId, username) => {
    if (!window.confirm(`Bạn có chắc muốn kick "${username}" khỏi phòng không?`)) return;
    try {
      const res = await kickMember(roomId, memberId);
      if (res.code === 200) {
        toast.showToast({ message: res.message || "Đã kick thành viên", variant: "success" });
        fetchMembers(page); // reload danh sách
      } else {
        toast.showToast({ message: res.message || "Kick thất bại", variant: "warning" });
      }
    } catch (err) {
      toast.showToast({ message: "Lỗi khi kick thành viên", variant: "danger" });
    }
  };


  return (
    <Modal show={show} onHide={onHide} size="md" centered>
      <Modal.Header closeButton>
        <Modal.Title>👥 Danh sách thành viên</Modal.Title>
      </Modal.Header>

      <Modal.Body>
        {loading ? (
          <div className="text-center py-3">
            <Spinner animation="border" size="sm" /> Đang tải...
          </div>
        ) : members.length === 0 ? (
          <div className="text-center text-muted small">
            Không có thành viên nào trong phòng.
          </div>
        ) : (
          <Table bordered hover responsive size="sm" className="text-center align-middle">
            <thead>
              <tr>
                <th>#</th>
                <th>Tên người dùng</th>
                <th>Ngày tham gia</th>
                {isOwner && <th>Hành động</th>} {/* 🟢 chỉ hiện khi là chủ phòng */}
              </tr>
            </thead>
            <tbody>
              {members.map((m, i) => (
                <tr key={m.accountID}>
                  <td>{i + 1 + page * 5}</td>
                  <td>{m.username}</td>
                  <td>{new Date(m.joinedAt).toLocaleString()}</td>
                  {isOwner && currentUser && m.username !== currentUser.username && (
                    <td>
                      <Button
                        variant="outline-danger"
                        size="sm"
                        onClick={() => handleKick(m.accountID, m.username)}
                      >
                        Kick
                      </Button>
                    </td>
                  )}

                </tr>
              ))}
            </tbody>
          </Table>
        )}

        {/* === PHÂN TRANG === */}
        {!loading && totalPages > 1 && (
          <div className="pagination-controls d-flex justify-content-center align-items-center gap-3 mt-3">
            <Button
              variant="outline-primary"
              size="sm"
              disabled={page === 0}
              onClick={() => handlePageChange(page - 1)}
            >
              <i className="bi bi-chevron-left"></i> Prev
            </Button>

            <div className="d-flex align-items-center gap-2">
              <input
                type="number"
                className="form-control text-center"
                style={{ width: "60px" }}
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
              size="sm"
              disabled={page + 1 >= totalPages}
              onClick={() => handlePageChange(page + 1)}
            >
              Next <i className="bi bi-chevron-right"></i>
            </Button>
          </div>
        )}
      </Modal.Body>
    </Modal>
  );
};

export default RoomMembersModal;
