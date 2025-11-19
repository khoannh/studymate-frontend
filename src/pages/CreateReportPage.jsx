import React, { useState } from "react";
import Header from "../components/Header";
import { Button, Form, Spinner, Alert, Card, Image } from "react-bootstrap";
import { createReport } from "../services/report";
import { useToast } from "../context/ToastContext";
import "../styles/report.css";

const CreateReportPage = () => {
    const [reportedUsername, setReportedUsername] = useState("");
    const [content, setContent] = useState("");
    const [evidence, setEvidence] = useState(null);
    const [evidencePreview, setEvidencePreview] = useState(null);
    const [loading, setLoading] = useState(false);
    const { showToast } = useToast();

    // ✅ Hàm lấy token chuẩn (giống service)
    const getToken = () => {
        return (
            localStorage.getItem("accessToken") ||
            localStorage.getItem("token") ||
            sessionStorage.getItem("accessToken") ||
            ""
        );
    };

    const handleEvidenceChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setEvidence(file);
            // Create preview for images
            if (file.type.startsWith('image/')) {
                const reader = new FileReader();
                reader.onloadend = () => {
                    setEvidencePreview(reader.result);
                };
                reader.readAsDataURL(file);
            } else {
                setEvidencePreview(null);
            }
        }
    };

    const handleRemoveEvidence = () => {
        setEvidence(null);
        setEvidencePreview(null);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);

        const token = getToken();
        if (!token) {
            showToast({
                message: "Bạn cần đăng nhập trước khi gửi báo cáo.",
                variant: "warning",
                duration: 3000,
            });
            setLoading(false);
            return;
        }

        try {
            const res = await createReport(reportedUsername, content, evidence, token);

            if (res.code === 201) {
                showToast({
                    message: "Tạo báo cáo thành công! Chúng tôi sẽ xem xét và xử lý sớm nhất có thể.",
                    variant: "success",
                    duration: 5000,
                });
                setReportedUsername("");
                setContent("");
                setEvidence(null);
                setEvidencePreview(null);
                // Reset file input
                const fileInput = document.getElementById("evidence-input");
                if (fileInput) fileInput.value = "";
            } else {
                showToast({
                    message: res.message || "Không thể tạo báo cáo.",
                    variant: "danger",
                    duration: 3000,
                });
            }
        } catch (err) {
            console.error("Create report error:", err);
            showToast({
                message: "Đã xảy ra lỗi, vui lòng thử lại!",
                variant: "danger",
                duration: 3000,
            });
        } finally {
            setLoading(false);
        }
    };

    return (
        <>
            <Header />
            <div className="create-report-page">
                <div className="create-report-container">
                    <Card className="create-report-card">
                        <Card.Body>
                            {/* Header Section */}
                            <div className="report-page-header">
                                <div className="header-icon-wrapper">
                                    <svg width="48" height="48" fill="none" stroke="currentColor" viewBox="0 0 24 24" className="header-icon">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                                    </svg>
                                </div>
                                <div>
                                    <h2 className="report-page-title">Tạo báo cáo</h2>
                                    <p className="report-page-subtitle">
                                        Báo cáo người dùng vi phạm quy tắc cộng đồng. Chúng tôi sẽ xem xét và xử lý sớm nhất có thể.
                                    </p>
                                </div>
                            </div>

                            <hr className="report-divider" />

                            {/* Form Section */}
                            <Form onSubmit={handleSubmit} className="create-report-form">
                                <Form.Group className="mb-4">
                                    <Form.Label className="form-label-custom">
                                        <svg width="18" height="18" fill="none" stroke="currentColor" viewBox="0 0 24 24" className="label-icon">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                                        </svg>
                                        Tên người bị báo cáo <span className="text-danger">*</span>
                                    </Form.Label>
                                    <Form.Control
                                        type="text"
                                        placeholder="Nhập username của người cần báo cáo..."
                                        value={reportedUsername}
                                        onChange={(e) => setReportedUsername(e.target.value)}
                                        className="form-control-custom"
                                        required
                                    />
                                    <Form.Text className="text-muted">
                                        Vui lòng nhập chính xác username của người dùng bạn muốn báo cáo.
                                    </Form.Text>
                                </Form.Group>

                                <Form.Group className="mb-4">
                                    <Form.Label className="form-label-custom">
                                        <svg width="18" height="18" fill="none" stroke="currentColor" viewBox="0 0 24 24" className="label-icon">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                        </svg>
                                        Nội dung báo cáo <span className="text-danger">*</span>
                                    </Form.Label>
                                    <Form.Control
                                        as="textarea"
                                        rows={6}
                                        placeholder="Mô tả chi tiết về hành vi vi phạm... (Ví dụ: Spam, quấy rối, lừa đảo, nội dung không phù hợp, v.v.)"
                                        value={content}
                                        onChange={(e) => setContent(e.target.value)}
                                        className="form-control-custom"
                                        required
                                        maxLength={1000}
                                    />
                                    <div className="d-flex justify-content-between mt-2">
                                        <Form.Text className="text-muted">
                                            Mô tả càng chi tiết, chúng tôi càng dễ xử lý báo cáo của bạn.
                                        </Form.Text>
                                        <Form.Text className="text-muted">
                                            {content.length} / 1000 ký tự
                                        </Form.Text>
                                    </div>
                                </Form.Group>

                                <Form.Group className="mb-4">
                                    <Form.Label className="form-label-custom">
                                        <svg width="18" height="18" fill="none" stroke="currentColor" viewBox="0 0 24 24" className="label-icon">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                        </svg>
                                        Tệp minh chứng (tùy chọn)
                                    </Form.Label>
                                    <Form.Control
                                        id="evidence-input"
                                        type="file"
                                        accept="image/*,application/pdf"
                                        onChange={handleEvidenceChange}
                                        className="form-control-custom"
                                    />
                                    <Form.Text className="text-muted">
                                        Hỗ trợ định dạng: JPG, PNG, PDF. Kích thước tối đa: 10MB.
                                    </Form.Text>
                                    
                                    {/* Evidence Preview */}
                                    {evidencePreview && (
                                        <div className="evidence-preview mt-3">
                                            <div className="preview-wrapper">
                                                <Image
                                                    src={evidencePreview}
                                                    alt="Evidence preview"
                                                    rounded
                                                    className="preview-image"
                                                />
                                                <Button
                                                    variant="danger"
                                                    size="sm"
                                                    className="remove-preview-btn"
                                                    onClick={handleRemoveEvidence}
                                                >
                                                    <svg width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                                                    </svg>
                                                </Button>
                                            </div>
                                            <p className="text-muted mt-2 small">
                                                {evidence?.name}
                                            </p>
                                        </div>
                                    )}
                                </Form.Group>

                                <div className="form-actions">
                                    <Button
                                        type="submit"
                                        variant="primary"
                                        size="lg"
                                        disabled={loading}
                                        className="submit-btn"
                                    >
                                        {loading ? (
                                            <>
                                                <Spinner
                                                    animation="border"
                                                    size="sm"
                                                    className="me-2"
                                                />
                                                Đang gửi...
                                            </>
                                        ) : (
                                            <>
                                                <svg width="20" height="20" fill="none" stroke="currentColor" viewBox="0 0 24 24" className="me-2">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                                                </svg>
                                                Gửi báo cáo
                                            </>
                                        )}
                                    </Button>
                                </div>
                            </Form>
                        </Card.Body>
                    </Card>
                </div>
            </div>
        </>
    );
};

export default CreateReportPage;
