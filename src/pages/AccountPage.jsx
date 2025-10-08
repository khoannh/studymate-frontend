import React, { useEffect, useState } from "react";
import { Card, Button, Form, Spinner } from "react-bootstrap";
import { useNavigate } from "react-router-dom";
import "../styles/account.css";
import { getAccountInfo, updateAvatar, getAvatarBlob } from "../services/account";

const AccountPage = () => {
    const [account, setAccount] = useState(null);
    const [avatarUrl, setAvatarUrl] = useState("");
    const [loading, setLoading] = useState(true);
    const [uploading, setUploading] = useState(false);
    const navigate = useNavigate();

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

    const fetchAvatar = async () => {
        const blob = await getAvatarBlob();
        if (blob) {
            setAvatarUrl(URL.createObjectURL(blob));
        }
    };

    useEffect(() => {
        fetchAccount();
        fetchAvatar();
    }, []);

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
            console.error("Lỗi upload avatar:", err);
        } finally {
            setUploading(false);
        }
    };

    if (loading) {
        return (
            <div className="account-loading text-center py-5">
                <Spinner animation="border" />
                <p>Đang tải thông tin tài khoản...</p>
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
                                <img
                                    src={avatarUrl || "/default-avatar.png"}
                                    onError={(e) => (e.target.src = "/default-avatar.png")}
                                    alt="Avatar"
                                    className={`avatar-img rounded-circle border ${uploading ? "opacity-50" : ""}`}
                                    width={130}
                                    height={130}
                                />
                                {uploading && (
                                    <div className="avatar-loading">
                                        <Spinner animation="border" size="sm" />
                                    </div>
                                )}
                            </div>

                            <Form.Label
                                htmlFor="avatar-upload"
                                className="btn btn-sm btn-outline-primary change-avatar-btn"
                            >
                                {uploading ? "Đang tải..." : "Đổi ảnh"}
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
                        <h5 className="detail-title">Thông tin chi tiết</h5>
                        <p><strong>Tên tài khoản:</strong> {account?.username}</p>
                        <p><strong>Email:</strong> {account?.email}</p>
                        <p><strong>Vai trò:</strong> {account?.roleName}</p>
                        <p><strong>Trạng thái:</strong> {account?.status}</p>
                    </div>

                    <div className="d-flex justify-content-end mt-4 gap-2">
                        <Button
                            variant="outline-primary"
                            onClick={() => navigate("/update-account")}
                            className="btn-action"
                        >
                            <i className="bi bi-pencil-square me-1"></i> Cập nhật tài khoản
                        </Button>
                        <Button
                            variant="outline-danger"
                            onClick={() => navigate("/renew-password")}
                            className="btn-action"
                        >
                            <i className="bi bi-key-fill me-1"></i> Đổi mật khẩu
                        </Button>
                        <Button
                            variant="secondary"
                            onClick={() => navigate(-1)}
                            className="btn-back"
                        >
                            ⬅️ Quay lại
                        </Button>
                    </div>
                </Card>
            </div>
        </div>
    );
};

export default AccountPage;
