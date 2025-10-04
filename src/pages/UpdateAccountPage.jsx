import { useEffect, useState } from "react";
import { Container, Row, Col, Card, Button, Spinner, Form, Alert } from "react-bootstrap";
import { viewCurrentAccount, updateCurrentAccount } from "../services/account";
import "../styles/account.css";

const UpdateAccountPage = () => {
    const [account, setAccount] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [success, setSuccess] = useState(null);

    useEffect(() => {
        viewCurrentAccount()
            .then((data) => setAccount(data))
            .catch(() => setError("Không thể tải thông tin tài khoản."))
            .finally(() => setLoading(false));
    }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError(null);
        setSuccess(null);
        try {
            const result = await updateCurrentAccount(account);
            setAccount(result);
            setSuccess("Cập nhật tài khoản thành công!");
        } catch (err) {
            setError(err.message || "Lỗi khi cập nhật tài khoản.");
        }
    };

    if (loading) {
        return (
            <Container className="mt-5 text-center">
                <Spinner animation="border" />
            </Container>
        );
    }

    if (error && !account) {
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
                            <h3 className="mb-3">Cập nhật tài khoản</h3>

                            {error && <Alert variant="danger">{error}</Alert>}
                            {success && <Alert variant="success">{success}</Alert>}

                            <Form onSubmit={handleSubmit}>
                                <Form.Group className="mb-3">
                                    <Form.Label>Username</Form.Label>
                                    <Form.Control
                                        type="text"
                                        value={account.username || ""}
                                        onChange={(e) =>
                                            setAccount({ ...account, username: e.target.value })
                                        }
                                        required
                                    />
                                </Form.Group>

                                <Form.Group className="mb-3">
                                    <Form.Label>Email</Form.Label>
                                    <Form.Control
                                        type="email"
                                        value={account.email || ""}
                                        onChange={(e) =>
                                            setAccount({ ...account, email: e.target.value })
                                        }
                                        required
                                    />
                                </Form.Group>

                                <Form.Group className="mb-3">
                                    <Form.Label>Full Name</Form.Label>
                                    <Form.Control
                                        type="text"
                                        value={account.fullName || ""}
                                        onChange={(e) =>
                                            setAccount({ ...account, fullName: e.target.value })
                                        }
                                    />
                                </Form.Group>

                                <div className="account-actions d-flex gap-2">
                                    <Button variant="outline-primary" type="submit">
                                        Lưu thay đổi
                                    </Button>
                                    <Button
                                        variant="outline-secondary"
                                        type="reset"
                                        onClick={() => window.history.back()}
                                    >
                                        Hủy
                                    </Button>
                                </div>
                            </Form>
                        </Card.Body>
                    </Card>
                </Col>
            </Row>
        </Container>
    );
};

export default UpdateAccountPage;