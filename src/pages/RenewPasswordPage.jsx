import React, { useState } from "react";
import { Card, Button, Form, Spinner, Alert } from "react-bootstrap";
import { useNavigate } from "react-router-dom";
import "../styles/account.css";
import { renewPassword } from "../services/account";

const RenewPasswordPage = () => {
    const [form, setForm] = useState({
        oldPassword: "",
        newPassword: "",
        confirmPassword: "",
    });
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState("");
    const navigate = useNavigate();

    const handleChange = (e) => {
        setForm({ ...form, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (form.newPassword !== form.confirmPassword) {
            setMessage("❌ Mật khẩu mới không trùng khớp.");
            return;
        }

        setSaving(true);
        setMessage("");
        try {
            const resp = await renewPassword(
                {
                    oldPassword: form.oldPassword,
                    newPassword: form.newPassword,
                    confirmNewPassword: form.confirmPassword,
                },
                localStorage.getItem("accessToken")
            );

            if (resp && (resp.code === 200 || resp.code === 0)) {
                setMessage("✅ Đổi mật khẩu thành công!");
                setForm({ oldPassword: "", newPassword: "", confirmPassword: "" });
            } else {
                setMessage("❌ Đổi mật khẩu thất bại. Kiểm tra lại thông tin!");
            }
        } catch (err) {
            console.error(err);
            setMessage("❌ Có lỗi xảy ra khi đổi mật khẩu.");
        } finally {
            setSaving(false);
        }
    };
    return (
        <div className="account-page">
            <div className="container py-4">
                <Card className="account-card shadow-sm p-4">
                    <h4 className="mb-3 text-center">Đổi mật khẩu</h4>
                    {message && (
                        <Alert
                            variant={
                                message.includes("✅") ? "success" : "danger"
                            }
                        >
                            {message}
                        </Alert>
                    )}

                    <Form onSubmit={handleSubmit}>
                        <Form.Group className="mb-3">
                            <Form.Label>Mật khẩu cũ</Form.Label>
                            <Form.Control
                                type="password"
                                name="oldPassword"
                                value={form.oldPassword}
                                onChange={handleChange}
                                placeholder="Nhập mật khẩu hiện tại"
                                required
                            />
                        </Form.Group>

                        <Form.Group className="mb-3">
                            <Form.Label>Mật khẩu mới</Form.Label>
                            <Form.Control
                                type="password"
                                name="newPassword"
                                value={form.newPassword}
                                onChange={handleChange}
                                placeholder="Nhập mật khẩu mới"
                                required
                            />
                        </Form.Group>

                        <Form.Group className="mb-4">
                            <Form.Label>Nhập lại mật khẩu mới</Form.Label>
                            <Form.Control
                                type="password"
                                name="confirmPassword"
                                value={form.confirmPassword}
                                onChange={handleChange}
                                placeholder="Xác nhận mật khẩu mới"
                                required
                            />
                        </Form.Group>

                        <div className="d-flex justify-content-end gap-2">
                            <Button
                                variant="secondary"
                                onClick={() => navigate("/account")}
                                disabled={saving}
                            >
                                Quay lại
                            </Button>
                            <Button
                                type="submit"
                                className="btn-login-primary"
                                disabled={saving}
                            >
                                {saving ? (
                                    <>
                                        <Spinner
                                            as="span"
                                            animation="border"
                                            size="sm"
                                            className="me-2"
                                        />
                                        Đang đổi...
                                    </>
                                ) : (
                                    "Đổi mật khẩu"
                                )}
                            </Button>
                            <Button
                                variant="secondary"
                                onClick={() => navigate("/account")}
                                disabled={saving}
                            >
                                ⬅️ Quay lại
                            </Button>
                        </div>
                    </Form>
                </Card>
            </div>
        </div>
    );
};

export default RenewPasswordPage;
