import React, { useState, useEffect } from 'react';
import { 
  Card, Avatar, Typography, Tag, Descriptions, Button, 
  Tabs, Table, Row, Col, Skeleton, message, Space, Modal, Dropdown, Menu
} from 'antd';
import { 
  UserOutlined, TeamOutlined, FileDoneOutlined,
  ArrowLeftOutlined, MailOutlined, PhoneOutlined, 
  HomeOutlined, EnvironmentOutlined, EditOutlined,
  UserAddOutlined, MoreOutlined
} from '@ant-design/icons';
import * as userService from '~/services/userService';
import AddUserToTeamFromUserList from './AddUserToTeamFromUserList';
import dayjs from 'dayjs';

const { Title, Text } = Typography;
const { TabPane } = Tabs;

interface UserDetailViewProps {
  userId: number | string;
  onBack?: () => void;
}

const UserDetailView: React.FC<UserDetailViewProps> = ({ userId, onBack }) => {
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [activeTab, setActiveTab] = useState<string>('general');
  const [addToTeamVisible, setAddToTeamVisible] = useState<boolean>(false);

  useEffect(() => {
    if (userId) {
      fetchUserDetail();
    }
    
    // Đảm bảo event listener không bị can thiệp
    return () => {
      // Cleanup nếu cần
    };
  }, [userId]);

  const fetchUserDetail = async () => {
    try {
      setLoading(true);
      const response = await userService.fetchUserById(Number(userId));
      console.log('Chi tiết nhân sự:', response);
      setUser(response);
    } catch (error) {
      console.error('Lỗi khi tải thông tin chi tiết nhân sự:', error);
      message.error('Không thể tải thông tin chi tiết nhân sự');
    } finally {
      setLoading(false);
    }
  };

  // Columns cho bảng hiển thị thông tin nhóm của người dùng
  const teamColumns = [
    {
      title: 'Tên đội nhóm',
      dataIndex: ['team', 'name'],
      key: 'teamName',
      render: (text: string) => <span style={{ fontWeight: 'bold' }}>{text}</span>,
    },
    {
      title: 'Ngày bắt đầu',
      dataIndex: 'startDate',
      key: 'startDate',
      render: (text: string) => text ? dayjs(text).format('DD/MM/YYYY') : 'Chưa cập nhật'
    },
    {
      title: 'Chi tiết công việc',
      dataIndex: 'jobDetail',
      key: 'jobDetail',
      ellipsis: true,
    },
    {
      title: 'Vai trò trong nhóm',
      dataIndex: 'roleTeam',
      key: 'roleTeam',
      render: (role: string) => (
        <Tag color={role === 'Leader' ? 'blue' : role === 'Member' ? 'green' : 'orange'}>
          {role}
        </Tag>
      ),
    },
    {
      title: 'Trạng thái',
      dataIndex: 'status',
      key: 'status',
      render: (status: string) => (
        <Tag color={status === 'Active' ? 'green' : status === 'Inactive' ? 'red' : 'blue'}>
          {status}
        </Tag>
      ),
    },
  ];

  const taskColumns = [
    {
      title: 'Mã công việc',
      dataIndex: 'id',
      key: 'id',
      render: (id: number) => <span>#{String(id).padStart(4, '0')}</span>,
    },
    {
      title: 'Tên công việc',
      dataIndex: 'name',
      key: 'name',
      ellipsis: true,
    },
    {
      title: 'Thời hạn',
      dataIndex: 'deadline',
      key: 'deadline',
      render: (date: string) => date ? dayjs(date).format('DD/MM/YYYY') : 'Không có',
    },
    {
      title: 'Trạng thái',
      dataIndex: 'status',
      key: 'status',
      render: (status: string) => {
        let color = 'blue';
        if (status === 'Hoàn thành') color = 'green';
        if (status === 'Quá hạn') color = 'red';
        if (status === 'Đang thực hiện') color = 'blue';
        if (status === 'Chờ xử lý') color = 'orange';
        
        return <Tag color={color}>{status}</Tag>;
      },
    },
    {
      title: 'Độ ưu tiên',
      dataIndex: 'priority',
      key: 'priority',
      render: (priority: string) => {
        let color = 'blue';
        if (priority === 'Cao') color = 'red';
        if (priority === 'Trung bình') color = 'orange';
        if (priority === 'Thấp') color = 'green';
        
        return <Tag color={color}>{priority}</Tag>;
      },
    },
  ];

  const handleAddToTeam = () => {
    setAddToTeamVisible(true);
  };

  const handleAddToTeamSuccess = () => {
    setAddToTeamVisible(false);
    fetchUserDetail(); // Refresh data after adding to team
  };

  const handleEditUser = () => {
    message.info('Tính năng chỉnh sửa đang được phát triển');
  };

  // Action menu items
  const actionMenuItems = [
    {
      key: 'edit',
      label: 'Chỉnh sửa thông tin',
      icon: <EditOutlined />,
      onClick: handleEditUser,
    },
    {
      key: 'addToTeam',
      label: 'Thêm vào đội nhóm',
      icon: <TeamOutlined />,
      onClick: handleAddToTeam,
      disabled: user?.isDelete === 1,
    },
  ];

  if (loading) {
    return (
      <Card style={{ maxWidth: 1000, margin: '0 auto', padding: 24 }}>
        <Skeleton active avatar paragraph={{ rows: 10 }} />
      </Card>
    );
  }

  if (!user) {
    return (
      <Card style={{ maxWidth: 1000, margin: '0 auto', padding: 24 }}>
        <div style={{ textAlign: 'center' }}>
          <Title level={4}>Không tìm thấy thông tin chi tiết nhân sự này</Title>
          {onBack && (
            <Button type="primary" onClick={onBack} icon={<ArrowLeftOutlined />}>
              Quay lại danh sách
            </Button>
          )}
        </div>
      </Card>
    );
  }

  const userDeleted = user.isDelete === 1;

  return (
    <div style={{ maxWidth: 1000, margin: '0 auto' }} className="user-detail-view">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        {onBack && (
          <Button icon={<ArrowLeftOutlined />} onClick={onBack}>
            Quay lại danh sách
          </Button>
        )}
        
        <Dropdown 
          menu={{ 
            items: actionMenuItems,
            onClick: ({ key }) => {
              const item = actionMenuItems.find(item => item.key === key);
              if (item && !item.disabled) {
                item.onClick();
              }
            }
          }} 
          placement="bottomRight"
          trigger={['click']}
        >
          <Button icon={<MoreOutlined />}>
            Thao tác
          </Button>
        </Dropdown>
      </div>

      <Card 
        bordered={false} 
        style={{ 
          borderRadius: 12, 
          boxShadow: '0 2px 8px #f0f1f2', 
          marginBottom: 24
        }}
        title={<Title level={4}>Chi tiết thông tin nhân sự: {user.fullName}</Title>}
      >
        <div style={{ display: 'flex', marginBottom: 24 }}>
          <div style={{ marginRight: 32 }}>
            <Avatar 
              src={user.avatarUrl} 
              size={200} 
              icon={<UserOutlined />} 
              style={{ 
                border: userDeleted ? '2px solid #ff4d4f' : '2px solid #1890ff',
                boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
              }} 
            />
          </div>
          
          <div style={{ flex: 1 }}>
            <div style={{ marginBottom: 16, display: 'flex', justifyContent: 'space-between' }}>
              <div>
                <Title level={3} style={{ margin: 0, display: 'inline-flex', alignItems: 'center' }}>
                  {user.fullName}
                  {userDeleted && (
                    <Tag color="error" style={{ marginLeft: 8 }}>Không hoạt động</Tag>
                  )}
                </Title>
                <div>
                  <Text type="secondary" style={{ fontSize: 16 }}>
                    {user.workplace || 'Chưa cập nhật phòng ban'}
                  </Text>
                </div>
              </div>
              
              <Space direction="vertical" align="end">
                <Space>
                  {user.roles?.map((role: string) => (
                    <Tag color={role === 'Admin' ? 'red' : role === 'Manager' ? 'blue' : 'green'} key={role}>
                      {role}
                    </Tag>
                  ))}
                </Space>
                <Text>Mã nhân sự: {user.studentCode || 'Chưa cập nhật'}</Text>
              </Space>
            </div>
            
            <Row gutter={[16, 16]}>
              <Col span={12}>
                <div style={{ display: 'flex', alignItems: 'center', marginBottom: 12 }}>
                  <MailOutlined style={{ marginRight: 8, color: '#1890ff' }} />
                  <span>Email: <strong>{user.email || 'Chưa cập nhật'}</strong></span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', marginBottom: 12 }}>
                  <PhoneOutlined style={{ marginRight: 8, color: '#1890ff' }} />
                  <span>Số điện thoại: <strong>{user.numberPhone || 'Chưa cập nhật'}</strong></span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center' }}>
                  <HomeOutlined style={{ marginRight: 8, color: '#1890ff' }} />
                  <span>Nguyên quán: <strong>{user.originalPlace || 'Chưa cập nhật'}</strong></span>
                </div>
              </Col>
              <Col span={12}>
                <div style={{ display: 'flex', alignItems: 'center', marginBottom: 12 }}>
                  <UserOutlined style={{ marginRight: 8, color: '#1890ff' }} />
                  <span>Giới tính: <strong>{user.sex || 'Chưa cập nhật'}</strong></span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', marginBottom: 12 }}>
                  <UserOutlined style={{ marginRight: 8, color: '#1890ff' }} />
                  <span>Ngày sinh: <strong>{user.birthDate ? dayjs(user.birthDate).format('DD/MM/YYYY') : 'Chưa cập nhật'}</strong></span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center' }}>
                  <EnvironmentOutlined style={{ marginRight: 8, color: '#1890ff' }} />
                  <span>Nơi ở hiện tại: <strong>{user.currentResidence || 'Chưa cập nhật'}</strong></span>
                </div>
              </Col>
            </Row>
          </div>
        </div>

        <Tabs activeKey={activeTab} onChange={setActiveTab}>
          <TabPane 
            tab={<span><UserOutlined /> Thông tin chung</span>} 
            key="general"
          >
            <Descriptions 
              title="Thông tin cá nhân" 
              bordered 
              column={{ xxl: 4, xl: 3, lg: 3, md: 2, sm: 2, xs: 1 }}
            >
              <Descriptions.Item label="Dân tộc">{user.nation || 'Chưa cập nhật'}</Descriptions.Item>
              <Descriptions.Item label="Tôn giáo">{user.religion || 'Chưa cập nhật'}</Descriptions.Item>
              <Descriptions.Item label="Tình trạng hôn nhân">{user.maritalStatus || 'Chưa cập nhật'}</Descriptions.Item>
              <Descriptions.Item label="Sở thích">{user.interest || 'Chưa cập nhật'}</Descriptions.Item>
              <Descriptions.Item label="Màu yêu thích">{user.favoriteColor || 'Chưa cập nhật'}</Descriptions.Item>
              <Descriptions.Item label="Món ăn yêu thích">{user.favoriteFood || 'Chưa cập nhật'}</Descriptions.Item>
            </Descriptions>
          </TabPane>
          
          <TabPane 
            tab={<span><TeamOutlined /> Đội nhóm</span>} 
            key="teams"
          >
            {user.userTeamEntities && user.userTeamEntities.length > 0 ? (
              <Table 
                columns={teamColumns}
                dataSource={user.userTeamEntities}
                rowKey="id"
                pagination={false}
              />
            ) : (
              <div style={{ textAlign: 'center', padding: '32px 0' }}>
                <Title level={5} style={{ color: '#999' }}>Người dùng này chưa tham gia đội nhóm nào</Title>
                {!userDeleted && (
                  <Button 
                    type="primary" 
                    icon={<TeamOutlined />}
                    onClick={handleAddToTeam}
                    style={{ marginTop: 16 }}
                  >
                    Thêm vào đội nhóm
                  </Button>
                )}
              </div>
            )}
          </TabPane>

          <TabPane 
            tab={<span><FileDoneOutlined /> Công việc</span>}
            key="tasks"
          >
            {user.tasks && user.tasks.length > 0 ? (
              <Table
                columns={taskColumns}
                dataSource={user.tasks}
                rowKey="id"
                pagination={{ pageSize: 5 }}
              />
            ) : (
              <div style={{ textAlign: 'center', padding: '32px 0' }}>
                <Title level={5} style={{ color: '#999' }}>Người dùng này chưa được giao công việc nào</Title>
              </div>
            )}
          </TabPane>
        </Tabs>
      </Card>

      {addToTeamVisible && (
        <AddUserToTeamFromUserList
          visible={addToTeamVisible}
          onClose={() => setAddToTeamVisible(false)}
          onSuccess={handleAddToTeamSuccess}
          userId={String(user.id)}
          userName={user.fullName}
        />
      )}
    </div>
  );
};

export default UserDetailView;