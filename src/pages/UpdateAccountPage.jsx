import React, { useEffect, useState } from "react";
import { Card, Button, Form, Spinner, Alert } from "react-bootstrap";
import { useNavigate } from "react-router-dom";
import "../styles/account.css";
import { getAccountInfo, updateCurrentAccount } from "../services/account";

const UpdateAccountPage = () => {
    const [account, setAccount] = useState(null);
    const [form, setForm] = useState({ fullName: "", email: "" });
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState("");
    const navigate = useNavigate();

    useEffect(() => {
        const fetchData = async () => {
            const resp = await getAccountInfo();
            if (resp && (resp.code === 200 || resp.code === 0)) {
                setAccount(resp.result);
                setForm({
                    fullName: resp.result.fullName || "",
                    email: resp.result.email || "",
                });
            }
            setLoading(false);
        };
        fetchData();
    }, []);

    const handleChange = (e) => {
        setForm({ ...form, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSaving(true);
        setMessage("");
        try {
            const resp = await updateCurrentAccount(form);
            if (resp && (resp.code === 200 || resp.code === 0)) {
                setMessage("Update account successfully");
            } else {
                setMessage("Update account failed");
            }
        } catch (err) {
            setMessage("error when updating account");
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return (
            <div className="text-center py-5">
                <Spinner animation="border" />
                <p>loading information</p>
            </div>
        );
    }

    return (
        <div className="account-page">
            <div className="container py-4">
                <Card className="account-card shadow-sm p-4">
                    <h4 className="mb-3 text-center">Update account</h4>
                    {message && (
                        <Alert
                            variant={
                                message.includes("Success") ? "success" : "danger"
                            }
                        >
                            {message}
                        </Alert>
                    )}
                    <Form onSubmit={handleSubmit}>
                        <Form.Group className="mb-3">
                            <Form.Label>Họ và tên</Form.Label>
                            <Form.Control
                                type="text"
                                name="fullName"
                                value={form.fullName}
                                onChange={handleChange}
                                placeholder="Fullname"
                            />
                        </Form.Group>

                        <Form.Group className="mb-3">
                            <Form.Label>Email</Form.Label>
                            <Form.Control
                                type="email"
                                name="email"
                                value={form.email}
                                onChange={handleChange}
                                placeholder="Enter email"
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
                                        Saving...
                                    </>
                                ) : (
                                    "Saving change"
                                )}
                            </Button>
                            <Button
                                variant="secondary"
                                onClick={() => navigate("/account")}
                                disabled={saving}
                            >
                                ⬅️ BACK
                            </Button>
                        </div>
                    </Form>
                </Card>
            </div>
        </div>
    );
};

export default UpdateAccountPage;