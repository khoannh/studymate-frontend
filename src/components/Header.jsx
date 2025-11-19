import React, { useEffect, useState, useMemo, useCallback } from 'react';
import {
    Layout,
    Menu,
    Button,
    Avatar,
    Space,
    Typography,
    Dropdown,
    Badge,
    Spin,
    AutoComplete,
    Input,
} from 'antd';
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
    SearchOutlined,
    TeamOutlined,
    BarChartOutlined,
} from '@ant-design/icons';

import logoImage from '../assets/logo.png';
import defaultAvatar from '../assets/default-avatar.svg';
import '../styles/header.css';

import { useAuth } from '../context/AuthContext';
import { getCoin, getAvatarBlob, searchAccountsByUsername } from '../services/account';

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

    // SEARCH
    const [searchValue, setSearchValue] = useState('');
    const [searchOptions, setSearchOptions] = useState([]);
    const [searchLoading, setSearchLoading] = useState(false);

    // DROPDOWN STATE
    const [dropdownOpen, setDropdownOpen] = useState(false);
    // Đã xóa dropdownRef và triggerRef không cần thiết

    // GET AVATAR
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
            console.error(err);
            setImgSrc(defaultAvatar);
        } finally {
            setLoadingAvatar(false);
        }
    };

    useEffect(() => {
        fetchAvatar();
    }, [user]);

    // ĐÃ XÓA useEffect xử lý handleClickOutside (vì antd Dropdown tự xử lý)

    // GET COIN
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
            } catch { }
            finally {
                if (mounted) setLoadingCoins(false);
            }
        };

        fetchCoins();
        return () => {
            mounted = false;
        };
    }, [user]);

    // CALLBACKS - Navigate và đóng dropdown
    const safeNavigate = useCallback(
        (path) => {
            setDropdownOpen(false);
            // Delay nhỏ để dropdown đóng mượt trước khi navigate
            setTimeout(() => {
                navigate(path);
            }, 150);
        },
        [navigate]
    );

    const handleMyRoomClick = useCallback(() => {
        const go = () => safeNavigate('/room');
        if (!user) return safeNavigate('/login');
        if (requireLogin) requireLogin(go);
        else go();
    }, [user, requireLogin, safeNavigate]);

    const handleBuyTokenClick = useCallback(() => {
        const go = () => safeNavigate('/pricing');
        if (!user) return safeNavigate('/login');
        if (requireLogin) requireLogin(go);
        else go();
    }, [user, requireLogin, safeNavigate]);

    const isAdmin = useMemo(() => {
        if (!user || !user.role) return false;
        if (Array.isArray(user.role)) return user.role.includes('ROLE_ADMIN');
        if (typeof user.role === 'string') return user.role === 'ROLE_ADMIN';
        return false;
    }, [user]);

    // USER MENU ITEMS
    const userMenuItems = useMemo(() => {
        const handleMenuClick = (path) => {
            return () => {
                setDropdownOpen(false);
                safeNavigate(path);
            };
        };

        const arr = [
            {
                key: 'account',
                icon: <UserOutlined />,
                label: 'Tài khoản của tôi',
                onClick: handleMenuClick('/account'),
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
                onClick: handleMenuClick('/pricing'),
            },
        ];

        if (isAdmin) {
            arr.push(
                { type: 'divider' },
                {
                    key: 'admin-users',
                    icon: <TeamOutlined />,
                    label: 'Quản lý người dùng',
                    onClick: handleMenuClick('/admin/users'),
                },
                {
                    key: 'admin-rooms',
                    icon: <HomeOutlined />,
                    label: 'Quản lý phòng',
                    onClick: handleMenuClick('/admin/rooms'),
                },
                {
                    key: 'admin-stats',
                    icon: <BarChartOutlined />,
                    label: 'Thống kê',
                    onClick: handleMenuClick('/admin/dashboard'),
                },
                {
                    key: 'admin-reports',
                    icon: <FileTextOutlined />,
                    label: 'Quản lý report báo cáo',
                    onClick: handleMenuClick('/admin/reports'),
                }
            );
        }

        arr.push({ type: 'divider' });
        arr.push({
            key: 'logout',
            icon: <LogoutOutlined />,
            danger: true,
            label: 'Đăng xuất',
            onClick: () => {
                setDropdownOpen(false);
                logout?.();
            },
        });

        return arr;
    }, [safeNavigate, logout, isAdmin, coinCount]);

    const dropdownMenuProps = useMemo(
        () => ({
            items: userMenuItems,
        }),
        [userMenuItems]
    );

    // SEARCH
    const handleSearchUser = async (value) => {
        setSearchValue(value);

        if (!value.trim()) return setSearchOptions([]);

        try {
            setSearchLoading(true);
            const accounts = await searchAccountsByUsername(value, 0, 50);

            const options = accounts.map((acc) => ({
                value: acc.username,
                label: (
                    <div className="user-search-option">
                        <Avatar size={24} src={defaultAvatar} />
                        <span className="user-search-name">
                            {acc.username}
                            {acc.email ? ` (${acc.email})` : ''}
                        </span>
                    </div>
                ),
            }));

            setSearchOptions(options);
        } catch {
            setSearchOptions([]);
        } finally {
            setSearchLoading(false);
        }
    };

    const handleSelectUser = (username) => {
        safeNavigate(`/users/${encodeURIComponent(username)}`);
        setSearchValue('');
        setSearchOptions([]);
    };

    // MENU ON HEADER
    const menuItems = useMemo(
        () => [
            // {
            //     key: 'home',
            //     icon: <HomeOutlined />,
            //     label: <Link to="/">Trang chủ</Link>,
            // },
            {
                key: 'myroom',
                icon: <HomeOutlined />,
                label: 'Phòng của tôi',
                onClick: handleMyRoomClick,
            },
            {
                key: 'report',
                icon: <FileTextOutlined />,
                label: 'Báo cáo',
                onClick: () => {
                    if (!user) {
                        navigate('/login');
                    } else {
                        navigate('/create-report');
                    }
                },
            },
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
        [handleMyRoomClick, handleBuyTokenClick, user, navigate] // Thêm user và navigate vào dependencies
    );

    const getSelectedKey = () => {
        const path = location.pathname;
        if (path === '/') return ['home'];
        if (path === '/room') return ['myroom'];
        if (path === '/create-report') return ['report'];
        if (path === '/pricing') return ['pricing'];
        if (path === '/about') return ['about'];
        return [];
    };

    return (
        <AntHeader className="studymate-header">
            <div className="header-container">
                <Link to="/" className="header-logo">
                    <img src={logoImage} alt="StudyMate Logo" className="logo-image" />
                </Link>

                <Menu
                    mode="horizontal"
                    className="header-menu"
                    selectedKeys={getSelectedKey()}
                    items={menuItems}
                />

                {/* SEARCH */}
                <div className="header-user-search">
                    <AutoComplete
                        value={searchValue}
                        options={searchOptions}
                        onSearch={handleSearchUser}
                        onSelect={handleSelectUser}
                        notFoundContent={
                            searchLoading ? <Spin size="small" /> : 'Không tìm thấy người dùng'
                        }
                        popupMatchSelectWidth={320}
                    >
                        <Input
                            allowClear
                            size="large"
                            placeholder="Tìm kiếm người dùng..."
                            prefix={<SearchOutlined />}
                        />
                    </AutoComplete>
                </div>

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
                            <Dropdown
                                menu={dropdownMenuProps}
                                trigger={["click"]}
                                placement="bottomRight"
                                overlayClassName="user-dropdown"
                                open={dropdownOpen}
                                onOpenChange={(open) => setDropdownOpen(open)} // <--- CHỈ DÙNG THẰNG NÀY
                            >
                                <div
                                    className="user-profile"
                                    style={{ cursor: "pointer" }}
                                // ĐÃ XÓA onClick GÂY XUNG ĐỘT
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