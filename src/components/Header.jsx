// src/components/Header.jsx
import React, { useEffect, useState, useMemo } from 'react';
import { Layout, Menu, Button, Avatar, Space, Typography, Dropdown, Badge } from 'antd';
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
import { getCoin } from '../services/account';

const { Header: AntHeader } = Layout;
const { Text } = Typography;

const Header = () => {
  const { user, logout, requireLogin } = useAuth() || {};
  const navigate = useNavigate();
  const location = useLocation();

  const displayName =
    user?.username || user?.name || user?.displayName || user?.email || 'User';
  const avatarUrl = user?.avatarUrl || user?.avatar || user?.avatar_url;

  const [coinCount, setCoinCount] = useState(user?.tokens || 0);
  const [loadingCoins, setLoadingCoins] = useState(false);
  const [imgSrc, setImgSrc] = useState(avatarUrl || defaultAvatar);

  useEffect(() => setImgSrc(avatarUrl || defaultAvatar), [avatarUrl]);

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

  // === Menu Dropdown của user ===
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
      {
        key: 'documents',
        icon: <FileTextOutlined />,
        label: <Link to="/documents">Tài liệu</Link>,
      },
      {
        key: 'pricing',
        icon: <CreditCardOutlined />,
        label: <Link to="/pricing">Buy Tokens</Link>,
      },
      {
        key: 'about',
        icon: <QuestionCircleOutlined />,
        label: <Link to="/about">About Us</Link>,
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
              {/* Coin hiển thị ở góc phải
              <Link to="/pricing" className="coin-display">
                <WalletOutlined
                  style={{
                    fontSize: 22,
                    color: '#fadb14', // vàng token
                    marginRight: 6,
                  }}
                />
                {loadingCoins ? (
                  <Text className="coin-amount">...</Text>
                ) : (
                  <Text className="coin-amount">{coinCount.toLocaleString()}</Text>
                )}
              </Link> */}

              {/* Dropdown user */}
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
                    e.stopPropagation(); // fix flicker
                  }}
                >
                  <Avatar
                    src={imgSrc}
                    size={40}
                    icon={<UserOutlined />}
                    onError={() => setImgSrc(defaultAvatar)}
                    className="user-avatar"
                  />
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
