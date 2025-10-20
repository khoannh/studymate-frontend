import React, { useState } from "react";
import Header from "../components/Header";
import { Button, Form, Spinner, Alert } from "react-bootstrap";
import { createReport } from "../services/report"; // ✅ dùng service chuẩn
import "../styles/report.css";

const CreateReportPage = () => {
    const [reportedUsername, setReportedUsername] = useState("");
    const [content, setContent] = useState("");
    const [evidence, setEvidence] = useState(null);
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState(null);
    const [error, setError] = useState(null);

    // ✅ Hàm lấy token chuẩn (giống service)
    const getToken = () => {
        return (
            localStorage.getItem("accessToken") ||
            localStorage.getItem("token") ||
            sessionStorage.getItem("accessToken") ||
            ""
        );
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setMessage(null);
        setError(null);

        const token = getToken();
        if (!token) {
            setError("Bạn cần đăng nhập trước khi gửi báo cáo.");
            setLoading(false);
            return;
        }

        try {
            const res = await createReport(reportedUsername, content, evidence, token);

            if (res.code === 201) {
                setMessage("Tạo báo cáo thành công!");
                setReportedUsername("");
                setContent("");
                setEvidence(null);
            } else {
                setError(res.message || "Không thể tạo báo cáo.");
            }
        } catch (err) {
            console.error("Create report error:", err);
            setError("Đã xảy ra lỗi, vui lòng thử lại!");
        } finally {
            setLoading(false);
        }
    };

    return (
        <>
            <Header />
            <div className="report-container">
                <h2>📝 Tạo Báo Cáo</h2>
                <Form onSubmit={handleSubmit} className="report-form">
                    <Form.Group className="mb-3">
                        <Form.Label>Tên người bị báo cáo</Form.Label>
                        <Form.Control
                            type="text"
                            placeholder="Nhập username..."
                            value={reportedUsername}
                            onChange={(e) => setReportedUsername(e.target.value)}
                            required
                        />
                    </Form.Group>

                    <Form.Group className="mb-3">
                        <Form.Label>Nội dung báo cáo</Form.Label>
                        <Form.Control
                            as="textarea"
                            rows={4}
                            placeholder="Nhập mô tả chi tiết..."
                            value={content}
                            onChange={(e) => setContent(e.target.value)}
                            required
                        />
                    </Form.Group>

                    <Form.Group className="mb-3">
                        <Form.Label>Tệp minh chứng (nếu có)</Form.Label>
                        <Form.Control
                            type="file"
                            accept="image/*,application/pdf"
                            onChange={(e) => setEvidence(e.target.files[0])}
                        />
                    </Form.Group>

                    {loading ? (
                        <Button variant="primary" disabled>
                            <Spinner animation="border" size="sm" /> Đang gửi...
                        </Button>
                    ) : (
                        <Button type="submit" variant="primary">
                            Gửi báo cáo
                        </Button>
                    )}
                </Form>

                {message && (
                    <Alert variant="success" className="mt-3">
                        {message}
                    </Alert>
                )}
                {error && (
                    <Alert variant="danger" className="mt-3">
                        {error}
                    </Alert>
                )}
            </div>
        </>
    );
};

export default CreateReportPage;
