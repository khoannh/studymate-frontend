import React, { useMemo } from "react";
import { Button, Container } from "react-bootstrap";
import { Link, useLocation } from "react-router-dom";
import { FiAlertTriangle } from "react-icons/fi";
import Header from "../components/Header";
import "../styles/payment-status.css";

const PaymentCancel = () => {
    const location = useLocation();
    const params = useMemo(() => new URLSearchParams(location.search), [location.search]);
    const orderCode = params.get("orderCode");

    return (
        <>
            <Header />
            <div className="payment-status-hero cancel">
                <div className="glow" />
                <Container className="payment-status-container">
                    <span className="status-label warning">Thanh toán chưa hoàn tất</span>
                    <h1>Oops! Giao dịch đã bị huỷ 🌀</h1>
                    <p>
                        Có vẻ bạn vừa dừng lại giữa chừng. Không sao cả, bạn có thể tạo lại link thanh toán
                        bất cứ lúc nào và tiếp tục nâng cấp tài khoản của mình.
                    </p>

                    <div className="status-summary">
                        <div className="summary-row">
                            <span>Mã giao dịch</span>
                            <strong>{orderCode || "—"}</strong>
                        </div>
                        <div className="summary-row">
                            <span>Trạng thái</span>
                            <strong>Đã huỷ / Chưa thanh toán</strong>
                        </div>
                    </div>

                    <div className="status-tip warning">
                        <FiAlertTriangle />
                        <span>
                            Ví của bạn vẫn giữ nguyên. Khi sẵn sàng, hãy chọn lại gói token và tạo một link
                            mới để tiếp tục.
                        </span>
                    </div>

                    <div className="status-actions">
                        <Button as={Link} to="/pricing" className="btn-gradient">
                            Chọn lại gói khác
                        </Button>
                        <Button as={Link} to="/" className="btn-ghost">
                            Về trang chủ
                        </Button>
                    </div>
                </Container>
            </div>
        </>
    );
};

export default PaymentCancel;

