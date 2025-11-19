import React, { useEffect, useState, useMemo } from "react";
import { Table, Button, Spinner, Card, Badge, Modal, Form } from "react-bootstrap";
import Header from "../components/Header";
import { getRooms, updateRoomStatus } from "../services/rooms";
import { useToast } from "../context/ToastContext";
import "../styles/userManagement.css";

const RoomManagementPage = () => {
    const [loading, setLoading] = useState(true);
    const [currentPage, setCurrentPage] = useState(0);
    const [actionLoading, setActionLoading] = useState(null);
    const [searchQuery, setSearchQuery] = useState("");
    const [allRooms, setAllRooms] = useState([]);
    const [confirmModal, setConfirmModal] = useState({
        show: false,
        type: null, // 'activate' or 'deactivate'
        roomId: null,
        roomName: null,
        isActive: null,
    });
    const { showToast } = useToast();

    // Fetch all rooms
    const fetchRooms = async () => {
        setLoading(true);
        try {
            // Fetch a large page to get all rooms for client-side filtering
            const res = await getRooms({ page: 0, size: 1000 });
            if (res.code === 200 || res.code === 0) {
                const fetchedRooms = res.result?.content || [];
                setAllRooms(fetchedRooms);
            } else {
                const errorMessage = res.message || "Không thể tải danh sách phòng";
                showToast({
                    message: `${errorMessage}`,
                    variant: "danger",
                    duration: 3000,
                });
                setAllRooms([]);
            }
        } catch (err) {
            console.error("Error fetching rooms:", err);
            const errorMessage = err.response?.data?.message || "Lỗi khi tải danh sách phòng";
            showToast({
                message: `${errorMessage}`,
                variant: "danger",
                duration: 3000,
            });
            setAllRooms([]);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchRooms();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    // Filter rooms based on search query
    const filteredRooms = useMemo(() => {
        if (!searchQuery.trim()) {
            return allRooms;
        }
        const query = searchQuery.toLowerCase().trim();
        return allRooms.filter((room) =>
            room.roomName?.toLowerCase().includes(query) ||
            room.topic?.toLowerCase().includes(query) ||
            room.ownerName?.toLowerCase().includes(query)
        );
    }, [allRooms, searchQuery]);

    // Paginated filtered rooms (10 per page)
    const displayedRooms = useMemo(() => {
        const startIndex = currentPage * 10;
        return filteredRooms.slice(startIndex, startIndex + 10);
    }, [filteredRooms, currentPage]);

    // Update pagination based on filtered results
    const filteredPagination = useMemo(() => {
        const totalPages = Math.max(1, Math.ceil(filteredRooms.length / 10));
        return {
            pageNumber: currentPage,
            totalPages: totalPages,
            totalElements: filteredRooms.length,
        };
    }, [filteredRooms.length, currentPage]);

    // Auto-fix currentPage
    useEffect(() => {
        if (currentPage >= filteredPagination.totalPages && filteredPagination.totalPages > 0) {
            setCurrentPage(filteredPagination.totalPages - 1);
        }
        if (filteredPagination.totalPages === 0 && currentPage !== 0) {
            setCurrentPage(0);
        }
        // eslint-disable-next-line
    }, [filteredPagination.totalPages]);

    // Open/Close modal
    const openConfirmModal = (type, roomId, roomName, isActive) => {
        setConfirmModal({
            show: true,
            type: type,
            roomId: roomId,
            roomName: roomName,
            isActive: isActive,
        });
    };

    const closeConfirmModal = () => {
        setConfirmModal({
            show: false,
            type: null,
            roomId: null,
            roomName: null,
            isActive: null,
        });
    };

    // Handle status change
    const handleStatusChange = async () => {
        const { roomId, isActive } = confirmModal;
        if (!roomId) return;

        closeConfirmModal();
        setActionLoading(`status-${roomId}`);
        try {
            const res = await updateRoomStatus(roomId, !isActive);
            if (res.code === 200 || res.code === 0) {
                showToast({
                    message: isActive 
                        ? `Phòng "${confirmModal.roomName}" đã được vô hiệu hóa thành công!`
                        : `Phòng "${confirmModal.roomName}" đã được kích hoạt thành công!`,
                    variant: "success",
                    duration: 3000,
                });
                await fetchRooms();
                setCurrentPage(0);
            } else {
                const errorMessage = res.message || "Không thể cập nhật trạng thái phòng";
                showToast({
                    message: `${errorMessage}`,
                    variant: "danger",
                    duration: 3000,
                });
            }
        } catch (err) {
            console.error("Error updating room status:", err);
            const errorMessage = err.response?.data?.message || "Lỗi khi cập nhật trạng thái phòng";
            showToast({
                message: `${errorMessage}`,
                variant: "danger",
                duration: 3000,
            });
        } finally {
            setActionLoading(null);
        }
    };

    // Page change
    const handlePageChange = (direction) => {
        if (direction === "prev" && currentPage > 0) {
            setCurrentPage(currentPage - 1);
        } else if (direction === "next" && currentPage < filteredPagination.totalPages - 1) {
            setCurrentPage(currentPage + 1);
        }
    };

    if (loading) {
        return (
            <>
                <Header />
                <div className="user-management-page loading-state">
                    <Spinner animation="border" variant="primary" />
                    <p>Đang tải danh sách phòng...</p>
                </div>
            </>
        );
    }

    return (
        <>
            <Header />
            <div className="user-management-page">
                <div className="user-management-container">
                    <Card className="user-management-card">
                        <Card.Body>
                            {/* Header Section */}
                            <div className="page-header">
                                <div className="header-content">
                                    <div className="header-icon">
                                        <svg width="32" height="32" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
                                        </svg>
                                    </div>
                                    <div>
                                        <h2 className="page-title">Quản lý phòng</h2>
                                        <p className="page-subtitle">Xem và quản lý tất cả phòng trên nền tảng</p>
                                    </div>
                                </div>
                                <div className="header-stats">
                                    <div className="stat-item">
                                        <span className="stat-value">{filteredPagination.totalElements}</span>
                                        <span className="stat-label">
                                            {searchQuery ? "Kết quả tìm" : "Tổng phòng"}
                                        </span>
                                    </div>
                                </div>
                            </div>

                            {/* Search Section */}
                            <div className="search-section">
                                <div className="search-wrapper">
                                    <svg width="20" height="20" fill="none" stroke="currentColor" viewBox="0 0 24 24" className="search-icon">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                                    </svg>
                                    <Form.Control
                                        type="text"
                                        placeholder="Tìm kiếm theo tên phòng, chủ đề hoặc chủ phòng..."
                                        value={searchQuery}
                                        onChange={(e) => setSearchQuery(e.target.value)}
                                        className="search-input"
                                    />
                                    {searchQuery && (
                                        <button
                                            className="clear-search-btn"
                                            onClick={() => setSearchQuery("")}
                                            type="button"
                                        >
                                            <svg width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                                            </svg>
                                        </button>
                                    )}
                                </div>
                            </div>

                            {/* Table Section */}
                            <div className="table-wrapper">
                                <Table className="user-table">
                                    <thead>
                                        <tr>
                                            <th>STT</th>
                                            <th>Tên phòng</th>
                                            <th>Chủ đề</th>
                                            <th>Chủ phòng</th>
                                            <th>Số thành viên</th>
                                            <th>Trạng thái</th>
                                            <th>Ngày tạo</th>
                                            <th>Hành động</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {displayedRooms.length > 0 ? displayedRooms.map((room, index) => {
                                            const isStatusChanging = actionLoading === `status-${room.roomID}`;
                                            const stt = currentPage * 10 + index + 1;

                                            return (
                                                <tr key={room.roomID}>
                                                    <td>
                                                        <span className="stt-number">{stt}</span>
                                                    </td>
                                                    <td>
                                                        <div className="user-info-cell">
                                                            <span className="username">{room.roomName}</span>
                                                        </div>
                                                    </td>
                                                    <td>
                                                        <span className="email-cell">{room.topic || "—"}</span>
                                                    </td>
                                                    <td>
                                                        <span className="email-cell">{room.ownerName || "—"}</span>
                                                    </td>
                                                    <td>
                                                        <span className="coin-cell">
                                                            👥 {room.numberOfMembers || 0}
                                                        </span>
                                                    </td>
                                                    <td>
                                                        {(room.active !== undefined ? room.active : room.isActive) ? (
                                                            <Badge bg="success" className="status-badge">
                                                                <span className="status-dot active"></span>
                                                                Hoạt động
                                                            </Badge>
                                                        ) : (
                                                            <Badge bg="danger" className="status-badge">
                                                                <span className="status-dot banned"></span>
                                                                Vô hiệu hóa
                                                            </Badge>
                                                        )}
                                                    </td>
                                                    <td>
                                                        <span className="date-cell">
                                                            {room.createdAt ? new Date(room.createdAt).toLocaleDateString('vi-VN', {
                                                                day: '2-digit',
                                                                month: '2-digit',
                                                                year: 'numeric',
                                                                hour: '2-digit',
                                                                minute: '2-digit'
                                                            }) : "—"}
                                                        </span>
                                                    </td>
                                                    <td>
                                                        <div className="action-buttons">
                                                            {(room.active !== undefined ? room.active : room.isActive) ? (
                                                                <Button
                                                                    variant="danger"
                                                                    size="sm"
                                                                    onClick={() => openConfirmModal('deactivate', room.roomID, room.roomName, room.active !== undefined ? room.active : room.isActive)}
                                                                    disabled={isStatusChanging}
                                                                    className="action-btn ban-btn"
                                                                    title="Vô hiệu hóa phòng này"
                                                                >
                                                                    {isStatusChanging ? (
                                                                        <>
                                                                            <Spinner
                                                                                animation="border"
                                                                                size="sm"
                                                                                className="me-2"
                                                                            />
                                                                            Đang xử lý...
                                                                        </>
                                                                    ) : (
                                                                        <>
                                                                            <svg width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24" className="me-1">
                                                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636" />
                                                                            </svg>
                                                                            Vô hiệu hóa
                                                                        </>
                                                                    )}
                                                                </Button>
                                                            ) : (
                                                                <Button
                                                                    variant="success"
                                                                    size="sm"
                                                                    onClick={() => openConfirmModal('activate', room.roomID, room.roomName, room.active !== undefined ? room.active : room.isActive)}
                                                                    disabled={isStatusChanging}
                                                                    className="action-btn unban-btn"
                                                                    title="Kích hoạt phòng này"
                                                                >
                                                                    {isStatusChanging ? (
                                                                        <>
                                                                            <Spinner
                                                                                animation="border"
                                                                                size="sm"
                                                                                className="me-2"
                                                                            />
                                                                            Đang xử lý...
                                                                        </>
                                                                    ) : (
                                                                        <>
                                                                            <svg width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24" className="me-1">
                                                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                                                                            </svg>
                                                                            Kích hoạt
                                                                        </>
                                                                    )}
                                                                </Button>
                                                            )}
                                                        </div>
                                                    </td>
                                                </tr>
                                            );
                                        }) : (
                                            <tr>
                                                <td colSpan={8} className="empty-state">
                                                    <div className="empty-content">
                                                        <svg width="64" height="64" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
                                                        </svg>
                                                        <p>Không tìm thấy phòng nào</p>
                                                    </div>
                                                </td>
                                            </tr>
                                        )}
                                    </tbody>
                                </Table>
                            </div>

                            {/* Pagination Section */}
                            <div className="pagination-wrapper">
                                <div className="pagination-info">
                                    <span>
                                        Trang <strong>{filteredPagination.totalPages > 0 ? filteredPagination.pageNumber + 1 : 0}</strong> / <strong>{filteredPagination.totalPages}</strong>
                                        {searchQuery && (
                                            <span className="search-indicator">
                                                {" "}({filteredPagination.totalElements} kết quả)
                                            </span>
                                        )}
                                    </span>
                                </div>
                                <div className="pagination-controls">
                                    <Button
                                        variant="outline-secondary"
                                        size="sm"
                                        onClick={() => handlePageChange("prev")}
                                        disabled={currentPage === 0}
                                        className="pagination-btn"
                                    >
                                        <svg width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7" />
                                        </svg>
                                        Trước
                                    </Button>
                                    <span className="page-indicator">
                                        {filteredPagination.totalPages > 0 ? currentPage + 1 : 0} / {filteredPagination.totalPages}
                                    </span>
                                    <Button
                                        variant="outline-secondary"
                                        size="sm"
                                        onClick={() => handlePageChange("next")}
                                        disabled={currentPage >= filteredPagination.totalPages - 1}
                                        className="pagination-btn"
                                    >
                                        Sau
                                        <svg width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" />
                                        </svg>
                                    </Button>
                                </div>
                            </div>
                        </Card.Body>
                    </Card>
                </div>
            </div>

            {/* Confirm Modal */}
            <Modal
                show={confirmModal.show}
                onHide={closeConfirmModal}
                centered
                className="confirm-action-modal"
            >
                <Modal.Header closeButton className="confirm-modal-header">
                    <Modal.Title>
                        {confirmModal.type === 'deactivate' ? (
                            <div className="modal-title-content">
                                <svg width="24" height="24" fill="none" stroke="currentColor" viewBox="0 0 24 24" className="modal-icon ban-icon">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636" />
                                </svg>
                                <span>Xác nhận vô hiệu hóa phòng</span>
                            </div>
                        ) : (
                            <div className="modal-title-content">
                                <svg width="24" height="24" fill="none" stroke="currentColor" viewBox="0 0 24 24" className="modal-icon unban-icon">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                                <span>Xác nhận kích hoạt phòng</span>
                            </div>
                        )}
                    </Modal.Title>
                </Modal.Header>
                <Modal.Body className="confirm-modal-body">
                    <p className="confirm-message">
                        Bạn có chắc chắn muốn{' '}
                        <strong>{confirmModal.type === 'deactivate' ? 'vô hiệu hóa' : 'kích hoạt'}</strong> phòng{' '}
                        <strong className="username-highlight">"{confirmModal.roomName}"</strong>?
                    </p>
                    {confirmModal.type === 'deactivate' && (
                        <div className="warning-note">
                            <svg width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                            </svg>
                            <span>Hành động này sẽ vô hiệu hóa phòng và người dùng sẽ không thể tham gia phòng này nữa.</span>
                        </div>
                    )}
                </Modal.Body>
                <Modal.Footer className="confirm-modal-footer">
                    <Button
                        variant="secondary"
                        onClick={closeConfirmModal}
                        className="cancel-btn"
                    >
                        Hủy
                    </Button>
                    <Button
                        variant={confirmModal.type === 'deactivate' ? 'danger' : 'success'}
                        onClick={handleStatusChange}
                        className="confirm-btn"
                    >
                        {confirmModal.type === 'deactivate' ? 'Xác nhận vô hiệu hóa' : 'Xác nhận kích hoạt'}
                    </Button>
                </Modal.Footer>
            </Modal>
        </>
    );
};

export default RoomManagementPage;

