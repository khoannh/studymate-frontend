import React, { useEffect, useState } from "react";
import { Card, Button, Form, Spinner, Image } from "react-bootstrap";
import { useNavigate } from "react-router-dom";
import "../styles/account.css";
import defaultAvatar from "../assets/default-avatar.svg";
import {
    getAccountInfo,
    updateAvatar,
    getAvatarBlob,
    getCurrentTrustScore,
} from "../services/account";
import Header from "../components/Header";

const AccountPage = () => {
    const [account, setAccount] = useState(null);
    const [imgSrc, setImgSrc] = useState(defaultAvatar);
    const [loading, setLoading] = useState(true);
    const [uploading, setUploading] = useState(false);
    const [trustScore, setTrustScore] = useState(null);
    const navigate = useNavigate();

    const fetchAccount = async () => {
        try {
            const resp = await getAccountInfo();
            if (resp && (resp.code === 0 || resp.code === 200)) {
                setAccount(resp.result);
            }
        } catch (err) {
            console.error("Lỗi khi tải thông tin tài khoản:", err);
        } finally {
            setLoading(false);
        }
    };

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
            console.error("Lỗi khi tải ảnh đại diện:", err);
            setImgSrc(defaultAvatar);
        }
    };

    const fetchTrustScore = async () => {
        try {
            const resp = await getCurrentTrustScore();
            console.log("trust-score resp:", resp);
            if (resp && (resp.code === 200 || resp.code === 0)) {
                // { code, message, result: { accountId, trustScore } }
                setTrustScore(resp.result?.trustScore ?? null);
            } else {
                setTrustScore(null);
            }
        } catch (err) {
            console.error("Lỗi khi tải trust score:", err);
            setTrustScore(null);
        }
    };

    useEffect(() => {
        fetchAccount();
        fetchAvatar();
        fetchTrustScore();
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
            console.error("Lỗi khi cập nhật avatar:", err);
        } finally {
            setUploading(false);
        }
    };

    if (loading) {
        return (
            <>
                <Header />
                <div className="account-loading text-center py-5">
                    <Spinner animation="border" />
                    <p>Đang tải thông tin tài khoản...</p>
                </div>
            </>
        );
    }

    return (
        <>
            <Header />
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
                                        alt="Ảnh đại diện"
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
                                <h4 className="account-name">
                                    {account?.fullName || account?.username}
                                </h4>
                                <p className="text-muted mb-1">{account?.email}</p>
                                <span className="badge bg-gradient-primary px-3 py-2">
                                    💰 Số coin: {account?.coin ?? "—"}
                                </span>
                            </div>
                        </div>

                        <hr />

                        <div className="account-details">
                            <h5 className="detail-title">Thông tin chi tiết</h5>
                            <p>
                                <strong>Tên tài khoản:</strong> {account?.username}
                            </p>
                            <p>
                                <strong>Email:</strong> {account?.email}
                            </p>
                            <p>
                                <strong>Vai trò:</strong> {account?.role}
                            </p>
                            <p>
                                <strong>Điểm tin cậy (trust score):</strong>{" "}
                                {trustScore ?? "—"}
                            </p>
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
        </>
    );
};

export default AccountPage;
