import React, { useEffect, useState, useMemo, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    Avatar,
    Space,
    Typography,
    Dropdown,
    Badge,
    Spin,
} from 'antd';
import {
    HomeOutlined,
    FileTextOutlined,
    LogoutOutlined,
    UserOutlined,
    DownOutlined,
    WalletOutlined,
    TeamOutlined,
    BarChartOutlined,
} from '@ant-design/icons';

import defaultAvatar from '../assets/default-avatar.svg';
import { getCoin, getAvatarBlob } from '../services/account';

const { Text } = Typography;

// Component con này chỉ quản lý state của riêng nó
const UserDropdownMenu = ({ user, logout, requireLogin }) => {
    const navigate = useNavigate();
    const displayName =
        user?.username || user?.name || user?.displayName || user?.email || 'User';

    // --- State "cách ly" bên trong component con ---
    const [dropdownOpen, setDropdownOpen] = useState(false);
    const [coinCount, setCoinCount] = useState(user?.tokens || 0);
    const [loadingCoins, setLoadingCoins] = useState(false);
    const [imgSrc, setImgSrc] = useState(defaultAvatar);
    const [loadingAvatar, setLoadingAvatar] = useState(true);
    // ---

    // GET AVATAR (logic y hệt, nhưng giờ đã nằm riêng)
    useEffect(() => {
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

        fetchAvatar();
    }, [user]);

    // GET COIN (logic y hệt, nhưng giờ đã nằm riêng)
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

    // CALLBACKS (logic y hệt, nhưng dùng navigate và setDropdownOpen của component con)
    const safeNavigate = useCallback(
        (path) => {
            setDropdownOpen(false); // <--- Dùng state của con
            setTimeout(() => {
                navigate(path); // <--- Dùng navigate của con
            }, 150);
        },
        [navigate]
    );

    const isAdmin = useMemo(() => {
        if (!user || !user.role) return false;
        if (Array.isArray(user.role)) return user.role.includes('ROLE_ADMIN');
        if (typeof user.role === 'string') return user.role === 'ROLE_ADMIN';
        return false;
    }, [user]);

    // USER MENU ITEMS (logic y hệt)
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

    return (
        <Space size={16}>
            <Dropdown
                menu={dropdownMenuProps}
                trigger={["click"]}
                placement="bottomRight"
                overlayClassName="user-dropdown"
                open={dropdownOpen}
                onOpenChange={(open) => setDropdownOpen(open)} // <-- Logic chuẩn
                getPopupContainer={() => document.body}
            >
                <div
                    className="user-profile"
                    style={{ cursor: "pointer" }}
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
    );
};

export default UserDropdownMenu;