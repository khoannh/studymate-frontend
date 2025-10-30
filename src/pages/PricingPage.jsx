import React, { useEffect, useState } from "react";
import { Container, Row, Col, Card, Spinner, Alert, Button } from "react-bootstrap";
import { FaGem, FaRocket, FaCoins } from "react-icons/fa";
import { getAllPackages } from "../services/package";
import Header from "../components/Header";
import "../styles/pricing.css";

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
            <Header />

            <div className="pricing-hero text-center">
                <h1 className="fw-bold text-white">Nâng Tầm Học Tập Của Bạn 🚀</h1>
                <p className="text-white-50">Chọn gói token phù hợp để unlock nhiều tính năng hơn!</p>
            </div>

            <div className="pricing-wrapper">
                <Container className="py-5 pricing-page">
                    <h2 className="text-center mb-4 fw-bold text-gradient">Các gói Token</h2>

                    {loading ? (
                        <div className="text-center my-5">
                            <Spinner animation="border" variant="light" />
                        </div>
                    ) : error ? (
                        <Alert variant="danger" className="text-center">{error}</Alert>
                    ) : (
                        <Row className="g-4 justify-content-center">
                            {packages.map((pkg, index) => (
                                <Col key={pkg.id} xs={12} md={6} lg={4}>
                                    <Card className="package-card text-center border-0">
                                        <div className="package-icon mx-auto">
                                            {index % 3 === 0 ? <FaGem /> : index % 3 === 1 ? <FaRocket /> : <FaCoins />}
                                        </div>

                                        <Card.Title className="fw-bold mt-3 text-primary">{pkg.name}</Card.Title>
                                        <Card.Text className="small text-muted">{pkg.description || "Không có mô tả"}</Card.Text>

                                        <h3 className="fw-bold text-success mt-3">{pkg.price?.toLocaleString("vi-VN")} VND</h3>

                                        <Button className="mt-3 w-100 rounded-pill buy-btn">Mua ngay</Button>
                                    </Card>
                                </Col>
                            ))}
                        </Row>
                    )}
                </Container>
            </div>
        </>
    );
};

export default PricingPage;