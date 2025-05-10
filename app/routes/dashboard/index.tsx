import React from 'react';
import { Typography, Card, Row, Col, Statistic } from 'antd';
import { UserOutlined, TeamOutlined, CheckSquareOutlined, TrophyOutlined } from '@ant-design/icons';
import '~/styles/dashboard.css';

const { Title } = Typography;

export default function DashboardHome() {
  return (
    <div className="dashboard-container">
      <Title level={3} style={{ marginBottom: 24 }}>Chào mừng đến với Hệ thống Quản lý Công việc</Title>
      
      <Row gutter={[24, 24]}>
        <Col xs={24} sm={12} lg={6}>
          <Card className="welcome-card">
            <Statistic
              title="Tổng số nhân sự"
              value={150}
              prefix={<UserOutlined />}
              valueStyle={{ color: '#13203B' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card className="welcome-card">
            <Statistic
              title="Đội nhóm"
              value={12}
              prefix={<TeamOutlined />}
              valueStyle={{ color: '#13203B' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card className="welcome-card">
            <Statistic
              title="Công việc đang thực hiện"
              value={45}
              prefix={<CheckSquareOutlined />}
              valueStyle={{ color: '#13203B' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card className="welcome-card">
            <Statistic
              title="Thành tích"
              value={28}
              prefix={<TrophyOutlined />}
              valueStyle={{ color: '#13203B' }}
            />
          </Card>
        </Col>
      </Row>

      <Card className="welcome-message" style={{ marginTop: 24 }}>
        <div className="welcome-content">
          <h2>Hệ thống Quản lý Công việc</h2>
          <p>
            Chào mừng bạn đến với hệ thống quản lý công việc của chúng tôi. Đây là nơi bạn có thể:
          </p>
          <ul>
            <li>Quản lý và theo dõi công việc của đội nhóm</li>
            <li>Xem và cập nhật thành tích của bản thân</li>
            <li>Tham gia vào các dự án và nhiệm vụ</li>
            <li>Kết nối với đồng nghiệp và đội nhóm</li>
          </ul>
          <p>
            Hãy bắt đầu bằng cách khám phá các tính năng của hệ thống thông qua menu bên trái.
          </p>
        </div>
      </Card>
    </div>
  );
}