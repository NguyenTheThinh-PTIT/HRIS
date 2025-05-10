import React from 'react';
import { Card, Typography, Timeline } from 'antd';
import { CalendarOutlined, TeamOutlined, FileDoneOutlined } from '@ant-design/icons';

const { Title, Paragraph } = Typography;

export default function CalendarPage() {
  return (
    <Card style={{ borderRadius: 16, boxShadow: '0 2px 8px rgba(0,0,0,0.08)' }}>
      <Title level={3} style={{ color: '#13203B', marginBottom: 8 }}>
        <CalendarOutlined style={{ color: '#1890ff', marginRight: 8 }} />Lịch hoạt động
      </Title>
      <Paragraph style={{ color: '#555', marginBottom: 24 }}>
        Theo dõi các sự kiện, hạn chót và hoạt động quan trọng của bạn tại đây.
      </Paragraph>
      <Timeline mode="left" style={{ marginLeft: 12 }}>
        <Timeline.Item color="blue" dot={<TeamOutlined style={{ fontSize: 18, color: '#1890ff' }} />}>
          <b>10/05/2025</b>: Họp nhóm dự án <br />
          <span style={{ color: '#888' }}>09:00 - 11:00, Phòng họp A2</span>
        </Timeline.Item>
        <Timeline.Item color="red" dot={<FileDoneOutlined style={{ fontSize: 18, color: '#ff4d4f' }} />}>
          <b>12/05/2025</b>: Hạn nộp báo cáo tuần <br />
          <span style={{ color: '#888' }}>23:59, Nộp qua hệ thống</span>
        </Timeline.Item>
        <Timeline.Item color="green" dot={<CalendarOutlined style={{ fontSize: 18, color: '#52c41a' }} />}>
          <b>15/05/2025</b>: Đánh giá Sprint <br />
          <span style={{ color: '#888' }}>14:00 - 16:00, Trực tuyến</span>
        </Timeline.Item>
      </Timeline>
    </Card>
  );
} 