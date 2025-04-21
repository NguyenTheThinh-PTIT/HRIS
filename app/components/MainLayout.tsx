import React, { useState, useEffect } from 'react';
import { Layout } from 'antd';
import { Outlet } from 'react-router-dom';
import Header from './Header';
import Sidebar from './Sidebar';
import '~/styles/sidebar.css';

const { Content } = Layout;

/**
 * MainLayout - Layout chính của ứng dụng
 * Bao gồm Header, Sidebar và Content area để hiển thị các route con
 */
const MainLayout: React.FC = () => {
  const [collapsed, setCollapsed] = useState(false);
  
  // Điều chỉnh layout khi kích thước màn hình thay đổi
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth < 768) {
        setCollapsed(true);
      }
    };
    
    // Thiết lập ban đầu
    handleResize();
    
    // Listener cho sự kiện resize
    window.addEventListener('resize', handleResize);
    
    // Cleanup
    return () => {
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  const toggleSidebar = () => {
    setCollapsed(!collapsed);
  };

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Header onToggleSidebar={toggleSidebar} />
      <Layout>
        <Sidebar collapsed={collapsed} />
        <Layout style={{ 
          marginLeft: collapsed ? 80 : 230, 
          transition: 'margin-left 0.3s ease'
        }}>
          <Content style={{ 
            margin: '74px 24px 24px', 
            padding: 24, 
            minHeight: 'calc(100vh - 98px)', 
            background: '#f5f7fa',
            borderRadius: '8px',
            boxShadow: '0 1px 4px rgba(0,0,0,0.05)'
          }}>
            <Outlet />
          </Content>
        </Layout>
      </Layout>
    </Layout>
  );
};

export default MainLayout;