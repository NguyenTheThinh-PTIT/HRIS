import React from 'react';
import { Layout, Menu } from 'antd';
import { Link, useLocation } from 'react-router-dom';
import {
  HomeOutlined,
  TeamOutlined,
  ProjectOutlined,
  CalendarOutlined,
  FileTextOutlined,
  SettingOutlined,
  CheckSquareOutlined,
  DashboardOutlined
} from '@ant-design/icons';
import '~/styles/sidebar.css';

const { Sider } = Layout;

interface SidebarProps {
  collapsed: boolean;
}

/**
 * Sidebar component - Hiển thị thanh menu bên trái của ứng dụng
 * @param {boolean} collapsed - Trạng thái đóng/mở của sidebar
 */
const Sidebar: React.FC<SidebarProps> = ({ collapsed }) => {
  const location = useLocation();
  
  // Define menu items
  const items = [
    {
      key: '/dashboard',
      icon: <DashboardOutlined />,
      label: <Link to="/dashboard">Trang chủ</Link>,
    },
    {
      key: '/dashboard/projects',
      icon: <ProjectOutlined />,
      label: <Link to="/dashboard/projects">Thành tích</Link>,
    },
    {
      key: '/dashboard/tasks',
      icon: <CheckSquareOutlined />,
      label: <Link to="/dashboard/tasks">Công việc</Link>,
    },
    {
      key: '/dashboard/teams',
      icon: <TeamOutlined />,
      label: <Link to="/dashboard/teams">Quản lý đội nhóm</Link>,
    }
    ,
    {
      key: '/dashboard/users',
      icon: <TeamOutlined />,
      label: <Link to="/dashboard/users">Quản lý nhân sự</Link>,
    },
    {
      key: '/dashboard/calendar',
      icon: <CalendarOutlined />,
      label: <Link to="/dashboard/calendar">Lịch</Link>,
    },
    {
      key: '/dashboard/documents',
      icon: <FileTextOutlined />,
      label: <Link to="/dashboard/documents">Tài liệu</Link>,
    },
    {
      key: '/dashboard/settings',
      icon: <SettingOutlined />,
      label: <Link to="/dashboard/settings">Thiết lập</Link>,
    },
  ];

  // Find current selected key based on pathname
  const selectedKey = items.find(item => {
    // Handle exact match first
    if (location.pathname === item.key) return true;
    
    // Handle user detail pages - ensure they show users tab as selected
    if (item.key === '/dashboard/users' && location.pathname.startsWith('/dashboard/users/')) {
      return true;
    }
    
    // Handle other nested routes for other sections
    if (item.key !== '/dashboard' && location.pathname.startsWith(item.key)) {
      return true;
    }
    
    return false;
  })?.key || '/dashboard';

  return (
    <Sider
      theme="dark"
      width={230}
      collapsible
      collapsed={collapsed}
      trigger={null}
      style={{
        overflow: 'auto',
        height: '100vh',
        position: 'fixed',
        left: 0,
        top: 64,
        bottom: 0,
        background: '#13203B', // Màu chính phù hợp với header
        zIndex: 100
      }}
    >
      <div className="chuc-nang" style={{
        padding: '16px 24px',
        color: 'rgba(255, 255, 255, 0.65)',
        fontSize: '12px',
        letterSpacing: '1px',
        textTransform: 'uppercase',
        fontWeight: 'bold',
        marginTop: '10px',
        display: collapsed ? 'none' : 'block'
      }}>
        Chức năng
      </div>
      <Menu
        mode="inline"
        selectedKeys={[selectedKey]}
        items={items}
        style={{
          background: 'transparent',
          borderRight: 0,
        }}
        theme="dark"
      />
    </Sider>
  );
};

export default Sidebar;