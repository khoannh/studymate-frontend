import React, {useEffect, useState} from 'react';
import { Navbar, Container, Button, Nav, Image } from 'react-bootstrap';
import { Link, useNavigate  } from 'react-router-dom';
import '../styles/header.css';
import logoImage from '../assets/logo.png';
import defaultAvatar from '../assets/default-avatar.svg';
import { useAuth } from '../context/AuthContext';
import { getCoin, getAvatarBlob } from '../services/account';

const Header = () => {
    const { user, logout, requireLogin } = useAuth() || {};
    const navigate = useNavigate();

    const displayName = user && (user.username || user.name || user.displayName || user.email || user.id || 'User');

    // ============================
    // Avatar Load (giống AccountPage)
    // ============================
    const [imgSrc, setImgSrc] = useState(defaultAvatar);

    useEffect(() => {
        async function fetchAvatar() {
            if (!user) {
                setImgSrc(defaultAvatar);
                return;
            }

            try {
                const blob = await getAvatarBlob();
                if (blob && blob.size > 0) {
                    const url = URL.createObjectURL(blob);
                    setImgSrc(url);
                } else {
                    setImgSrc(defaultAvatar);
                }
            } catch {
                setImgSrc(defaultAvatar);
            }
        }

        fetchAvatar();
    }, [user]);

    // ============================
    // Token / Coin load
    // ============================
    const tokenCountFromUser = user && (typeof user.tokens !== 'undefined' ? user.tokens : 0);
    const [coinCount, setCoinCount] = useState(tokenCountFromUser || 0);
    const [loadingCoins, setLoadingCoins] = useState(false);

    useEffect(() => {
        let mounted = true;
        async function fetchCoins() {
            if (!user) return;
            const bearer = user.accessToken || user.token || user.jwt || null;
            setLoadingCoins(true);
            try {
                const resp = await getCoin(bearer);
                if (resp && resp.result && typeof resp.result.coin !== 'undefined') {
                    if (mounted) setCoinCount(Number(resp.result.coin) || 0);
                }
            } finally {
                if (mounted) setLoadingCoins(false);
            }
        }
        fetchCoins();
        return () => { mounted = false; };
    }, [user]);

    const handleMyRoomClick = (e) => {
        e.preventDefault();
        requireLogin(() => navigate('/room'));
    };

    return (
        <Navbar expand="lg" className="studystream-header">
            <Container fluid>
                <Navbar.Brand as={Link} to="/" className="studystream-logo">
                    <div className="logo-icon">
                        <img src={logoImage} alt="StudyMate Logo" className="logo-image" />
                    </div>
                </Navbar.Brand>

                <Navbar.Toggle aria-controls="main-navbar-nav" className="border-0" />
                <Navbar.Collapse id="main-navbar-nav">
                    <Nav className="me-auto">
                        <Nav.Link href="#" onClick={handleMyRoomClick} className="nav-link-studystream">
                            <i className="bi bi-easel me-2"></i>Phòng của tôi
                        </Nav.Link>
                        <Nav.Link as={Link} to="/documents" className="nav-link-studystream">
                            <i className="bi bi-folder me-2"></i>Tài liệu
                        </Nav.Link>
                        <Nav.Link as={Link} to="/pricing" className="nav-link-studystream">
                            <i className="bi bi-star me-2"></i>Buy tokens
                        </Nav.Link>
                        <Nav.Link as={Link} to="/about" className="nav-link-studystream">
                            <i className="bi bi-info-circle me-2"></i>About Us
                        </Nav.Link>
                    </Nav>

                    <Nav className="gap-2 align-items-center">
                        {!user ? (
                            <>
                                <Button as={Link} to="/login" variant="outline-primary" className="btn-login">
                                    Đăng nhập
                                </Button>
                                <Button as={Link} to="/register" variant="primary" className="btn-register">
                                    Tạo tài khoản
                                </Button>
                            </>
                        ) : (
                            <div className="d-flex align-items-center gap-3 user-chip">
                                <Link to="/account" className="d-flex align-items-center gap-2 text-decoration-none text-dark">
                                    <Image
                                        src={imgSrc}
                                        roundedCircle
                                        width={40}
                                        height={40}
                                        alt="avatar"
                                        onError={() => setImgSrc(defaultAvatar)}
                                    />
                                    <div className="d-flex flex-column pe-2">
                                        <strong className="user-name">{displayName}</strong>
                                        <small className="text-muted">Xu: {loadingCoins ? '...' : coinCount}</small>
                                    </div>
                                </Link>

                                <Button
                                    variant="outline-secondary"
                                    size="sm"
                                    onClick={() => logout && logout()}
                                >
                                    Đăng xuất
                                </Button>
                            </div>
                        )}
                    </Nav>
                </Navbar.Collapse>
            </Container>
        </Navbar>
    );
};

export default Header;
