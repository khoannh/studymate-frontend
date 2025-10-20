import React, { useEffect, useState } from "react";
import { Container, Row, Col, Card, Spinner, Alert } from "react-bootstrap";
import { getAllPackages } from "../services/package"; // service gọi backend
import "../styles/pricing.css";
import Header from "../components/Header"; // 🟢 thêm header vào

const PricingPage = () => {
    const [packages, setPackages] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        async function fetchPackages() {
            try {
                const resp = await getAllPackages();
                if (resp && (resp.code === 200 || resp.code === 0)) {
                    setPackages(resp.result || []);
                } else if (Array.isArray(resp.result)) {
                    setPackages(resp.result);
                } else {
                    setError("Không lấy được danh sách gói token");
                }
            } catch (e) {
                setError("Lỗi khi tải gói token");
            } finally {
                setLoading(false);
            }
        }
        fetchPackages();
    }, []);

    return (
        <>
            <Header /> {/* 🟢 thêm header ở đây */}
            <Container className="py-5 pricing-page">
                <h2 className="text-center mb-4 fw-bold text-primary">Các gói Token</h2>

                {loading ? (
                    <div className="text-center my-5">
                        <Spinner animation="border" variant="primary" />
                    </div>
                ) : error ? (
                    <Alert variant="danger" className="text-center">
                        {error}
                    </Alert>
                ) : (
                    <Row className="g-4">
                        {packages.map((pkg) => (
                            <Col key={pkg.id} xs={12} md={6} lg={4}>
                                <Card className="h-100 shadow-sm package-card border-0">
                                    <Card.Body className="d-flex flex-column justify-content-between">
                                        <div>
                                            <Card.Title className="text-center text-primary fw-bold">
                                                {pkg.name}
                                            </Card.Title>
                                            <Card.Text className="text-center text-muted small">
                                                {pkg.description || "Không có mô tả"}
                                            </Card.Text>
                                        </div>

                                        <div className="text-center mt-3">
                                            <h3 className="text-success fw-bold mb-2">
                                                {pkg.price?.toLocaleString("vi-VN")} VND
                                            </h3>
                                            <p className="text-muted mb-0">
                                                🎟️ {pkg.coinAmount} token
                                            </p>
                                        </div>
                                    </Card.Body>
                                </Card>
                            </Col>
                        ))}
                    </Row>
                )}
            </Container>
        </>
    );
};

export default PricingPage;
