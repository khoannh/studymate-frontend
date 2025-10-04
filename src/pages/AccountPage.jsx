import { useEffect, useState } from "react";
import { Container, Row, Col, Card, Button, Spinner } from "react-bootstrap";
import { Link } from "react-router-dom";
import { viewCurrentAccount } from "../services/account";
import "../styles/account.css";

const AccountPage = () => {
    const [account, setAccount] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        viewCurrentAccount()
            .then((data) => {
                console.log("Account API result:", data);
                setAccount(data);
            })
            .catch((err) => {
                console.error("Failed to load account:", err);
                setError("Không thể tải thông tin tài khoản.");
            })
            .finally(() => setLoading(false));
    }, []);

    if (loading) {
        return (
            <Container className="mt-5 text-center">
                <Spinner animation="border" />
            </Container>
        );
    }

    if (error) {
        return (
            <Container className="mt-5 text-center text-danger">
                {error}
            </Container>
        );
    }

    if (!account) {
        return (
            <Container className="mt-5 text-center">
                Không có dữ liệu tài khoản.
            </Container>
        );
    }

    return (
        <Container className="account-page">
            <Row className="justify-content-center">
                <Col md={6}>
                    <Card className="account-card">
                        <Card.Body>
                            <div className="account-avatar">
                                {account.username.charAt(0).toUpperCase()}
                            </div>
                            <h3>{account.username}</h3>
                            <p>{account.email}</p>
                            <p>{account.fullName}</p>

                            <div className="account-actions d-flex gap-2 mt-3">
                                <Link to="/update-account">
                                    <Button variant="outline-primary">Cập nhật tài khoản</Button>
                                </Link>
                                <Link to="/renew-password">
                                    <Button variant="outline-secondary">Đổi mật khẩu</Button>
                                </Link>
                                <Button variant="outline-danger">Đăng xuất</Button>
                            </div>
                        </Card.Body>
                    </Card>
                </Col>
            </Row>
        </Container>
    );
};

export default AccountPage;
