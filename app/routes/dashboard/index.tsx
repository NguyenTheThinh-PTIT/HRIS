import React from 'react';
import { Card, Col, Row, Statistic, Typography } from 'antd';
import { TeamOutlined, ProjectOutlined, CheckSquareOutlined, ClockCircleOutlined } from '@ant-design/icons';
import { useSelector } from 'react-redux';
import { selectCurrentUser } from '~/store/authSlice';

const { Title } = Typography;

/**
 * DashboardHome - Trang chủ dashboard hiển thị tổng quan của hệ thống
 * Hiển thị thống kê và các KPI chính
 */
export default function DashboardHome() {
  const currentUser = useSelector(selectCurrentUser);
  
  // Dữ liệu thống kê mẫu - sẽ được thay thế bằng dữ liệu từ API trong tương lai
  const stats = {
    projects: 12,
    tasks: 48,
    tasksCompleted: 32,
    members: 8,
    pendingTasks: 16
  };

  return (
    <div className="dashboard-home">
      <div style={{ marginBottom: 24 }}>
        <Title level={3}>Xin chào, {currentUser?.fullName || 'người dùng'}!</Title>
        <p style={{ color: 'rgba(0, 0, 0, 0.45)' }}>
          Đây là tổng quan về công việc hiện tại của bạn
        </p>
      </div>
      
      {/* Thống kê chính */}
      <Row gutter={[16, 16]}>
        <Col xs={24} sm={12} md={6}>
          <Card>
            <Statistic 
              title="Dự án" 
              value={stats.projects}
              prefix={<ProjectOutlined style={{ color: '#1890ff' }}/>}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card>
            <Statistic 
              title="Tổng số công việc" 
              value={stats.tasks}
              prefix={<CheckSquareOutlined style={{ color: '#52c41a' }}/>}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card>
            <Statistic 
              title="Thành viên" 
              value={stats.members}
              prefix={<TeamOutlined style={{ color: '#722ed1' }}/>}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card>
            <Statistic 
              title="Công việc chờ xử lý" 
              value={stats.pendingTasks}
              prefix={<ClockCircleOutlined style={{ color: '#fa8c16' }}/>}
            />
          </Card>
        </Col>
      </Row>
      
      {/* Tiến độ công việc */}
      <div style={{ marginTop: 24 }}>
        <Card title="Tiến độ công việc" style={{ marginBottom: 16 }}>
          <div style={{ padding: '20px 0' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
              <span>Tổng số công việc</span>
              <span>{stats.tasksCompleted}/{stats.tasks}</span>
            </div>
            <div style={{ height: 8, background: '#f5f5f5', borderRadius: 4 }}>
              <div
                style={{
                  height: '100%',
                  background: '#1890ff',
                  borderRadius: 4,
                  width: `${(stats.tasksCompleted / stats.tasks) * 100}%`,
                }}
              />
            </div>
          </div>
        </Card>
      </div>
      
      {/* Dự án gần đây */}
      <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
        <Col span={24}>
          <Card title="Dự án gần đây">
            <p>Chưa có dự án nào được tạo gần đây.</p>
          </Card>
        </Col>
      </Row>
    </div>
  );
}