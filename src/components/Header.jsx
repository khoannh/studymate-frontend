import React, { useEffect, useState, useMemo } from 'react';
import { Layout, Menu, Button, Avatar, Space, Typography, Dropdown, Badge, Spin } from 'antd';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import {
    HomeOutlined,
    FileTextOutlined,
    CreditCardOutlined,
    QuestionCircleOutlined,
    LogoutOutlined,
    UserOutlined,
    LoginOutlined,
    UserAddOutlined,
    DownOutlined,
    WalletOutlined,
} from '@ant-design/icons';
import logoImage from '../assets/logo.png';
import defaultAvatar from '../assets/default-avatar.svg';
import '../styles/header.css';
import { useAuth } from '../context/AuthContext';
import { getCoin, getAvatarBlob } from '../services/account';

const { Header: AntHeader } = Layout;
const { Text } = Typography;

const Header = () => {
    const { user, logout, requireLogin } = useAuth() || {};
    const navigate = useNavigate();
    const location = useLocation();

    const displayName =
        user?.username || user?.name || user?.displayName || user?.email || 'User';

    const [coinCount, setCoinCount] = useState(user?.tokens || 0);
    const [loadingCoins, setLoadingCoins] = useState(false);
    const [imgSrc, setImgSrc] = useState(defaultAvatar);
    const [loadingAvatar, setLoadingAvatar] = useState(true);

    // 🧩 Fetch avatar thật từ backend
    const fetchAvatar = async () => {
        if (!user) {
            setImgSrc(defaultAvatar);
            return;
        }
        try {
            setLoadingAvatar(true);
            const blob = await getAvatarBlob();
            if (blob && blob.size > 0) {
                const url = URL.createObjectURL(blob);
                setImgSrc(url);
            } else {
                setImgSrc(defaultAvatar);
            }
        } catch (err) {
            console.error('Error fetching avatar in Header:', err);
            setImgSrc(defaultAvatar);
        } finally {
            setLoadingAvatar(false);
        }
    };

    useEffect(() => {
        fetchAvatar();
    }, [user]);

    // 🪙 Fetch số coin
    useEffect(() => {
        let mounted = true;
        if (!user) {
            setCoinCount(0);
            return;
        }

        const bearer =
            user.accessToken ||
            user.token ||
            user.authToken ||
            user.jwt ||
            user.authorization;

        const fetchCoins = async () => {
            setLoadingCoins(true);
            try {
                const resp = await getCoin(bearer);
                if (
                    resp &&
                    (resp.code === 200 || resp.code === 0) &&
                    resp.result?.coin !== undefined &&
                    mounted
                ) {
                    setCoinCount(Number(resp.result.coin) || 0);
                }
            } catch {
                // ignore
            } finally {
                if (mounted) setLoadingCoins(false);
            }
        };

        fetchCoins();
        return () => { mounted = false; };
    }, [user]);

    const handleMyRoomClick = React.useCallback(() => {
        const goToRoom = () => navigate('/room');
        if (!user) {
            navigate('/login');
            return;
        }
        if (requireLogin && typeof requireLogin === 'function') {
            requireLogin(goToRoom);
        } else {
            goToRoom();
        }
    }, [user, navigate, requireLogin]);

    const handleBuyTokenClick = React.useCallback(() => {
        const goToBuyToken = () => navigate('/pricing');
        if (!user) {
            navigate('/login');
            return;
        }
        if (requireLogin && typeof requireLogin === 'function') {
            requireLogin(goToBuyToken);
        } else {
            goToBuyToken();
        }
    }, [user, navigate, requireLogin]);

    // === Dropdown Menu ===
    const userMenuItems = useMemo(
        () => [
            {
                key: 'account',
                icon: <UserOutlined />,
                label: 'Tài khoản của tôi',
                onClick: () => navigate('/account'),
            },
            {
                key: 'wallet',
                icon: <WalletOutlined />,
                label: (
                    <div
                        style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            minWidth: 150,
                        }}
                    >
                        <span>Ví của tôi</span>
                        <Badge
                            count={coinCount}
                            showZero
                            overflowCount={999999}
                            style={{
                                backgroundColor: '#52c41a',
                                boxShadow: '0 0 4px rgba(0,0,0,0.2)',
                            }}
                        />
                    </div>
                ),
                onClick: () => navigate('/pricing'),
            },
            { type: 'divider' },
            {
                key: 'logout',
                icon: <LogoutOutlined />,
                label: 'Đăng xuất',
                danger: true,
                onClick: () => logout?.(),
            },
        ],
        [navigate, logout, coinCount]
    );

    const menuItems = useMemo(
        () => [
            {
                key: 'myroom',
                icon: <HomeOutlined />,
                label: 'Phòng của tôi',
                onClick: handleMyRoomClick,
            },
            // {
            //     key: 'documents',
            //     icon: <FileTextOutlined />,
            //     label: <Link to="/documents">Tài liệu</Link>,
            // },
            {
                key: 'pricing',
                icon: <CreditCardOutlined />,
                label: 'Mua gói',
                onClick: handleBuyTokenClick,
            },
            {
                key: 'about',
                icon: <QuestionCircleOutlined />,
                label: <Link to="/about">Về chúng tôi</Link>,
            },
        ],
        [handleMyRoomClick]
    );

    const getSelectedKey = () => {
        const path = location.pathname;
        if (path === '/room') return ['myroom'];
        if (path === '/documents') return ['documents'];
        if (path === '/pricing') return ['pricing'];
        if (path === '/about') return ['about'];
        return [];
    };

    return (
        <AntHeader className="studymate-header">
            <div className="header-container">
                {/* Logo */}
                <Link to="/" className="header-logo">
                    <img src={logoImage} alt="StudyMate Logo" className="logo-image" />
                </Link>

                {/* Menu */}
                <Menu
                    mode="horizontal"
                    className="header-menu"
                    selectedKeys={getSelectedKey()}
                    items={menuItems}
                />

                {/* Right Section */}
                <div className="header-actions">
                    {!user ? (
                        <Space size={12}>
                            <Link to="/login">
                                <Button icon={<LoginOutlined />} size="large" className="btn-login">
                                    Đăng nhập
                                </Button>
                            </Link>
                            <Link to="/register">
                                <Button
                                    type="primary"
                                    icon={<UserAddOutlined />}
                                    size="large"
                                    className="btn-register"
                                >
                                    Đăng ký
                                </Button>
                            </Link>
                        </Space>
                    ) : (
                        <Space size={16}>
                            {/* User Dropdown */}
                            <Dropdown
                                menu={{ items: userMenuItems }}
                                trigger={['click']}
                                placement="bottomRight"
                                getPopupContainer={(triggerNode) => triggerNode.parentElement}
                            >
                                <div
                                    className="user-profile"
                                    onClick={(e) => {
                                        e.preventDefault();
                                        e.stopPropagation();
                                    }}
                                >
                                    {loadingAvatar ? (
                                        <Spin size="small" />
                                    ) : (
                                        <Avatar
                                            src={imgSrc}
                                            size={40}
                                            icon={<UserOutlined />}
                                            onError={() => setImgSrc(defaultAvatar)}
                                            className="user-avatar"
                                        />
                                    )}
                                    <div className="user-info">
                                        <Text className="user-name">{displayName}</Text>
                                        <DownOutlined className="dropdown-icon" />
                                    </div>
                                </div>
                            </Dropdown>
                        </Space>
                    )}
                </div>
            </div>
        </AntHeader>
    );
};

export default Header;
