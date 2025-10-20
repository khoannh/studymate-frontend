import React, { useEffect, useState } from "react";
import { Card, Button, Form, Spinner, Image } from "react-bootstrap";
import { useNavigate } from "react-router-dom";
import "../styles/account.css";
import defaultAvatar from "../assets/default-avatar.svg";
import { getAccountInfo, updateAvatar, getAvatarBlob } from "../services/account";

const AccountPage = () => {
    const [account, setAccount] = useState(null);
    const [imgSrc, setImgSrc] = useState(defaultAvatar);
    const [loading, setLoading] = useState(true);
    const [uploading, setUploading] = useState(false);
    const navigate = useNavigate();

    // --- Fetch Account Info ---
    const fetchAccount = async () => {
        try {
            const resp = await getAccountInfo();
            if (resp && (resp.code === 0 || resp.code === 200)) {
                setAccount(resp.result);
            }
        } catch (err) {
            console.error("Error fetching account:", err);
        } finally {
            setLoading(false);
        }
    };

    // --- Fetch Avatar giống Header ---
    const fetchAvatar = async () => {
        try {
            const blob = await getAvatarBlob();
            if (blob && blob.size > 0) {
                const url = URL.createObjectURL(blob);
                setImgSrc(url);
            } else {
                setImgSrc(defaultAvatar);
            }
        } catch (err) {
            console.error("Error fetching avatar:", err);
            setImgSrc(defaultAvatar);
        }
    };

    useEffect(() => {
        fetchAccount();
        fetchAvatar();
    }, []);

    // --- Upload Avatar ---
    const handleAvatarUpload = async (e) => {
        const file = e.target.files[0];
        if (!file) return;
        setUploading(true);
        try {
            const resp = await updateAvatar(file);
            if (resp && (resp.code === 0 || resp.code === 200)) {
                await fetchAvatar();
            }
        } catch (err) {
            console.error("Error uploading avatar:", err);
        } finally {
            setUploading(false);
        }
    };

    if (loading) {
        return (
            <div className="account-loading text-center py-5">
                <Spinner animation="border" />
                <p>Loading account information...</p>
            </div>
        );
    }

    return (
        <div className="account-page">
            <div className="container py-4">
                <Card className="account-card shadow">
                    <div className="d-flex flex-column flex-md-row align-items-center mb-4 account-header">
                        <div className="position-relative me-md-4 mb-3 mb-md-0">
                            <div className="avatar-wrapper">
                                <Image
                                    src={imgSrc}
                                    roundedCircle
                                    width={130}
                                    height={130}
                                    alt="Avatar"
                                    className={`border ${uploading ? "opacity-50" : ""}`}
                                    onError={() => setImgSrc(defaultAvatar)}
                                />
                                {uploading && (
                                    <div className="avatar-loading">
                                        <Spinner animation="border" size="sm" />
                                    </div>
                                )}
                            </div>

                            <Form.Label
                                htmlFor="avatar-upload"
                                className="btn btn-sm btn-outline-primary change-avatar-btn mt-2"
                            >
                                {uploading ? "Uploading..." : "Đổi ảnh"}
                            </Form.Label>
                            <Form.Control
                                type="file"
                                id="avatar-upload"
                                accept="image/*"
                                className="d-none"
                                onChange={handleAvatarUpload}
                            />
                        </div>

                        <div className="text-center text-md-start">
                            <h4 className="account-name">{account?.fullName || account?.username}</h4>
                            <p className="text-muted mb-1">{account?.email}</p>
                            <span className="badge bg-gradient-primary px-3 py-2">
                                💰 Coins: {account?.coin ?? "—"}
                            </span>
                        </div>
                    </div>

                    <hr />

                    <div className="account-details">
                        <h5 className="detail-title">Detail information</h5>
                        <p><strong>Account name:</strong> {account?.username}</p>
                        <p><strong>Email:</strong> {account?.email}</p>
                        <p><strong>Role:</strong> {account?.role}</p>
                        <p>
                            <strong>Status:</strong>{" "}
                            {account?.isActive ? (
                                <span className="text-success fw-bold">Active</span>
                            ) : (
                                <span className="text-danger fw-bold">Banned</span>
                            )}
                        </p>
                    </div>

                    <div className="d-flex justify-content-end mt-4 gap-2">
                        <Button
                            variant="outline-primary"
                            onClick={() => navigate("/update-account")}
                            className="btn-action"
                        >
                            <i className="bi bi-pencil-square me-1"></i> Update account
                        </Button>
                        <Button
                            variant="outline-danger"
                            onClick={() => navigate("/renew-password")}
                            className="btn-action"
                        >
                            <i className="bi bi-key-fill me-1"></i> Renew password
                        </Button>
                        <Button
                            variant="secondary"
                            onClick={() => navigate(-1)}
                            className="btn-back"
                        >
                            ⬅️ Back
                        </Button>
                    </div>
                </Card>
            </div>
        </div>
    );
};

export default AccountPage;
