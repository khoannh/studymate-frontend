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
            setMessage("Password does not match");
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
                setMessage("✅ renew password successfully.");
                setForm({ oldPassword: "", newPassword: "", confirmPassword: "" });
            } else {
                setMessage("❌ renew password failed.");
            }
        } catch (err) {
            console.error(err);
            setMessage("❌ Error when change password");
        } finally {
            setSaving(false);
        }
    };
    return (
        <div className="account-page">
            <div className="container py-4">
                <Card className="account-card shadow-sm p-4">
                    <h4 className="mb-3 text-center">renew password</h4>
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
                            <Form.Label>Old password</Form.Label>
                            <Form.Control
                                type="password"
                                name="oldPassword"
                                value={form.oldPassword}
                                onChange={handleChange}
                                placeholder="Enter current password"
                                required
                            />
                        </Form.Group>

                        <Form.Group className="mb-3">
                            <Form.Label>New password</Form.Label>
                            <Form.Control
                                type="password"
                                name="newPassword"
                                value={form.newPassword}
                                onChange={handleChange}
                                placeholder="Enter new password"
                                required
                            />
                        </Form.Group>

                        <Form.Group className="mb-4">
                            <Form.Label>Confirm password</Form.Label>
                            <Form.Control
                                type="password"
                                name="confirmPassword"
                                value={form.confirmPassword}
                                onChange={handleChange}
                                placeholder="Confirm password"
                                required
                            />
                        </Form.Group>

                        <div className="d-flex justify-content-end gap-2">
                            <Button
                                variant="secondary"
                                onClick={() => navigate("/account")}
                                disabled={saving}
                            >
                                BACK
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
                                        Changing...
                                    </>
                                ) : (
                                    "Change password"
                                )}
                            </Button>
                        </div>
                    </Form>
                </Card>
            </div>
        </div>
    );
};

export default RenewPasswordPage;
