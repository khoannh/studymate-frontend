import React, { useEffect, useState } from "react";
// Bỏ Alert và các import không dùng
import { Button, Form, Spinner, Modal } from "react-bootstrap";
import { useNavigate } from "react-router-dom";
import "../styles/account.css";
import defaultAvatar from "../assets/default-avatar.svg";
import {
    getAccountInfo,
    updateAvatar,
    getAvatarBlob,
    getCurrentTrustScore,
    updateCurrentAccount,
    renewPassword,
} from "../services/account";
import Header from "../components/Header";
import { useToast } from '../context/ToastContext';
const AccountPage = () => {
    const [account, setAccount] = useState(null);
    const [imgSrc, setImgSrc] = useState(defaultAvatar);
    const [loading, setLoading] = useState(true);
    const [uploading, setUploading] = useState(false);
    const [trustScore, setTrustScore] = useState(null);
    const navigate = useNavigate();
    // 2. Khởi tạo hook
    const { showToast } = useToast();

    // Modal state
    const [showModal, setShowModal] = useState(false);
    const [modalTab, setModalTab] = useState("update"); // "update" or "password"

    // Update account form state
    const [updateForm, setUpdateForm] = useState({ bio: "", email: "" });
    const [updating, setUpdating] = useState(false);
    // 3. Xóa updateMessage state

    // Password form state
    const [passwordForm, setPasswordForm] = useState({
        oldPassword: "",
        newPassword: "",
        confirmPassword: "",
    });
    const [changingPassword, setChangingPassword] = useState(false);
    // 4. Xóa passwordMessage state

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

    // ... (fetchAvatar, fetchTrustScore, useEffect, handleAvatarUpload giữ nguyên) ...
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
            if (resp && (resp.code === 200 || resp.code === 0)) {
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
                showToast({ message: "Cập nhật ảnh đại diện thành công!", variant: "success" });
            } else {
                showToast({ message: "Cập nhật ảnh đại diện thất bại", variant: "danger" });
            }
        } catch (err) {
            console.error("Lỗi khi cập nhật avatar:", err);
            showToast({ message: "Lỗi khi cập nhật avatar", variant: "danger" });
        } finally {
            setUploading(false);
        }
    };


    // Modal handlers
    const handleOpenModal = (tab) => {
        setModalTab(tab);
        // 5. Xóa setUpdateMessage & setPasswordMessage
        if (tab === "update" && account) {
            setUpdateForm({
                // Sửa lỗi logic: fullName -> bio
                bio: account.bio || "", 
                email: account.email || "",
            });
        } else {
            setPasswordForm({
                oldPassword: "",
                newPassword: "",
                confirmPassword: "",
            });
        }
        setShowModal(true);
    };

    const handleCloseModal = () => {
        setShowModal(false);
        // 5. Xóa setUpdateMessage & setPasswordMessage
        setUpdating(false);
        setChangingPassword(false);
    };

    // Update account handler
    const handleUpdateAccount = async (e) => {
        e.preventDefault();
        setUpdating(true);
        // 6. Thay thế setUpdateMessage bằng showToast
        try {
            const resp = await updateCurrentAccount(updateForm);
            if (resp && (resp.code === 200 || resp.code === 0)) {
                showToast({ message: "Cập nhật thông tin thành công!", variant: "success" });
                await fetchAccount();
                setTimeout(() => {
                    handleCloseModal();
                }, 1500);
            } else {
                showToast({ message: "Cập nhật thông tin thất bại", variant: "danger" });
            }
        } catch (err) {
            console.error("Lỗi khi cập nhật tài khoản:", err);
            showToast({ message: "Lỗi khi cập nhật tài khoản", variant: "danger" });
        } finally {
            setUpdating(false);
        }
    };

    // Change password handler
    const handleChangePassword = async (e) => {
        e.preventDefault();
        // 7. Thay thế setPasswordMessage bằng showToast
        if (passwordForm.newPassword !== passwordForm.confirmPassword) {
            showToast({ message: "Mật khẩu mới không khớp", variant: "danger" });
            return;
        }

        setChangingPassword(true);
        try {
            const resp = await renewPassword(
                {
                    oldPassword: passwordForm.oldPassword,
                    newPassword: passwordForm.newPassword,
                    confirmNewPassword: passwordForm.confirmPassword,
                },
                localStorage.getItem("accessToken")
            );

            if (resp && (resp.code === 200 || resp.code === 0)) {
                showToast({ message: "Đổi mật khẩu thành công!", variant: "success" });
                setPasswordForm({
                    oldPassword: "",
                    newPassword: "",
                    confirmPassword: "",
                });
                setTimeout(() => {
                    handleCloseModal();
                }, 1500);
            } else {
                showToast({ message: resp?.message || "Đổi mật khẩu thất bại", variant: "danger" });
            }
        } catch (err) {
            console.error("Lỗi khi đổi mật khẩu:", err);
            showToast({ message: "Lỗi khi đổi mật khẩu", variant: "danger" });
        } finally {
            setChangingPassword(false);
        }
    };

    if (loading) {
        // ... (phần loading giữ nguyên) ...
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

    // ===== PHẦN JSX THAY ĐỔI =====
    return (
        <>
            <Header />
            <div className="profile-container">
                {/* ... (phần profile-card và sidebar giữ nguyên) ... */}
                <div className="profile-card">

                    {/* ==== CỘT BÊN TRÁI: AVATAR & TÊN ==== */}
                    <div className="profile-sidebar">
                        <div className="avatar-zone">
                            <img
                                src={imgSrc}
                                className={`profile-avatar ${uploading ? "low-opacity" : ""}`}
                                alt="avatar"
                                onError={() => setImgSrc(defaultAvatar)}
                            />
                            {uploading && (
                                <div className="avatar-spinner">
                                    <Spinner animation="border" size="sm" />
                                </div>
                            )}
                            <label htmlFor="avatar-upload" className="change-avatar-btn">
                                {uploading ? "Đang tải..." : "Đổi ảnh"}
                            </label>
                            <input
                                type="file"
                                id="avatar-upload"
                                className="d-none"
                                accept="image/*"
                                onChange={handleAvatarUpload}
                            />
                        </div>

                        <h3 className="profile-name">{account?.username}</h3>
                    </div>

                    {/* ==== CỘT BÊN PHẢI: THÔNG TIN & HÀNH ĐỘNG ==== */}
                    <div className="profile-main">
                        {/* ... (phần profile-stats giữ nguyên) ... */}
                        <div className="profile-stats">
                            <div className="stat-item">
                                <span className="stat-value">💰 {account?.coin ?? 0}</span>
                                <span className="stat-label">Coins</span>
                            </div>
                            <div className="stat-item">
                                <span className="stat-value">⭐ {trustScore ?? "—"}</span>
                                <span className="stat-label">Trust Score</span>
                            </div>
                            <div className="stat-item">
                                <span className="stat-value">{account?.role}</span>
                                <span className="stat-label">Vai trò</span>
                            </div>
                        </div>

                        <hr className="divider" />

                        {/* ... (phần profile-details giữ nguyên) ... */}
                        <div className="profile-details">
                            <h5 className="section-title">Thông tin chi tiết</h5>

                            <div className="detail-row">
                                <strong>Email</strong>
                                <span>{account?.email}</span>
                            </div>

                            <div className="detail-block">
                                <strong>Tiểu sử</strong>
                                <p className="bio-content">
                                    {account?.bio || "Chưa cập nhật"}
                                </p>
                            </div>
                        </div>

                        {/* ... (phần profile-actions giữ nguyên) ... */}
                        <div className="profile-actions">
                            <button
                                className="action-btn action-primary"
                                onClick={() => handleOpenModal("update")}
                            >
                                Cập nhật thông tin
                            </button>
                            {/* <button
                                className="action-btn action-warning"
                                onClick={() => handleOpenModal("password")}
                            >
                                Đổi mật khẩu
                            </button> */}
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

            {/* ========== MODAL CẬP NHẬT THÔNG TIN & ĐỔI MẬT KHẨU ========== */}
            <Modal
                show={showModal}
                onHide={handleCloseModal}
                centered
                size="lg"
                className="account-modal"
            >
                <Modal.Header closeButton className="modal-header-custom">
                    <div className="modal-tabs">
                        <button
                            type="button"
                            className={`modal-tab ${modalTab === "update" ? "active" : ""}`}
                            onClick={() => {
                                setModalTab("update");
                                if (account) {
                                    // Sửa lỗi logic: fullName -> bio
                                    setUpdateForm({
                                        bio: account.bio || "",
                                        email: account.email || "",
                                    });
                                }
                            }}
                        >
                            <svg width="20" height="20" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                            </svg>
                            Cập nhật thông tin
                        </button>
                        <button
                            type="button"
                            className={`modal-tab ${modalTab === "password" ? "active" : ""}`}
                            onClick={() => {
                                setModalTab("password");
                                setPasswordForm({
                                    oldPassword: "",
                                    newPassword: "",
                                    confirmPassword: "",
                                });
                            }}
                        >
                            <svg width="20" height="20" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                            </svg>
                            Đổi mật khẩu
                        </button>
                    </div>
                </Modal.Header>

                <Modal.Body className="modal-body-custom">
                    {/* Tab: Update Account */}
                    {modalTab === "update" && (
                        <Form onSubmit={handleUpdateAccount}>
                            {/* 8. Xóa Alert */}

                            <Form.Group className="mb-4">
                                <Form.Label className="form-label-custom">
                                    <svg width="18" height="18" fill="none" stroke="currentColor" viewBox="0 0 24 24" className="label-icon">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                                    </svg>
                                    Tiểu sử
                                </Form.Label>
                                <Form.Control
                                    as="textarea"
                                    rows={3}
                                    name="bio"
                                    value={updateForm.bio}
                                    onChange={(e) => setUpdateForm({ ...updateForm, bio: e.target.value })}
                                    placeholder="Nhập tiểu sử (tối đa 100 ký tự)"
                                    maxLength={100}
                                    className="form-control-custom"
                                />
                                <div className="char-counter">
                                    {(updateForm.bio?.length || 0)} / 100
                                </div>
                            </Form.Group>

                            <Form.Group className="mb-4">
                                <Form.Label className="form-label-custom">
                                    <svg width="18" height="18" fill="none" stroke="currentColor" viewBox="0 0 24 24" className="label-icon">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                                    </svg>
                                    Email
                                </Form.Label>
                                <Form.Control
                                    type="email"
                                    name="email"
                                    value={updateForm.email}
                                    onChange={(e) => setUpdateForm({ ...updateForm, email: e.target.value })}
                                    placeholder="Nhập email"
                                    className="form-control-custom"
                                    required
                                />
                            </Form.Group>

                            <div className="modal-actions">
                                {/* ... (buttons giữ nguyên) ... */}
                                <Button
                                    variant="secondary"
                                    onClick={handleCloseModal}
                                    disabled={updating}
                                    className="modal-btn-secondary"
                                >
                                    Hủy
                                </Button>
                                <Button
                                    type="submit"
                                    disabled={updating}
                                    className="modal-btn-primary"
                                >
                                    {updating ? (
                                        <>
                                            <Spinner as="span" animation="border" size="sm" className="me-2" />
                                            Đang lưu...
                                        </>
                                    ) : (
                                        "Lưu thay đổi"
                                    )}
                                </Button>
                            </div>
                        </Form>
                    )}

                    {/* Tab: Change Password */}
                    {modalTab === "password" && (
                        <Form onSubmit={handleChangePassword}>
                            {/* 8. Xóa Alert */}

                            {/* ... (các Form.Group mật khẩu giữ nguyên) ... */}
                            <Form.Group className="mb-4">
                                <Form.Label className="form-label-custom">
                                    <svg width="18" height="18" fill="none" stroke="currentColor" viewBox="0 0 24 24" className="label-icon">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                                    </svg>
                                    Mật khẩu hiện tại
                                </Form.Label>
                                <Form.Control
                                    type="password"
                                    name="oldPassword"
                                    value={passwordForm.oldPassword}
                                    onChange={(e) => setPasswordForm({ ...passwordForm, oldPassword: e.target.value })}
                                    placeholder="Nhập mật khẩu hiện tại"
                                    className="form-control-custom"
                                    required
                                />
                            </Form.Group>

                            <Form.Group className="mb-4">
                                <Form.Label className="form-label-custom">
                                    <svg width="18" height="18" fill="none" stroke="currentColor" viewBox="0 0 24 24" className="label-icon">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z" />
                                    </svg>
                                    Mật khẩu mới
                                </Form.Label>
                                <Form.Control
                                    type="password"
                                    name="newPassword"
                                    value={passwordForm.newPassword}
                                    onChange={(e) => setPasswordForm({ ...passwordForm, newPassword: e.target.value })}
                                    placeholder="Nhập mật khẩu mới"
                                    className="form-control-custom"
                                    required
                                />
                            </Form.Group>

                            <Form.Group className="mb-4">
                                <Form.Label className="form-label-custom">
                                    <svg width="18" height="18" fill="none" stroke="currentColor" viewBox="0 0 24 24" className="label-icon">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                                    </svg>
                                    Xác nhận mật khẩu mới
                                </Form.Label>
                                <Form.Control
                                    type="password"
                                    name="confirmPassword"
                                    value={passwordForm.confirmPassword}
                                    onChange={(e) => setPasswordForm({ ...passwordForm, confirmPassword: e.target.value })}
                                    placeholder="Nhập lại mật khẩu mới"
                                    className="form-control-custom"
                                    required
                                />
                            </Form.Group>

                            <div className="modal-actions">
                                {/* ... (buttons giữ nguyên) ... */}
                                <Button
                                    variant="secondary"
                                    onClick={handleCloseModal}
                                    disabled={changingPassword}
                                    className="modal-btn-secondary"
                                >
                                    Hủy
                                </Button>
                                <Button
                                    type="submit"
                                    disabled={changingPassword}
                                    className="modal-btn-warning"
                                >
                                    {changingPassword ? (
                                        <>
                                            <Spinner as="span" animation="border" size="sm" className="me-2" />
                                            Đang đổi...
                                        </>
                                    ) : (
                                        "Đổi mật khẩu"
                                    )}
                                </Button>
                            </div>
                        </Form>
                    )}
                </Modal.Body>
            </Modal>
        </>
    );

};

export default AccountPage;