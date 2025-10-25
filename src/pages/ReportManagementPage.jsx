import React, { useEffect, useState } from "react";
import { Table, Button, Modal, Spinner, Card, Image, Form } from "react-bootstrap";
import { getAllReports, updateReport } from "../services/report";
import { banAccount } from "../services/account";
import Header from "../components/Header";
import "../styles/reportManagement.css";

const ReportManagementPage = () => {
    const [reports, setReports] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showEvidenceModal, setShowEvidenceModal] = useState(false);
    const [selectedEvidence, setSelectedEvidence] = useState(null);

    // 📦 Lấy danh sách report
    const fetchReports = async () => {
        try {
            const res = await getAllReports();
            if (res.code === 200 || res.code === 0) {
                setReports(res.result || []);
            } else {
                console.error("⚠️ Unexpected response:", res);
            }
        } catch (err) {
            console.error("Error fetching reports:", err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchReports();
    }, []);

    // 👁 Xem bằng chứng
    const handleViewEvidence = (report) => {
        if (report.evidence) {
            setSelectedEvidence(`data:image/png;base64,${report.evidence}`);
            setShowEvidenceModal(true);
        } else {
            alert("No evidence attached for this report.");
        }
    };

    const handleCloseModal = () => {
        setShowEvidenceModal(false);
        setSelectedEvidence(null);
    };

    // ⚙️ Đổi trạng thái report
    const handleStatusChange = async (id, newStatus) => {
        try {
            const res = await updateReport(id, { status: newStatus });
            if (res.code === 200 || res.code === 0) {
                await fetchReports();
            } else {
                alert("Failed to update report status");
            }
        } catch (err) {
            console.error("Error updating status:", err);
        }
    };

    // 🚫 Ban user theo username
    const handleBanUser = async (reportedUsername) => {
        if (!reportedUsername) {
            alert("Reported username not found!");
            return;
        }

        const confirmBan = window.confirm(`Ban user "${reportedUsername}"?`);
        if (!confirmBan) return;

        try {
            const res = await banAccount(reportedUsername);
            if (res.code === 200 || res.code === 0) {
                alert(`✅ User "${reportedUsername}" has been banned successfully!`);
                await fetchReports();
            } else {
                alert(`❌ Failed to ban user: ${res.message}`);
            }
        } catch (err) {
            console.error("Error banning user:", err);
            alert("Error banning user!");
        }
    };

    if (loading) {
        return (
            <>
                <Header />
                <div className="report-page d-flex justify-content-center align-items-center">
                    <Spinner animation="border" />
                    <p className="ms-2">Loading reports...</p>
                </div>
            </>
        );
    }

    return (
        <>
            <Header />
            <div className="report-page">
                <Card className="report-card mx-auto shadow">
                    <Card.Body>
                        <div className="d-flex justify-content-between align-items-center mb-4">
                            <div>
                                <h3 className="report-title mb-0">🚨 Report Management</h3>
                                <p className="report-subtitle text-muted mb-0">
                                    View and manage all user reports
                                </p>
                            </div>
                        </div>

                        <div className="table-wrapper">
                            <Table bordered hover responsive className="report-table">
                                <thead>
                                <tr>
                                    <th>ID</th>
                                    <th>Reporter</th>
                                    <th>Reported User</th>
                                    <th>Content</th>
                                    <th>Evidence</th>
                                    <th>Status</th>
                                    <th>Action</th>
                                </tr>
                                </thead>
                                <tbody>
                                {reports.length > 0 ? (
                                    reports.map((r) => {
                                        const id = r.reportId || r.id; // ✅ fix ID ở đây
                                        const reporterName = r.sender?.username || r.senderName || "—";
                                        const reportedName = r.reported?.username || r.reportedName || "—";

                                        return (
                                            <tr key={id}>
                                                <td>{id}</td>
                                                <td>{reporterName}</td>
                                                <td>{reportedName}</td>
                                                <td>{r.content}</td>
                                                <td>
                                                    {r.evidence ? (
                                                        <Button
                                                            variant="outline-info"
                                                            size="sm"
                                                            onClick={() => handleViewEvidence(r)}
                                                        >
                                                            👁 View Evidence
                                                        </Button>
                                                    ) : (
                                                        <span className="text-muted">No evidence</span>
                                                    )}
                                                </td>
                                                <td>
                                                    <Form.Select
                                                        size="sm"
                                                        value={r.status || "PENDING"}
                                                        onChange={(e) =>
                                                            handleStatusChange(id, e.target.value)
                                                        } // ✅ fix id chỗ này luôn
                                                        style={{
                                                            backgroundColor:
                                                                r.status === "CHECKED"
                                                                    ? "#d1e7dd"
                                                                    : r.status === "REVIEWING"
                                                                        ? "#fff3cd"
                                                                        : "#f8d7da",
                                                            borderColor:
                                                                r.status === "CHECKED"
                                                                    ? "#0f5132"
                                                                    : r.status === "REVIEWING"
                                                                        ? "#664d03"
                                                                        : "#842029",
                                                            color:
                                                                r.status === "CHECKED"
                                                                    ? "#0f5132"
                                                                    : r.status === "REVIEWING"
                                                                        ? "#664d03"
                                                                        : "#842029",
                                                        }}
                                                    >
                                                        <option value="PENDING">PENDING</option>
                                                        <option value="REVIEWING">REVIEWING</option>
                                                        <option value="CHECKED">CHECKED</option>
                                                    </Form.Select>
                                                </td>
                                                <td>
                                                    <Button
                                                        variant="danger"
                                                        size="sm"
                                                        onClick={() => handleBanUser(reportedName)}
                                                    >
                                                        🚫 Ban
                                                    </Button>
                                                </td>
                                            </tr>
                                        );
                                    })
                                ) : (
                                    <tr>
                                        <td colSpan={7} className="text-center text-muted">
                                            No reports found
                                        </td>
                                    </tr>
                                )}
                                </tbody>
                            </Table>
                        </div>
                    </Card.Body>
                </Card>

                {/* 📸 Modal xem bằng chứng */}
                <Modal show={showEvidenceModal} onHide={handleCloseModal} centered size="lg">
                    <Modal.Header closeButton>
                        <Modal.Title>📸 Evidence</Modal.Title>
                    </Modal.Header>
                    <Modal.Body className="text-center">
                        {selectedEvidence ? (
                            <Image
                                src={selectedEvidence}
                                alt="Evidence"
                                fluid
                                rounded
                                className="shadow"
                            />
                        ) : (
                            <p className="text-muted">No image available</p>
                        )}
                    </Modal.Body>
                    <Modal.Footer>
                        <Button variant="secondary" onClick={handleCloseModal}>
                            Close
                        </Button>
                    </Modal.Footer>
                </Modal>
            </div>
        </>
    );
};

export default ReportManagementPage;
