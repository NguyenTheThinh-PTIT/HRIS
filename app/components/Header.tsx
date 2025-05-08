import React, { useState, useEffect } from 'react';
import { Layout, Dropdown, Space, Avatar, Badge, Button } from 'antd';
import { 
  BellOutlined, 
  QuestionCircleOutlined, 
  UserOutlined,
  LogoutOutlined,
  AppstoreOutlined,
  GlobalOutlined,
  MenuFoldOutlined,
  MenuUnfoldOutlined,
  LockOutlined
} from '@ant-design/icons';
import { useNavigate, Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import type { MenuProps } from 'antd';
import { logout } from '~/utils/auth';
import { selectCurrentUser } from '~/store/authSlice';
import userService from '~/services/userService';
import ptitLogo from '~/assets/Watermark-TYP.png';
import '~/styles/sidebar.css';
import NotificationBell from './notifications/NotificationBell';
import UpdatePassword from './UpdatePassword';

const { Header: AntHeader } = Layout;

interface HeaderProps {
  onToggleSidebar?: () => void;
}

// Interface để lưu trữ thông tin người dùng từ API
interface UserDetailInfo {
  fullName: string;
  avatarUrl: string;
}

/**
 * Header component - Hiển thị thanh header của ứng dụng
 * @param {Function} onToggleSidebar - Hàm xử lý khi nhấn nút toggle sidebar
 */
const Header: React.FC<HeaderProps> = ({ onToggleSidebar }) => {
  const navigate = useNavigate();
  const [notificationCount, setNotificationCount] = useState<number>(5);
  const [collapsed, setCollapsed] = useState(false);
  const [userDetail, setUserDetail] = useState<UserDetailInfo | null>(null);
  const [loading, setLoading] = useState(true);
  const [passwordModalVisible, setPasswordModalVisible] = useState(false);
  
  // Sử dụng Redux selector để lấy thông tin người dùng hiện tại
  const currentUser = useSelector(selectCurrentUser);

  // Gọi API để lấy thông tin chi tiết người dùng
  useEffect(() => {
    const loadUserDetail = async () => {
      try {
        setLoading(true);
        const userInfo = await userService.getCurrentUser();
        
        // Xử lý đường dẫn ảnh đại diện
        let avatarUrl = userInfo.avatarUrl;
        if (avatarUrl && !avatarUrl.startsWith('http')) {
          if (avatarUrl.startsWith('/')) {
            avatarUrl = `http://localhost:8080${avatarUrl}`;
          } else {
            avatarUrl = `http://localhost:8080/${avatarUrl}`;
          }
        }
        
        setUserDetail({
          fullName: userInfo.fullName,
          avatarUrl: avatarUrl
        });
      } catch (error) {
        console.error('Không thể tải thông tin người dùng:', error);
        // Fallback to Redux store data if API fails
      } finally {
        setLoading(false);
      }
    };

    if (currentUser) {
      loadUserDetail();
    }
  }, [currentUser]);

  // Xử lý đăng xuất
  const handleLogout = () => {
    // Sử dụng hàm logout đã được cập nhật để xóa thông tin từ Redux store
    logout();
    navigate('/');
  };

  // Xử lý điều hướng đến trang Chi tiết thông tin nhân sự
  const handleNavigateToProfile = () => {
    navigate('/dashboard/profile');
  };

  const toggleCollapsed = () => {
    setCollapsed(!collapsed);
    if (onToggleSidebar) {
      onToggleSidebar();
    }
  };

  // Get user initials for avatar fallback
  const getUserInitials = () => {
    const name = userDetail?.fullName || currentUser?.fullName || 'U';
    
    const nameParts = name.split(' ');
    if (nameParts.length === 1) return nameParts[0].charAt(0).toUpperCase();
    
    // Get first letter of first name and first letter of last name
    return (nameParts[0].charAt(0) + nameParts[nameParts.length - 1].charAt(0)).toUpperCase();
  };

  // Xử lý mở modal đổi mật khẩu
  const handleShowPasswordModal = () => {
    setPasswordModalVisible(true);
  };

  // Menu dropdown cho user sử dụng cú pháp mới của Ant Design v5
  const items: MenuProps['items'] = [
    {
      key: 'profile',
      label: userDetail ? userDetail.fullName : (currentUser ? currentUser.fullName : 'Người dùng'),
      icon: <UserOutlined />,
      onClick: handleNavigateToProfile
    },
    {
      key: 'change_password',
      label: 'Đổi mật khẩu',
      icon: <LockOutlined />,
      onClick: handleShowPasswordModal
    },
    {
      key: 'office365',
      label: 'Office 365',
      icon: <AppstoreOutlined />
    },
    {
      key: 'portal',
      label: 'Cổng thông tin',
      icon: <GlobalOutlined />
    },
    {
      type: 'divider'
    },
    {
      key: 'logout',
      label: 'Đăng xuất',
      icon: <LogoutOutlined />,
      danger: true,
      onClick: handleLogout
    }
  ];

  // Get display name
  const getDisplayName = () => {
    return userDetail?.fullName || currentUser?.fullName || 'Người dùng';
  };

  return (
    <AntHeader style={{ 
      background: '#13203B', 
      display: 'flex', 
      alignItems: 'center', 
      justifyContent: 'space-between',
      padding: '0 24px',
      height: '64px',
      position: 'fixed',
      zIndex: 1000,
      width: '100%',
      boxShadow: '0 1px 4px rgba(0,0,0,0.15)'
    }}>
      {/* Left side - Logo and Brand */}
      <div style={{ display: 'flex', alignItems: 'center' }}>
        <Button
          type="text"
          icon={collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
          onClick={toggleCollapsed}
          style={{ color: 'white', marginRight: 16, fontSize: 18 }}
        />
        <Link to="/dashboard" style={{ display: 'flex', alignItems: 'center', color: 'white', textDecoration: 'none' }}>
          <img 
            src={ptitLogo} 
            alt="PTIT Logo" 
            style={{ height: '40px', marginRight: '12px' }} 
          />
          <span style={{ 
            fontSize: '20px', 
            fontWeight: 'bold',
            color: 'white',
            transition: 'color 0.3s'
          }}>
            Tôi yêu PTIT
          </span>
        </Link>
      </div>

      {/* Right side - Notifications & User Dropdown */}
      <div style={{ display: 'flex', alignItems: 'center' }}>
        <Space size={16}>
          <NotificationBell />

          <Button 
            type="text" 
            icon={<QuestionCircleOutlined style={{ fontSize: '20px', color: 'white' }} />}
            style={{ background: 'transparent' }}
          />
          
          {/* User dropdown với cú pháp mới */}
          <Dropdown menu={{ items }} placement="bottomRight" trigger={['click']}>
            <Button 
              type="text"
              style={{ 
                display: 'flex', 
                alignItems: 'center', 
                background: 'transparent' 
              }}
            >
              {userDetail?.avatarUrl ? (
                <Avatar 
                  src={userDetail.avatarUrl}
                  style={{ 
                    backgroundColor: '#f5f5f5',
                  }}
                />
              ) : (
                <Avatar 
                  style={{ 
                    backgroundColor: '#f5f5f5', 
                    color: '#13203B',
                  }}
                >
                  {getUserInitials()}
                </Avatar>
              )}
              <span style={{ 
                marginLeft: '8px', 
                color: 'white',
                fontWeight: 500
              }}>
                {getDisplayName()}
              </span>
            </Button>
          </Dropdown>
        </Space>
      </div>

      {/* Modal đổi mật khẩu */}
      <UpdatePassword 
        visible={passwordModalVisible}
        onClose={() => setPasswordModalVisible(false)}
      />
    </AntHeader>
  );
};

export default Header;