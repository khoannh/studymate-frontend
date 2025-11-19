import React, { useEffect, useState } from "react";
import { Spinner, Button } from "react-bootstrap";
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
            <div className="profile-container">
                <div className="profile-card">
                    {/* ==== CỘT BÊN TRÁI: AVATAR & TÊN ==== */}
                    <div className="profile-sidebar">
                        <div className="avatar-zone">
                            <img
                                src={imgSrc}
                                className={`profile-avatar ${loadingAvatar ? "low-opacity" : ""}`}
                                alt="avatar"
                                onError={() => setImgSrc(defaultAvatar)}
                            />
                            {loadingAvatar && (
                                <div className="avatar-spinner">
                                    <Spinner animation="border" size="sm" />
                                </div>
                            )}
                            {/* ❌ KHÔNG có nút đổi ảnh cho profile công khai */}
                        </div>

                        <h3 className="profile-name">{profile.username}</h3>
                    </div>

                    {/* ==== CỘT BÊN PHẢI: THÔNG TIN & HÀNH ĐỘNG ==== */}
                    <div className="profile-main">
                        {/* Stats - Ẩn coin, chỉ hiện trust score và role */}
                        <div className="profile-stats">
                            <div className="stat-item">
                                <span className="stat-value">⭐ {profile.trustScore ?? "—"}</span>
                                <span className="stat-label">Trust Score</span>
                            </div>
                            <div className="stat-item">
                                <span className="stat-value">{profile.role || "User"}</span>
                                <span className="stat-label">Vai trò</span>
                            </div>
                        </div>

                        <hr className="divider" />

                        {/* Thông tin chi tiết */}
                        <div className="profile-details">
                            <h5 className="section-title">Thông tin chi tiết</h5>

                            <div className="detail-row">
                                <strong>Email</strong>
                                <span>{profile.email}</span>
                            </div>

                            <div className="detail-block">
                                <strong>Tiểu sử</strong>
                                <p className="bio-content">
                                    {profile.bio || "Chưa cập nhật"}
                                </p>
                            </div>
                        </div>

                        {/* Chỉ có nút quay lại, không có nút chỉnh sửa */}
                        <div className="profile-actions">
                            <button
                                className="action-btn action-secondary"
                                onClick={() => navigate(-1)}
                            >
                                Quay lại
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
};

export default UserProfilePage;
