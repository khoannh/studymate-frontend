import React, { useEffect, useState, useMemo } from "react";
import { Table, Button, Spinner, Card, Badge, Modal, Form } from "react-bootstrap";
import Header from "../components/Header";
import { getAllAccounts, banAccount, unbanAccount } from "../services/account";
import { useToast } from "../context/ToastContext";
import "../styles/userManagement.css";

const UserManagementPage = () => {
    // const [users, setUsers] = useState([]); // <-- Bỏ state không dùng
    const [loading, setLoading] = useState(true);
    // 1. Bỏ state 'pagination' (của server)
    const [currentPage, setCurrentPage] = useState(0);
    const [actionLoading, setActionLoading] = useState(null); // Track which action is loading
    const [searchQuery, setSearchQuery] = useState(""); // Search input
    const [allUsers, setAllUsers] = useState([]); // Store all fetched users for filtering
    const [confirmModal, setConfirmModal] = useState({
        show: false,
        type: null, // 'ban' or 'unban'
        username: null,
        userDisplayName: null,
    });
    const { showToast } = useToast();

    // Helper function to check if user is admin (Giữ nguyên)
    const isUserAdmin = (userRole) => {
        if (!userRole) return false;
        if (Array.isArray(userRole)) return userRole.includes('ROLE_ADMIN') || userRole.includes('ADMIN');
        if (typeof userRole === 'string') {
            const role = userRole.toUpperCase();
            return role === 'ROLE_ADMIN' || role === 'ADMIN' || role.includes('ADMIN');
        }
        return false;
    };

    // 2. Sửa fetchUsers: Tải 1 LẦN với size lớn (phân trang client)
    const fetchUsers = async () => {
        setLoading(true);
        try {
            // Tải 1 trang lớn, ví dụ 1000 users, để filter/paginate ở client
            const res = await getAllAccounts(0, 1000); 
            if (res.code === 200 || res.code === 0) {
                const fetchedUsers = res.result.content || [];
                setAllUsers(fetchedUsers);
                // 3. Bỏ setPagination
            } else {
                const errorMessage = res.message || "Không thể tải danh sách người dùng";
                showToast({
                    message: `${errorMessage}`,
                    variant: "danger",
                    duration: 3000,
                });
                setAllUsers([]);
                // 3. Bỏ setPagination
            }
        } catch (err) {
            console.error("Error fetching users:", err);
            const errorMessage = err.response?.data?.message || "Lỗi khi tải danh sách người dùng";
            showToast({
                message: `${errorMessage}`,
                variant: "danger",
                duration: 3000,
            });
            setAllUsers([]);
            // 3. Bỏ setPagination
        } finally {
            setLoading(false);
        }
    };

    // 4. Sửa useEffect: Chỉ gọi 1 LẦN DUY NHẤT khi component mount
    useEffect(() => {
        fetchUsers();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []); // <-- Mảng rỗng

    // 5. Các hook useMemo của bạn (filteredUsers, displayedUsers, filteredPagination)
    //    GIỜ ĐÃ CHẠY ĐÚNG, vì 'allUsers' không còn bị ghi đè khi chuyển trang.
    
    // Filter users based on search query (ĐÚNG)
    const filteredUsers = useMemo(() => {
        if (!searchQuery.trim()) {
            return allUsers;
        }
        const query = searchQuery.toLowerCase().trim();
        return allUsers.filter((user) =>
            user.username?.toLowerCase().includes(query)
        );
    }, [allUsers, searchQuery]);

    // Paginated filtered users (10 per page) (ĐÚNG)
    const displayedUsers = useMemo(() => {
        const startIndex = currentPage * 10;
        return filteredUsers.slice(startIndex, startIndex + 10);
    }, [filteredUsers, currentPage]);

    // Update pagination based on filtered results (ĐÚNG)
    const filteredPagination = useMemo(() => {
        const totalPages = Math.max(1, Math.ceil(filteredUsers.length / 10));
        return {
            pageNumber: currentPage,
            totalPages: totalPages,
            totalElements: filteredUsers.length,
        };
    }, [filteredUsers.length, currentPage]);

    // Auto-fix currentPage (ĐÚNG, giữ nguyên)
    useEffect(() => {
        if (currentPage >= filteredPagination.totalPages && filteredPagination.totalPages > 0) {
            setCurrentPage(filteredPagination.totalPages - 1);
        }
        if (filteredPagination.totalPages === 0 && currentPage !== 0) {
            setCurrentPage(0);
        }
        // eslint-disable-next-line
    }, [filteredPagination.totalPages]);

    // Open/Close modal (Giữ nguyên)
    const openConfirmModal = (type, username) => {
        const user = allUsers.find(u => u.username === username);
        setConfirmModal({
            show: true,
            type: type,
            username: username,
            userDisplayName: user?.username || username,
        });
    };

    const closeConfirmModal = () => {
        setConfirmModal({
            show: false,
            type: null,
            username: null,
            userDisplayName: null,
        });
    };

    // 6. Sửa Ban/Unban: gọi lại fetchUsers() (không có tham số) và setCurrentPage(0)
    // 🚫 Ban user
    const handleBan = async () => {
        const { username } = confirmModal;
        if (!username) return;

        closeConfirmModal();
        setActionLoading(`ban-${username}`);
        try {
            const res = await banAccount(username);
            if (res.code === 200 || res.code === 0) {
                showToast({
                    message: `"${username}" đã bị ban thành công!`,
                    variant: "success",
                    duration: 3000,
                });
                await fetchUsers(); // Tải lại toàn bộ danh sách
                setCurrentPage(0);  // Reset về trang 0
            } else {
                const errorMessage = res.message || "Không thể ban user";
                showToast({
                    message: `${errorMessage}`,
                    variant: "danger",
                    duration: 3000,
                });
            }
        } catch (err) {
            console.error("Error banning user:", err);
            const errorMessage = err.response?.data?.message || "Lỗi khi ban user";
            showToast({
                message: `${errorMessage}`,
                variant: "danger",
                duration: 3000,
            });
        } finally {
            setActionLoading(null);
        }
    };

    // ✅ Unban user
    const handleUnban = async () => {
        const { username } = confirmModal;
        if (!username) return;

        closeConfirmModal();
        setActionLoading(`unban-${username}`);
        try {
            const res = await unbanAccount(username);
            if (res.code === 200 || res.code === 0) {
                showToast({
                    message: `"${username}" đã được unban thành công!`,
                    variant: "success",
                    duration: 3000,
                });
                await fetchUsers(); // Tải lại toàn bộ danh sách
                setCurrentPage(0);  // Reset về trang 0
            } else {
                const errorMessage = res.message || "Không thể unban user";
                showToast({
                    message: `${errorMessage}`,
                    variant: "danger",
                    duration: 3000,
                });
            }
        } catch (err) {
            console.error("Error unbanning user:", err);
            const errorMessage = err.response?.data?.message || "Lỗi khi unban user";
            showToast({
                message: `${errorMessage}`,
                variant: "danger",
                duration: 3000,
            });
        } finally {
            setActionLoading(null);
        }
    };

    // 7. Chuyển trang (ĐÚNG)
    // Hàm này giờ chỉ đổi state, không trigger fetch, nên sẽ rất nhanh.
    const handlePageChange = (direction) => {
        if (direction === "prev" && currentPage > 0) {
            setCurrentPage(currentPage - 1);
        } else if (direction === "next" && currentPage < filteredPagination.totalPages - 1) {
            setCurrentPage(currentPage + 1);
        }
    };

    // ... PHẦN JSX (RETURN) GIỮ NGUYÊN HOÀN TOÀN ...
    // (Vì bạn đã dùng `displayedUsers` và `filteredPagination` rồi)

    if (loading) {
        return (
            <>
                <Header />
                <div className="user-management-page loading-state">
                    <Spinner animation="border" variant="primary" />
                    <p>Đang tải danh sách người dùng...</p>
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
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
                                        </svg>
                                    </div>
                                    <div>
                                        <h2 className="page-title">Quản lý người dùng</h2>
                                        <p className="page-subtitle">Xem và quản lý tất cả người dùng trên nền tảng</p>
                                    </div>
                                </div>
                                <div className="header-stats">
                                    <div className="stat-item">
                                        <span className="stat-value">{filteredPagination.totalElements}</span>
                                        <span className="stat-label">
                                            {searchQuery ? "Kết quả tìm" : "Tổng người dùng"}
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
                                        placeholder="Tìm kiếm theo username..."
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
                                            <th>Username</th>
                                            <th>Email</th>
                                            <th>Vai trò</th>
                                            <th>Coin</th>
                                            <th>Trạng thái</th>
                                            <th>Ngày tạo</th>
                                            <th>Hành động</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {displayedUsers.length > 0 ? displayedUsers.map((u, index) => {
                                            const userIsAdmin = isUserAdmin(u.role);
                                            const isBanning = actionLoading === `ban-${u.username}`;
                                            const isUnbanning = actionLoading === `unban-${u.username}`;
                                            const isLoading = isBanning || isUnbanning;
                                            const stt = currentPage * 10 + index + 1;

                                            return (
                                                <tr key={u.accountID || u.username}>
                                                    <td>
                                                        <span className="stt-number">{stt}</span>
                                                    </td>
                                                    <td>
                                                        <div className="user-info-cell">
                                                            <span className="username">{u.username}</span>
                                                        </div>
                                                    </td>
                                                    <td>
                                                        <span className="email-cell">{u.email}</span>
                                                    </td>
                                                    <td>
                                                        <Badge
                                                            bg={userIsAdmin ? "warning" : "secondary"}
                                                            className="role-badge"
                                                        >
                                                            {userIsAdmin ? "Admin" : (Array.isArray(u.role) ? u.role.join(', ') : u.role) || "User"}
                                                        </Badge>
                                                    </td>
                                                    <td>
                                                        <span className="coin-cell">
                                                            💰 {u.coin || 0}
                                                        </span>
                                                    </td>
                                                    <td>
                                                        {u.isActive ? (
                                                            <Badge bg="success" className="status-badge">
                                                                <span className="status-dot active"></span>
                                                                Hoạt động
                                                            </Badge>
                                                        ) : (
                                                            <Badge bg="danger" className="status-badge">
                                                                <span className="status-dot banned"></span>
                                                                Bị cấm
                                                            </Badge>
                                                        )}
                                                    </td>
                                                    <td>
                                                        <span className="date-cell">
                                                            {new Date(u.createdAt).toLocaleDateString('vi-VN', {
                                                                day: '2-digit',
                                                                month: '2-digit',
                                                                year: 'numeric',
                                                                hour: '2-digit',
                                                                minute: '2-digit'
                                                            })}
                                                        </span>
                                                    </td>
                                                    <td>
                                                        <div className="action-buttons">
                                                            {u.isActive ? (
                                                                <Button
                                                                    variant="danger"
                                                                    size="sm"
                                                                    onClick={() => openConfirmModal('ban', u.username)}
                                                                    disabled={userIsAdmin || isLoading}
                                                                    className="action-btn ban-btn"
                                                                    title={userIsAdmin ? "Không thể ban admin" : "Ban user này"}
                                                                >
                                                                    {isBanning ? (
                                                                        <>
                                                                            <Spinner
                                                                                animation="border"
                                                                                size="sm"
                                                                                className="me-2"
                                                                            />
                                                                            Đang ban...
                                                                        </>
                                                                    ) : (
                                                                        <>
                                                                            <svg width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24" className="me-1">
                                                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636" />
                                                                            </svg>
                                                                            Ban
                                                                        </>
                                                                    )}
                                                                </Button>
                                                            ) : (
                                                                <Button
                                                                    variant="success"
                                                                    size="sm"
                                                                    onClick={() => openConfirmModal('unban', u.username)}
                                                                    disabled={isLoading}
                                                                    className="action-btn unban-btn"
                                                                    title="Unban user này"
                                                                >
                                                                    {isUnbanning ? (
                                                                        <>
                                                                            <Spinner
                                                                                animation="border"
                                                                                size="sm"
                                                                                className="me-2"
                                                                            />
                                                                            Đang unban...
                                                                        </>
                                                                    ) : (
                                                                        <>
                                                                            <svg width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24" className="me-1">
                                                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                                                                            </svg>
                                                                            Unban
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
                                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
                                                        </svg>
                                                        <p>Không tìm thấy người dùng nào</p>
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

            {/* Confirm Modal (Giữ nguyên) */}
            <Modal
                show={confirmModal.show}
                onHide={closeConfirmModal}
                centered
                className="confirm-action-modal"
            >
                <Modal.Header closeButton className="confirm-modal-header">
                    <Modal.Title>
                        {confirmModal.type === 'ban' ? (
                            <div className="modal-title-content">
                                <svg width="24" height="24" fill="none" stroke="currentColor" viewBox="0 0 24 24" className="modal-icon ban-icon">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636" />
                                </svg>
                                <span>Xác nhận ban user</span>
                            </div>
                        ) : (
                            <div className="modal-title-content">
                                <svg width="24" height="24" fill="none" stroke="currentColor" viewBox="0 0 24 24" className="modal-icon unban-icon">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                                <span>Xác nhận unban user</span>
                            </div>
                        )}
                    </Modal.Title>
                </Modal.Header>
                <Modal.Body className="confirm-modal-body">
                    <p className="confirm-message">
                        Bạn có chắc chắn muốn{' '}
                        <strong>{confirmModal.type === 'ban' ? 'ban' : 'unban'}</strong> user{' '}
                        <strong className="username-highlight">"{confirmModal.userDisplayName}"</strong>?
                    </p>
                    {confirmModal.type === 'ban' && (
                        <div className="warning-note">
                            <svg width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                            </svg>
                            <span>Hành động này sẽ vô hiệu hóa tài khoản của user và họ sẽ không thể đăng nhập.</span>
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
                        variant={confirmModal.type === 'ban' ? 'danger' : 'success'}
                        onClick={confirmModal.type === 'ban' ? handleBan : handleUnban}
                        className="confirm-btn"
                    >
                        {confirmModal.type === 'ban' ? 'Xác nhận ban' : 'Xác nhận unban'}
                    </Button>
                </Modal.Footer>
            </Modal>
        </>
    );
};

export default UserManagementPage;