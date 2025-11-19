import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
    Container,
    Row,
    Col,
    Card,
    Spinner,
    Alert,
    Button,
    Modal,
    Badge,
} from "react-bootstrap";
import { motion, AnimatePresence } from "framer-motion";
import { FaGem, FaRocket, FaCoins } from "react-icons/fa";
import { 
    FiExternalLink, 
    FiCopy, 
    FiZap, 
    FiShield, 
    FiClock, 
    FiUserPlus, // Icon Tham gia nhóm
    FiPlusSquare // Icon Tạo nhóm
} from "react-icons/fi";
import { getAllPackages } from "../services/package";
import { createPaymentLink } from "../services/payment";
import { getAccountInfo } from "../services/account";
import Header from "../components/Header";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";
import "../styles/pricing.css";

const PricingPage = () => {
    const [packages, setPackages] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [selectedPackage, setSelectedPackage] = useState(null);
    const [showCheckout, setShowCheckout] = useState(false);
    const [creatingLink, setCreatingLink] = useState(false);
    const [paymentData, setPaymentData] = useState(null);
    const [linkError, setLinkError] = useState("");
    const [accountInfo, setAccountInfo] = useState(null);
    const [accountLoading, setAccountLoading] = useState(false);
    const [copied, setCopied] = useState(false);

    // 🔹 STATE MỚI: Lưu số dư ban đầu để so sánh
    const [initialCoin, setInitialCoin] = useState(0);

    const { user, requireLogin } = useAuth() || {};
    const navigate = useNavigate();

    // 1. Load danh sách gói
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

    // 2. Load thông tin tài khoản
    const loadAccountInfo = useCallback(async () => {
        if (!user) {
            setAccountInfo(null);
            return;
        }
        setAccountLoading(true);
        try {
            const resp = await getAccountInfo();
            if (resp && (resp.code === 200 || resp.code === 0)) {
                setAccountInfo(resp.result);
            } else if (resp?.result) {
                setAccountInfo(resp.result);
            }
        } catch (err) {
            console.error("Không thể lấy thông tin tài khoản:", err);
        } finally {
            setAccountLoading(false);
        }
    }, [user]);

    useEffect(() => {
        loadAccountInfo();
    }, [loadAccountInfo]);

    // 🔹 LOGIC POLLING KIỂM TRA THANH TOÁN
    useEffect(() => {
        let intervalId;
        if (showCheckout && paymentData?.orderCode) {
            console.log("🔄 Đang chờ thanh toán... (Số dư gốc: " + initialCoin + ")");
            intervalId = setInterval(async () => {
                try {
                    const resp = await getAccountInfo();
                    if (resp && resp.result) {
                        const currentCoin = resp.result.coin || 0;
                        if (currentCoin > initialCoin) {
                            console.log("✅ Thanh toán thành công! Đang chuyển hướng...");
                            clearInterval(intervalId);
                            const successUrl = `/payment-success?orderCode=${paymentData.orderCode}&amount=${paymentData.amount}`;
                            navigate(successUrl);
                        }
                    }
                } catch (err) {
                    console.error("Lỗi check trạng thái:", err);
                }
            }, 3000);
        }
        return () => {
            if (intervalId) clearInterval(intervalId);
        };
    }, [showCheckout, paymentData, initialCoin, navigate]);

    const heroTags = useMemo(
        () => ["#StudyMateBoost", "#TokenTopUp", "#AlwaysLearning"],
        []
    );

    const handleBuyNow = (pkg) => {
        if (!user) {
            navigate("/login");
            return;
        }
        if (typeof requireLogin === "function") {
            const passed = requireLogin();
            if (!passed) return;
        }
        if (!accountInfo && !accountLoading) {
            loadAccountInfo();
        }
        setInitialCoin(accountInfo?.coin || 0);
        setSelectedPackage(pkg);
        setPaymentData(null);
        setLinkError("");
        setCopied(false);
        setShowCheckout(true);
    };

    const handleCloseModal = () => {
        setShowCheckout(false);
        setSelectedPackage(null);
        setPaymentData(null);
        setLinkError("");
        setCopied(false);
    };

    const handleCreateLink = async () => {
        if (!selectedPackage) return;
        if (!accountInfo?.accountID) {
            setLinkError("Không tìm thấy mã tài khoản của bạn, hãy đăng nhập lại nhé!");
            return;
        }
        setCreatingLink(true);
        setLinkError("");
        try {
            const returnUrl = `${window.location.origin}/payment-success`;
            const cancelUrl = `${window.location.origin}/payment-cancel`;
            const payload = {
                packageID: selectedPackage.id,
                accountID: accountInfo.accountID,
                returnUrl,
                cancelUrl,
            };
            const resp = await createPaymentLink(payload);
            setPaymentData(resp);
        } catch (err) {
            const message =
                err?.detailMessage || err?.message || "Không thể tạo link thanh toán, thử lại nhé!";
            setLinkError(message);
        } finally {
            setCreatingLink(false);
        }
    };

    const handleOpenCheckout = () => {
        if (paymentData?.checkoutUrl) {
            window.location.href = paymentData.checkoutUrl;
        }
    };

    const handleCopyLink = async () => {
        if (!paymentData?.checkoutUrl) return;
        try {
            await navigator.clipboard.writeText(paymentData.checkoutUrl);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        } catch (err) {
            setLinkError("Không thể copy link, bạn thử copy thủ công nhé!");
        }
    };

    const qrSource = useMemo(() => {
        if (!paymentData) return "";
        const qrPayload = paymentData.qrCode || paymentData.checkoutUrl || "";
        if (!qrPayload) return "";
        return `https://quickchart.io/qr?size=280&light=ffffff&dark=0f172a&text=${encodeURIComponent(
            qrPayload
        )}`;
    }, [paymentData]);

    const perkItems = useMemo(
        () => [
            {
                icon: <FiZap />,
                title: "Nạp token siêu tốc",
                description: "Thanh toán chỉ 30 giây, token vào ví StudyMate ngay lập tức.",
            },
            {
                icon: <FiShield />,
                title: "Bảo mật chuẩn ngân hàng",
                description: "3 lớp xác thực với cổng thanh toán đạt chuẩn ngân hàng, bảo vệ tài khoản.",
            },
            {
                icon: <FiClock />,
                title: "Chủ động mọi lúc",
                description: "Tạo link thanh toán 24/7, không cần chờ admin xử lý thủ công.",
            },
        ],
        []
    );

    return (
        <>
            <Header />

            <div className="pricing-hero text-center position-relative overflow-hidden">
                <div className="hero-glow" />
                <motion.h1
                    className="fw-bold text-white hero-title"
                    initial={{ opacity: 0, y: 40 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6 }}
                >
                    Tăng Tốc Học Tập Tức Thì ⚡
                </motion.h1>
                <motion.p
                    className="hero-subtitle"
                    initial={{ opacity: 0, y: 40 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6, delay: 0.15 }}
                >
                    Chọn gói token chuẩn Gen Z, thanh toán siêu nhanh, trải nghiệm StudyMate max tiện lợi.
                </motion.p>
                <motion.div
                    className="hero-tags"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.6 }}
                >
                    {heroTags.map((tag) => (
                        <span key={tag}>{tag}</span>
                    ))}
                </motion.div>
            </div>

            <div className="pricing-wrapper">
                <Container className="py-5 pricing-page">
                    
                    {/* --- PHẦN BẢNG GIÁ DỊCH VỤ MỚI --- */}
                    <motion.div 
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.5 }}
                        className="mb-5"
                    >
                        <div className="text-center mb-4">
                            <h5 className="fw-bold text-uppercase text-muted small ls-1">Chi phí sử dụng Token</h5>
                        </div>
                        <Row className="justify-content-center g-3">
                            <Col xs={12} md={5} lg={4}>
                                <div className="d-flex align-items-center bg-white rounded-4 p-3 shadow-sm border-0 h-100">
                                    <div className="d-flex align-items-center justify-content-center bg-light rounded-circle" style={{ width: 50, height: 50, minWidth: 50 }}>
                                        <FiUserPlus size={24} className="text-primary" />
                                    </div>
                                    <div className="ms-3 flex-grow-1">
                                        <h6 className="fw-bold mb-1 text-dark">Tham gia nhóm</h6>
                                        <small className="text-muted">Tham gia phòng học có sẵn</small>
                                    </div>
                                    <div className="text-end">
                                        <h4 className="fw-bold text-primary mb-0">5</h4>
                                        <small className="text-uppercase fw-bold text-muted" style={{fontSize: '10px'}}>Token</small>
                                    </div>
                                </div>
                            </Col>
                            <Col xs={12} md={5} lg={4}>
                                <div className="d-flex align-items-center bg-white rounded-4 p-3 shadow-sm border-0 h-100">
                                    <div className="d-flex align-items-center justify-content-center bg-light rounded-circle" style={{ width: 50, height: 50, minWidth: 50 }}>
                                        <FiPlusSquare size={24} className="text-success" />
                                    </div>
                                    <div className="ms-3 flex-grow-1">
                                        <h6 className="fw-bold mb-1 text-dark">Tạo nhóm mới</h6>
                                        <small className="text-muted">Làm chủ phòng học riêng</small>
                                    </div>
                                    <div className="text-end">
                                        <h4 className="fw-bold text-success mb-0">10</h4>
                                        <small className="text-uppercase fw-bold text-muted" style={{fontSize: '10px'}}>Token</small>
                                    </div>
                                </div>
                            </Col>
                        </Row>
                    </motion.div>
                    {/* --------------------------------- */}

                    <h2 className="text-center mb-4 fw-bold text-gradient">Các gói Token</h2>

                    {loading ? (
                        <div className="text-center my-5">
                            <Spinner animation="border" variant="light" />
                        </div>
                    ) : error ? (
                        <Alert variant="danger" className="text-center">{error}</Alert>
                    ) : (
                        <Row className="g-4 justify-content-center">
                            {packages.map((pkg, index) => {
                                const isFreePackage = Number(pkg?.price) === 0;
                                return (
                                    <Col key={pkg.id} xs={12} md={6} lg={4}>
                                        <motion.div
                                            className="pricing-card-wrapper"
                                            initial={{ opacity: 0, y: 40 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            transition={{ duration: 0.4, delay: index * 0.08 }}
                                            whileHover={{ y: -10, rotate: index % 2 === 0 ? -1 : 1 }}
                                        >
                                            <Card className="package-card text-center border-0">
                                                <div className="package-icon mx-auto">
                                                    {index % 3 === 0 ? (
                                                        <FaGem />
                                                    ) : index % 3 === 1 ? (
                                                        <FaRocket />
                                                    ) : (
                                                        <FaCoins />
                                                    )}
                                                </div>

                                                <Card.Title className="fw-bold mt-3 text-primary">
                                                    {pkg.name}
                                                </Card.Title>
                                                <Card.Text className="small text-muted">
                                                    {pkg.description || "Gói token cực tiện cho mọi học trình."}
                                                </Card.Text>

                                                <h3 className="fw-bold text-success mt-3">
                                                    {pkg.price?.toLocaleString("vi-VN")} VND
                                                </h3>

                                                <div className="token-pill mb-3">
                                                    <Badge bg="light" text="dark">
                                                        {pkg.tokenAmount?.toLocaleString("vi-VN")} token
                                                    </Badge>
                                                </div>

                                                <Button
                                                    className="mt-2 w-100 rounded-pill buy-btn"
                                                    onClick={() => handleBuyNow(pkg)}
                                                    disabled={isFreePackage}
                                                >
                                                    {isFreePackage ? "Đã miễn phí" : "Mua ngay"}
                                                </Button>
                                            </Card>
                                        </motion.div>
                                    </Col>
                                );
                            })}
                        </Row>
                    )}

                    <Row className="pricing-perks g-4 mt-5 justify-content-center">
                        {perkItems.map((perk, idx) => (
                            <Col key={perk.title} xs={12} md={6} lg={4}>
                                <motion.div
                                    className="perk-card"
                                    initial={{ opacity: 0, y: 30 }}
                                    whileInView={{ opacity: 1, y: 0 }}
                                    viewport={{ once: true }}
                                    transition={{ duration: 0.45, delay: idx * 0.1 }}
                                >
                                    <div className="perk-icon">{perk.icon}</div>
                                    <h5>{perk.title}</h5>
                                    <p>{perk.description}</p>
                                </motion.div>
                            </Col>
                        ))}
                    </Row>
                </Container>
            </div>

            <AnimatePresence>
                {showCheckout && (
                    <Modal
                        show={showCheckout}
                        onHide={handleCloseModal}
                        centered
                        size="lg"
                        contentClassName="payment-modal"
                        dialogClassName="payment-modal-dialog"
                    >
                        <div className="payment-modal__hero">
                            <span className="label">Thanh toán an toàn</span>
                            <h3>{selectedPackage?.name}</h3>
                            <p>Thanh toán cực nhanh – token về ví ngay khi giao dịch được xác nhận.</p>
                        </div>
                        <Modal.Body>
                            {selectedPackage && (
                                <div className="payment-summary">
                                    <div className="summary-card">
                                        <span className="label">Gói</span>
                                        <span className="value">{selectedPackage.name}</span>
                                    </div>
                                    <div className="summary-card">
                                        <span className="label">Token</span>
                                        <span className="value">
                                            {selectedPackage.tokenAmount?.toLocaleString("vi-VN") || "---"}
                                        </span>
                                    </div>
                                    <div className="summary-card">
                                        <span className="label">Giá</span>
                                        <span className="value price">
                                            {selectedPackage.price?.toLocaleString("vi-VN")} VND
                                        </span>
                                    </div>
                                </div>
                            )}

                            {linkError && (
                                <Alert variant="danger" className="mt-3 neon-alert">
                                    {linkError}
                                </Alert>
                            )}

                            {paymentData ? (
                                <div className="checkout-result mt-4">
                                    <div className="qr-zone">
                                        {qrSource ? (
                                            <img src={qrSource} alt="QR thanh toán" />
                                        ) : (
                                            <div className="qr-fallback">
                                                <p>QR chưa sẵn sàng, bạn mở link thanh toán nhé!</p>
                                            </div>
                                        )}
                                        <div className="d-flex align-items-center justify-content-center mt-2 text-primary">
                                            <Spinner animation="border" size="sm" className="me-2" />
                                            <small>Đang chờ xác nhận thanh toán...</small>
                                        </div>
                                        <p className="qr-hint">
                                            Quét mã bằng mobile banking. Hệ thống sẽ tự động chuyển trang khi nhận được tiền.
                                        </p>
                                    </div>
                                    <div className="cta-buttons">
                                        <Button className="btn-gradient" onClick={handleOpenCheckout}>
                                            <FiExternalLink className="me-2" />
                                            Thanh toán tại PayOS
                                        </Button>
                                        <Button
                                            variant="outline-light"
                                            className="btn-ghost"
                                            onClick={handleCopyLink}
                                        >
                                            <FiCopy className="me-2" />
                                            {copied ? "Đã copy rồi!" : "Copy link"}
                                        </Button>
                                    </div>
                                    <Alert variant="info" className="mt-3 payment-note">
                                        <strong>💡 Lưu ý:</strong> Nếu bạn đã chuyển khoản nhưng trang chưa tự động chuyển, hãy thử tải lại trang web nhé.
                                    </Alert>
                                    <div className="payment-bank-info mt-4">
                                        <div className="info-row">
                                            <span>Ngân hàng</span>
                                            <strong>{paymentData.bin || "---"}</strong>
                                        </div>
                                        <div className="info-row">
                                            <span>Tên tài khoản</span>
                                            <strong>{paymentData.accountName || "---"}</strong>
                                        </div>
                                        <div className="info-row">
                                            <span>Số tài khoản</span>
                                            <strong>{paymentData.accountNumber || "---"}</strong>
                                        </div>
                                        <div className="info-row">
                                            <span>Mô tả</span>
                                            <strong>{paymentData.description || selectedPackage?.name}</strong>
                                        </div>
                                    </div>
                                </div>
                            ) : (
                                <div className="pre-checkout mt-4">
                                    <p className="mb-4">
                                        {accountLoading
                                            ? "Đang xác thực tài khoản của bạn..."
                                            : "Xác nhận thanh toán để token bay về ví StudyMate trong chớp mắt."}
                                    </p>
                                    <Button
                                        className="btn-gradient"
                                        disabled={creatingLink || accountLoading}
                                        onClick={handleCreateLink}
                                    >
                                        {creatingLink ? (
                                            <Spinner animation="border" size="sm" className="me-2" />
                                        ) : (
                                            <FiZap className="me-2" />
                                        )}
                                        {creatingLink ? "Đang tạo link thanh toán..." : "Tạo link ngay"}
                                    </Button>
                                    <p className="secure-note mt-3">
                                        <FiShield className="me-2" />
                                        Thanh toán được bảo chứng bởi nhiều lớp bảo mật – chuẩn ngân hàng.
                                    </p>
                                </div>
                            )}
                        </Modal.Body>
                    </Modal>
                )}
            </AnimatePresence>
        </>
    );
};

export default PricingPage;