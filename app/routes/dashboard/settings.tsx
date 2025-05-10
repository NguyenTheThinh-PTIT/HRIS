import React, { useState } from 'react';
import { Card, Typography, Switch, Row, Col, Divider, Select } from 'antd';
import { SettingOutlined, BellOutlined, BulbOutlined, GlobalOutlined } from '@ant-design/icons';

const { Title, Paragraph } = Typography;

export default function SettingsPage() {
  const [notification, setNotification] = useState(true);
  const [darkMode, setDarkMode] = useState(false);
  const [language, setLanguage] = useState('vi');

  return (
    <Card style={{ borderRadius: 16, boxShadow: '0 2px 8px rgba(0,0,0,0.08)' }}>
      <Title level={3} style={{ color: '#13203B', marginBottom: 8 }}>
        <SettingOutlined style={{ color: '#faad14', marginRight: 8 }} />Thiết lập hệ thống
      </Title>
      <Paragraph style={{ color: '#555', marginBottom: 24 }}>
        Tuỳ chỉnh các thiết lập cá nhân để nâng cao trải nghiệm sử dụng hệ thống.
      </Paragraph>
      <Row gutter={[24, 24]}>
        <Col xs={24} md={12}>
          <div style={{ display: 'flex', alignItems: 'center', marginBottom: 16 }}>
            <BellOutlined style={{ fontSize: 20, color: '#1890ff', marginRight: 12 }} />
            <span style={{ flex: 1 }}>Nhận thông báo</span>
            <Switch checked={notification} onChange={setNotification} />
          </div>
          <div style={{ display: 'flex', alignItems: 'center', marginBottom: 16 }}>
            <BulbOutlined style={{ fontSize: 20, color: '#52c41a', marginRight: 12 }} />
            <span style={{ flex: 1 }}>Chế độ tối (Dark mode)</span>
            <Switch checked={darkMode} onChange={setDarkMode} />
          </div>
        </Col>
        <Col xs={24} md={12}>
          <div style={{ display: 'flex', alignItems: 'center', marginBottom: 16 }}>
            <GlobalOutlined style={{ fontSize: 20, color: '#faad14', marginRight: 12 }} />
            <span style={{ flex: 1 }}>Ngôn ngữ giao diện</span>
            <Select
              value={language}
              onChange={setLanguage}
              style={{ width: 120 }}
              options={[
                { value: 'vi', label: 'Tiếng Việt' },
                { value: 'en', label: 'Tiếng Anh' },
              ]}
            />
          </div>
        </Col>
      </Row>
      <Divider />
      <Paragraph type="secondary" style={{ marginTop: 16 }}>
        Các thay đổi sẽ được áp dụng ngay lập tức cho tài khoản của bạn.
      </Paragraph>
    </Card>
  );
} 