import React, { useEffect, useState, useMemo } from "react";
import { Table, Button, Spinner, Card, Badge, Modal, Form, Image } from "react-bootstrap";
import Header from "../components/Header";
import { getAllReports, updateReport } from "../services/report";
import { banAccount } from "../services/account";
import { useToast } from "../context/ToastContext";
import "../styles/reportManagement.css";

const ReportManagementPage = () => {
    const [reports, setReports] = useState([]);
    const [loading, setLoading] = useState(true);
    const [actionLoading, setActionLoading] = useState(null);
    const [searchQuery, setSearchQuery] = useState("");
    const [showEvidenceModal, setShowEvidenceModal] = useState(false);
    const [selectedEvidence, setSelectedEvidence] = useState(null);
    const [currentPage, setCurrentPage] = useState(0);
    const [confirmModal, setConfirmModal] = useState({
        show: false,
        type: null, // 'ban' or 'status'
        reportId: null,
        reportedUsername: null,
        currentStatus: null,
        newStatus: null,
    });
    const { showToast } = useToast();

    // Fetch reports
    const fetchReports = async () => {
        setLoading(true);
        try {
            const res = await getAllReports();
            if (res.code === 200 || res.code === 0) {
                setReports(res.result || []);
            } else {
                showToast({
                    message: res.message || "Không thể tải danh sách báo cáo",
                    variant: "danger",
                    duration: 3000,
                });
                setReports([]);
            }
        } catch (err) {
            console.error("Error fetching reports:", err);
            showToast({
                message: "Lỗi khi tải danh sách báo cáo",
                variant: "danger",
                duration: 3000,
            });
            setReports([]);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchReports();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    // Filter reports based on search query
    const filteredReports = useMemo(() => {
        if (!searchQuery.trim()) {
            return reports;
        }
        const query = searchQuery.toLowerCase().trim();
        return reports.filter((r) => {
            const reporterName = r.sender?.username || r.senderName || "";
            const reportedName = r.reported?.username || r.reportedName || "";
            const content = r.content || "";
            return (
                reporterName.toLowerCase().includes(query) ||
                reportedName.toLowerCase().includes(query) ||
                content.toLowerCase().includes(query)
            );
        });
    }, [reports, searchQuery]);

    // Paginated filtered reports (10 per page)
    const displayedReports = useMemo(() => {
        const startIndex = currentPage * 10;
        return filteredReports.slice(startIndex, startIndex + 10);
    }, [filteredReports, currentPage]);

    // Update pagination based on filtered results
    const filteredPagination = useMemo(() => {
        const totalPages = Math.max(1, Math.ceil(filteredReports.length / 10));
        return {
            pageNumber: currentPage,
            totalPages: totalPages,
            totalElements: filteredReports.length,
        };
    }, [filteredReports.length, currentPage]);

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

    // View evidence
    const handleViewEvidence = (report) => {
        if (report.evidence) {
            setSelectedEvidence(`data:image/png;base64,${report.evidence}`);
            setShowEvidenceModal(true);
        } else {
            showToast({
                message: "Báo cáo này không có bằng chứng đính kèm",
                variant: "warning",
                duration: 3000,
            });
        }
    };

    const handleCloseEvidenceModal = () => {
        setShowEvidenceModal(false);
        setSelectedEvidence(null);
    };

    // Open confirm modal for status change
    const openStatusChangeModal = (reportId, currentStatus, newStatus) => {
        setConfirmModal({
            show: true,
            type: "status",
            reportId: reportId,
            currentStatus: currentStatus,
            newStatus: newStatus,
            reportedUsername: null,
        });
    };

    // Open confirm modal for ban
    const openBanModal = (reportedUsername) => {
        setConfirmModal({
            show: true,
            type: "ban",
            reportId: null,
            reportedUsername: reportedUsername,
            currentStatus: null,
            newStatus: null,
        });
    };

    const closeConfirmModal = () => {
        setConfirmModal({
            show: false,
            type: null,
            reportId: null,
            reportedUsername: null,
            currentStatus: null,
            newStatus: null,
        });
    };

    // Update report status
    const handleStatusChange = async () => {
        const { reportId, newStatus } = confirmModal;
        if (!reportId) return;

        closeConfirmModal();
        setActionLoading(`status-${reportId}`);
        try {
            const res = await updateReport(reportId, { status: newStatus });
            console.log("Update report response in handleStatusChange:", res);
            console.log("Response code:", res?.code);
            console.log("Response message:", res?.message);
            console.log("Response result:", res?.result);
            
            // Backend returns: { code: 200, message: "Updated report successfully", result: Report }
            // Check for success - backend returns code: 200
            if (res && res.code === 200) {
                showToast({
                    message: res.message || "Cập nhật trạng thái báo cáo thành công!",
                    variant: "success",
                    duration: 3000,
                });
                // Refresh reports list
                await fetchReports();
                setCurrentPage(0);
            } else {
                // If response exists but code is not success, show error
                const errorMsg = res?.message || res?.error || "Không thể cập nhật trạng thái";
                console.error("Update failed - response:", res);
                showToast({
                    message: errorMsg,
                    variant: "danger",
                    duration: 3000,
                });
            }
        } catch (err) {
            console.error("Error updating status - exception:", err);
            console.error("Error response:", err.response);
            // Check if error response has data
            const errorMsg = err.response?.data?.message || err.message || "Lỗi khi cập nhật trạng thái";
            showToast({
                message: errorMsg,
                variant: "danger",
                duration: 3000,
            });
        } finally {
            setActionLoading(null);
        }
    };

    // Ban user
    const handleBanUser = async () => {
        const { reportedUsername } = confirmModal;
        if (!reportedUsername) return;

        closeConfirmModal();
        setActionLoading(`ban-${reportedUsername}`);
        try {
            const res = await banAccount(reportedUsername);
            if (res.code === 200 || res.code === 0) {
                showToast({
                    message: `User "${reportedUsername}" đã bị ban thành công!`,
                    variant: "success",
                    duration: 3000,
                });
                await fetchReports();
                setCurrentPage(0);
            } else {
                showToast({
                    message: res.message || "Không thể ban user",
                    variant: "danger",
                    duration: 3000,
                });
            }
        } catch (err) {
            console.error("Error banning user:", err);
            showToast({
                message: "Lỗi khi ban user",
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

    // Get status badge color
    const getStatusBadgeColor = (status) => {
        switch (status) {
            case "CHECKED":
                return "success";
            case "REVIEWING":
                return "warning";
            case "PENDING":
            default:
                return "danger";
        }
    };

    // Get status label
    const getStatusLabel = (status) => {
        switch (status) {
            case "CHECKED":
                return "Đã xử lý";
            case "REVIEWING":
                return "Đang xem xét";
            case "PENDING":
            default:
                return "Chờ xử lý";
        }
    };

    if (loading) {
        return (
            <>
                <Header />
                <div className="report-management-page loading-state">
                    <Spinner animation="border" variant="primary" />
                    <p>Đang tải danh sách báo cáo...</p>
                </div>
            </>
        );
    }

    return (
        <>
            <Header />
            <div className="report-management-page">
                <div className="report-management-container">
                    <Card className="report-management-card">
                        <Card.Body>
                            {/* Header Section */}
                            <div className="page-header">
                                <div className="header-content">
                                    <div className="header-icon">
                                        <svg width="32" height="32" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                        </svg>
                                    </div>
                                    <div>
                                        <h2 className="page-title">Quản lý báo cáo</h2>
                                        <p className="page-subtitle">Xem và quản lý tất cả báo cáo người dùng</p>
                                    </div>
                                </div>
                                <div className="header-stats">
                                    <div className="stat-item">
                                        <span className="stat-value">{filteredPagination.totalElements}</span>
                                        <span className="stat-label">
                                            {searchQuery ? "Kết quả tìm" : "Tổng báo cáo"}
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
                                        placeholder="Tìm kiếm theo người báo cáo, người bị báo cáo hoặc nội dung..."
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
                                <Table className="report-table">
                                    <thead>
                                        <tr>
                                            <th>STT</th>
                                            <th>Người báo cáo</th>
                                            <th>Người bị báo cáo</th>
                                            <th>Nội dung</th>
                                            <th>Bằng chứng</th>
                                            <th>Trạng thái</th>
                                            <th>Hành động</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {displayedReports.length > 0 ? displayedReports.map((r, index) => {
                                            const id = r.reportId || r.id;
                                            const reporterName = r.sender?.username || r.senderName || "—";
                                            const reportedName = r.reported?.username || r.reportedName || "—";
                                            const status = r.status || "PENDING";
                                            const isStatusChanging = actionLoading === `status-${id}`;
                                            const isBanning = actionLoading === `ban-${reportedName}`;
                                            const isLoading = isStatusChanging || isBanning;
                                            const stt = currentPage * 10 + index + 1;

                                            return (
                                                <tr key={id}>
                                                    <td>
                                                        <span className="stt-number">{stt}</span>
                                                    </td>
                                                    <td>
                                                        <span className="username-cell">{reporterName}</span>
                                                    </td>
                                                    <td>
                                                        <span className="username-cell">{reportedName}</span>
                                                    </td>
                                                    <td>
                                                        <div className="content-cell">
                                                            {r.content?.length > 50
                                                                ? `${r.content.substring(0, 50)}...`
                                                                : r.content || "—"}
                                                        </div>
                                                    </td>
                                                    <td>
                                                        {r.evidence ? (
                                                            <Button
                                                                variant="outline-info"
                                                                size="sm"
                                                                onClick={() => handleViewEvidence(r)}
                                                                className="evidence-btn"
                                                            >
                                                                <svg width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24" className="me-1">
                                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                                                                </svg>
                                                                Xem
                                                            </Button>
                                                        ) : (
                                                            <span className="text-muted">Không có</span>
                                                        )}
                                                    </td>
                                                    <td>
                                                        <Form.Select
                                                            size="sm"
                                                            value={status}
                                                            onChange={(e) => openStatusChangeModal(id, status, e.target.value)}
                                                            disabled={isLoading}
                                                            className={`status-select status-${status.toLowerCase()}`}
                                                        >
                                                            <option value="PENDING">Chờ xử lý</option>
                                                            <option value="REVIEWING">Đang xem xét</option>
                                                            <option value="CHECKED">Đã xử lý</option>
                                                        </Form.Select>
                                                    </td>
                                                    <td>
                                                        <div className="action-buttons">
                                                            <Button
                                                                variant="danger"
                                                                size="sm"
                                                                onClick={() => openBanModal(reportedName)}
                                                                disabled={isLoading || !reportedName || reportedName === "—"}
                                                                className="action-btn ban-btn"
                                                                title="Ban user này"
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
                                                        </div>
                                                    </td>
                                                </tr>
                                            );
                                        }) : (
                                            <tr>
                                                <td colSpan={7} className="empty-state">
                                                    <div className="empty-content">
                                                        <svg width="64" height="64" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                                        </svg>
                                                        <p>Không tìm thấy báo cáo nào</p>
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

            {/* Evidence Modal */}
            <Modal
                show={showEvidenceModal}
                onHide={handleCloseEvidenceModal}
                centered
                size="lg"
                className="evidence-modal"
            >
                <Modal.Header closeButton className="evidence-modal-header">
                    <Modal.Title>
                        <div className="modal-title-content">
                            <svg width="24" height="24" fill="none" stroke="currentColor" viewBox="0 0 24 24" className="modal-icon">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                            </svg>
                            <span>Bằng chứng</span>
                        </div>
                    </Modal.Title>
                </Modal.Header>
                <Modal.Body className="evidence-modal-body text-center">
                    {selectedEvidence ? (
                        <Image
                            src={selectedEvidence}
                            alt="Evidence"
                            fluid
                            rounded
                            className="shadow"
                        />
                    ) : (
                        <p className="text-muted">Không có hình ảnh</p>
                    )}
                </Modal.Body>
                <Modal.Footer className="evidence-modal-footer">
                    <Button variant="secondary" onClick={handleCloseEvidenceModal}>
                        Đóng
                    </Button>
                </Modal.Footer>
            </Modal>

            {/* Confirm Modal */}
            <Modal
                show={confirmModal.show}
                onHide={closeConfirmModal}
                centered
                className="confirm-action-modal"
            >
                <Modal.Header closeButton className="confirm-modal-header">
                    <Modal.Title>
                        {confirmModal.type === "ban" ? (
                            <div className="modal-title-content">
                                <svg width="24" height="24" fill="none" stroke="currentColor" viewBox="0 0 24 24" className="modal-icon ban-icon">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636" />
                                </svg>
                                <span>Xác nhận ban user</span>
                            </div>
                        ) : (
                            <div className="modal-title-content">
                                <svg width="24" height="24" fill="none" stroke="currentColor" viewBox="0 0 24 24" className="modal-icon">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                                </svg>
                                <span>Xác nhận thay đổi trạng thái</span>
                            </div>
                        )}
                    </Modal.Title>
                </Modal.Header>
                <Modal.Body className="confirm-modal-body">
                    <p className="confirm-message">
                        {confirmModal.type === "ban" ? (
                            <>
                                Bạn có chắc chắn muốn <strong>ban</strong> user{" "}
                                <strong className="username-highlight">"{confirmModal.reportedUsername}"</strong>?
                            </>
                        ) : (
                            <>
                                Bạn có chắc chắn muốn thay đổi trạng thái từ{" "}
                                <strong>{getStatusLabel(confirmModal.currentStatus)}</strong> sang{" "}
                                <strong>{getStatusLabel(confirmModal.newStatus)}</strong>?
                            </>
                        )}
                    </p>
                    {confirmModal.type === "ban" && (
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
                        variant={confirmModal.type === "ban" ? "danger" : "primary"}
                        onClick={confirmModal.type === "ban" ? handleBanUser : handleStatusChange}
                        className="confirm-btn"
                    >
                        {confirmModal.type === "ban" ? "Xác nhận ban" : "Xác nhận"}
                    </Button>
                </Modal.Footer>
            </Modal>
        </>
    );
};

export default ReportManagementPage;
