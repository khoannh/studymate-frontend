import React, { useEffect, useState } from "react";
import { Card, Spinner, Image, Button } from "react-bootstrap";
import { useParams, useNavigate } from "react-router-dom";
import "../styles/account.css";
import defaultAvatar from "../assets/default-avatar.svg";
import { getPublicProfile, getUserAvatarBlob } from "../services/account";
import Header from "../components/Header";

const UserProfilePage = () => {
    const { username } = useParams();
    const navigate = useNavigate();

    const [profile, setProfile] = useState(null);
    const [imgSrc, setImgSrc] = useState(defaultAvatar);
    const [loading, setLoading] = useState(true);
    const [loadingAvatar, setLoadingAvatar] = useState(true);

    // Lấy thông tin public profile
    const fetchProfile = async () => {
        try {
            const resp = await getPublicProfile(username);
            if (resp && (resp.code === 0 || resp.code === 200)) {
                setProfile(resp.result);
            } else {
                setProfile(null);
            }
        } catch (err) {
            console.error("Lỗi khi lấy hồ sơ public:", err);
            setProfile(null);
        } finally {
            setLoading(false);
        }
    };

    // Lấy avatar user đó
    const fetchAvatar = async () => {
        try {
            const blob = await getUserAvatarBlob(username);
            if (blob && blob.size > 0) {
                const url = URL.createObjectURL(blob);
                setImgSrc(url);
            } else {
                setImgSrc(defaultAvatar);
            }
        } catch (err) {
            console.error("Lỗi khi lấy avatar người dùng:", err);
            setImgSrc(defaultAvatar);
        } finally {
            setLoadingAvatar(false);
        }
    };

    useEffect(() => {
        if (!username) return;
        fetchProfile();
        fetchAvatar();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [username]);

    // Loading
    if (loading) {
        return (
            <>
                <Header />
                <div className="account-loading text-center py-5">
                    <Spinner animation="border" />
                    <p>Đang tải hồ sơ người dùng...</p>
                </div>
            </>
        );
    }

    // Không tìm thấy
    if (!profile) {
        return (
            <>
                <Header />
                <div className="account-loading text-center py-5">
                    <p>Không tìm thấy người dùng.</p>
                    <Button
                        variant="secondary"
                        className="btn-back mt-3"
                        onClick={() => navigate(-1)}
                    >
                        ⬅️ Quay lại
                    </Button>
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
                        {/* Header giống AccountPage nhưng readonly */}
                        <div className="d-flex flex-column flex-md-row align-items-center mb-4 account-header">
                            <div className="position-relative me-md-4 mb-3 mb-md-0">
                                <div className="avatar-wrapper">
                                    <Image
                                        src={imgSrc}
                                        roundedCircle
                                        width={130}
                                        height={130}
                                        alt="Ảnh đại diện"
                                        className={`border ${loadingAvatar ? "opacity-50" : ""}`}
                                        onError={() => setImgSrc(defaultAvatar)}
                                    />
                                    {loadingAvatar && (
                                        <div className="avatar-loading">
                                            <Spinner animation="border" size="sm" />
                                        </div>
                                    )}
                                </div>
                                {/* ❌ KHÔNG cho đổi ảnh, nên không có input upload */}
                            </div>

                            <div className="text-center text-md-start">
                                <h4 className="account-name">{profile.username}</h4>
                                <p className="text-muted mb-1">{profile.email}</p>
                                <span className="badge bg-info px-3 py-2">
                                    ⭐ Điểm tin cậy: {profile.trustScore}
                                </span>
                            </div>
                        </div>

                        <hr />

                        {/* Thông tin chi tiết – chỉ mấy field public */}
                        <div className="account-details">
                            <h5 className="detail-title">Thông tin người dùng</h5>
                            <p>
                                <strong>Tên tài khoản:</strong> {profile.username}
                            </p>
                            <p>
                                <strong>Email:</strong> {profile.email}
                            </p>

                            <p className="text-muted fst-italic mt-2">
                                Đây là trang hồ sơ công khai, bạn không thể chỉnh sửa thông tin
                                của người dùng này.
                            </p>
                        </div>

                        {/* Chỉ có nút quay lại, không có update / renew password */}
                        <div className="d-flex justify-content-end mt-4 gap-2">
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

export default UserProfilePage;
