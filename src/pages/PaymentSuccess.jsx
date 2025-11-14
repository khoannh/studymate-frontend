import React, { useEffect, useMemo, useState } from "react";
import { Button, Container } from "react-bootstrap";
import { Link, useLocation } from "react-router-dom";
import { FiAlertTriangle, FiCheckCircle, FiRefreshCw } from "react-icons/fi";
import Header from "../components/Header";
import { getAccountInfo } from "../services/account";
import "../styles/payment-status.css";

const PaymentSuccess = () => {
    const location = useLocation();
    const [accountSnapshot, setAccountSnapshot] = useState(null);
    const [loadingAccount, setLoadingAccount] = useState(false);
    const [accountError, setAccountError] = useState("");

    const params = useMemo(() => new URLSearchParams(location.search), [location.search]);
    const orderCode = params.get("orderCode");
    const amount = params.get("amount");

    useEffect(() => {
        async function fetchAccount() {
            setLoadingAccount(true);
            setAccountError("");
            try {
                const resp = await getAccountInfo();
                if (resp && (resp.code === 200 || resp.code === 0)) {
                    setAccountSnapshot(resp.result);
                } else if (resp?.result) {
                    setAccountSnapshot(resp.result);
                } else {
                    setAccountError("Không thể tải thông tin ví của bạn. Thử tải lại trang nhé!");
                }
            } catch (err) {
                setAccountError("Không thể kết nối tới máy chủ. Vui lòng thử lại.");
            } finally {
                setLoadingAccount(false);
            }
        }

        fetchAccount();
    }, []);

    const walletDisplay = loadingAccount
        ? "Đang tải..."
        : accountSnapshot?.coin !== undefined
        ? `${Number(accountSnapshot.coin).toLocaleString("vi-VN")} token`
        : accountError || "Chưa xác định";

    const noteState = accountError ? "warning" : "success";
    const noteMessage = accountError
        ? accountError
        : "Ví StudyMate của bạn sẽ được cộng token ngay khi hệ thống đồng bộ xong.";

    const handleRefresh = () => window.location.reload();

    return (
        <>
            <Header />
            <div className="payment-status-hero success">
                <div className="glow" />
                <Container className="payment-status-container">
                    <span className="status-label">Thanh toán thành công</span>
                    <h1>Token đang bay vào ví của bạn ✨</h1>
                    <p>
                        Hệ thống đã xác nhận giao dịch. Nếu bạn chưa thấy token cộng thêm, hãy đợi vài
                        giây để hệ thống đồng bộ hoặc nhấn tải lại trạng thái.
                    </p>

                    <div className="status-summary">
                        <div className="summary-row">
                            <span>Mã giao dịch</span>
                            <strong>{orderCode || "—"}</strong>
                        </div>
                        <div className="summary-row">
                            <span>Số tiền</span>
                            <strong>
                                {amount
                                    ? Number(amount).toLocaleString("vi-VN") + " VND"
                                    : "—"}
                            </strong>
                        </div>
                        <div className="summary-row">
                            <span>Trạng thái ví</span>
                            <strong>
                                {walletDisplay}
                            </strong>
                        </div>
                    </div>

                    <div className={`status-tip ${noteState}`}>
                        {accountError ? <FiAlertTriangle /> : <FiCheckCircle />}
                        <span>{noteMessage}</span>
                        <button type="button" className="link-button" onClick={handleRefresh}>
                            <FiRefreshCw />
                            {accountError ? "Thử tải lại" : "Làm mới số dư"}
                        </button>
                    </div>

                    <div className="status-actions">
                        <Button
                            className="btn-gradient"
                            as={Link}
                            to="/pricing"
                        >
                            Mua thêm gói khác
                        </Button>
                        <Button as={Link} to="/account" className="btn-ghost">
                            Xem ví của tôi
                        </Button>
                    </div>
                </Container>
            </div>
        </>
    );
};

export default PaymentSuccess;

