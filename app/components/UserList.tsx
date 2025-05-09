import React, { useState, useEffect } from 'react';
import { Table, Input, Button, Space, Radio, Tag, Card, message, Modal, Form, Popconfirm, Avatar, Typography, Spin, Empty, Dropdown } from 'antd';
import { SearchOutlined, PlusOutlined, FilterOutlined, FileExcelOutlined, TeamOutlined, EllipsisOutlined, UserAddOutlined, EditOutlined, DeleteOutlined, UserOutlined } from '@ant-design/icons';
import AddUserToTeamFromUserList from '~/components/AddUserToTeamFromUserList';
import { Menu } from 'antd';
import userService from '~/services/userService';

const { Title } = Typography;

interface UserData {
  key: string;
  id: string;
  name: string;
  department: string;
  position: string;
  email: string;
  phone: string;
  joinDate: string;
  status: string;
  avatarUrl?: string;
  roles?: string[];
  isDelete?: number;
}

// API Response Interface
interface ApiUserData {
  id: number;
  fullName: string;
  email: string;
  studentCode: string;
  birthDate: string;
  sex: string;
  numberPhone: string;
  workplace: string;
  maritalStatus: string;
  nation: string;
  religion: string;
  originalPlace: string;
  currentResidence: string;
  interest: string;
  favoriteColor: string;
  favoriteFood: string;
  avatarUrl: string;
  status: string;
  isDelete: number;
  roles: string[];
  userTeamEntities: any[];
}

/**
 * UserList component - Hiển thị danh sách nhân sự theo thiết kế mẫu Figma
 */
const UserList: React.FC = () => {
  const [userType, setUserType] = useState<string>('all');
  const [searchText, setSearchText] = useState<string>('');
  const [users, setUsers] = useState<UserData[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [selectedUser, setSelectedUser] = useState<UserData | null>(null);
  const [isAddToTeamModalVisible, setIsAddToTeamModalVisible] = useState<boolean>(false);
  const [isAddMenuVisible, setIsAddMenuVisible] = useState<boolean>(false);
  const [isUserSelectionMode, setIsUserSelectionMode] = useState<boolean>(false);

  // Tải dữ liệu users từ API backend
  useEffect(() => {
    loadUsers();
  }, []);
  
  const loadUsers = async () => {
    try {
      setLoading(true);
      // Gọi API để lấy danh sách người dùng
      const response = await userService.getAllUsers();
      
      // Chuyển đổi dữ liệu API thành định dạng UserData
      if (Array.isArray(response)) {
        const formattedData: UserData[] = response.map((user: ApiUserData) => ({
          key: user.id.toString(),
          id: user.id.toString().padStart(6, '0'),
          name: user.fullName || 'Chưa cập nhật',
          department: user.workplace || 'Chưa phân công',
          position: user.sex === 'Nam' ? 'Nhân viên nam' : 'Nhân viên nữ', // Gán vị trí dựa trên giới tính hoặc thông tin khác
          email: user.email || '',
          phone: user.numberPhone || '',
          joinDate: user.birthDate || '',
          status: user.isDelete === 1 ? 'Không hoạt động' : 'Đang làm việc',
          avatarUrl: user.avatarUrl || '',
          roles: user.roles || [],
          isDelete: user.isDelete
        }));
        
        setUsers(formattedData);
      } else {
        message.error('Không thể tải dữ liệu người dùng. Vui lòng thử lại sau.');
        setUsers([]);
      }
    } catch (error) {
      console.error('Không thể tải dữ liệu người dùng:', error);
      message.error('Không thể tải dữ liệu người dùng. Vui lòng thử lại sau.');
      setUsers([]);
    } finally {
      setLoading(false);
    }
  };

  // Lọc users dựa trên searchText và userType
  const filteredUsers = users.filter(user => {
    const matchesSearch = 
      user.name.toLowerCase().includes(searchText.toLowerCase()) ||
      user.email.toLowerCase().includes(searchText.toLowerCase()) ||
      user.id.toLowerCase().includes(searchText.toLowerCase());
    
    if (userType === 'all') return matchesSearch;
    
    // Lọc theo vai trò
    if (userType === 'admin') {
      return matchesSearch && user.roles?.includes('Admin');
    } else if (userType === 'leader') {
      return matchesSearch && user.roles?.some(role => role.toLowerCase().includes('leader') || role.toLowerCase().includes('trưởng'));
    } else if (userType === 'member') {
      return matchesSearch && user.roles?.includes('User') && !user.roles?.includes('Admin');
    }
    
    return matchesSearch;
  });

  // Xử lý thêm người dùng mới
  const handleAddNewUser = () => {
    // Xử lý thêm người dùng mới, có thể hiển thị modal form đăng ký
    message.info('Chức năng thêm người dùng mới sẽ được triển khai sau');
    setIsAddMenuVisible(false);
  };

  // Xử lý thêm người dùng vào team
  const handleAddUserToTeam = (user: UserData) => {
    setSelectedUser(user);
    setIsAddToTeamModalVisible(true);
    setIsAddMenuVisible(false);
  };

  // Xử lý thêm người dùng vào team từ danh sách
  const handleAddToTeamFromList = () => {
    setIsUserSelectionMode(true);
    setIsAddToTeamModalVisible(true);
    setSelectedUser(null);
  };

  // Xử lý khi thêm người dùng vào team thành công
  const handleAddToTeamSuccess = () => {
    setIsAddToTeamModalVisible(false);
    setSelectedUser(null);
    message.success(`Đã thêm ${selectedUser?.name || 'người dùng'} vào đội nhóm thành công!`);
  };
  // Xử lý xóa người dùng
  const handleDeleteUser = async (userId: string) => {
    try {
      await userService.deleteUser(parseInt(userId));
      message.success('Đã cập nhật trạng thái người dùng thành công');
      loadUsers(); // Reload the user list to get updated status
    } catch (error) {
      message.error('Không thể cập nhật trạng thái người dùng. Vui lòng thử lại sau.');
    }
  };

  // Xử lý cập nhật vai trò người dùng
  const handleUpdateRole = async (userId: number, roles: string[]) => {
    try {
      await userService.updateRole({
        userId,
        roles
      });
      message.success('Cập nhật vai trò thành công');
      loadUsers();
    } catch (error) {
      message.error('Không thể cập nhật vai trò. Vui lòng thử lại sau.');
    }
  };

  // Định nghĩa cột cho table
  const columns = [
    {
      title: 'Avatar',
      dataIndex: 'avatarUrl',
      key: 'avatar',
      render: (avatarUrl: string) => (
        <Avatar
          src={avatarUrl}
          icon={<UserOutlined />}
          size={48}
          style={{ border: '2px solid #e6e6e6', background: '#f5f5f5' }}
        />
      ),
    },
    {
      title: 'Mã nhân sự',
      dataIndex: 'id',
      key: 'id',
      render: (text: string) => <span style={{ fontWeight: 500 }}>{text}</span>,
    },
    {      title: 'Họ và tên',
      dataIndex: 'name',
      key: 'name',
      render: (text: string, record: UserData) => (
        <span style={{ 
          fontWeight: 500,
          textDecoration: record.isDelete === 1 ? 'line-through' : 'none',
          color: record.isDelete === 1 ? '#999' : 'inherit'
        }}>
          {text}
        </span>
      ),
    },
    {
      title: 'Email',
      dataIndex: 'email',
      key: 'email',
    },
    {
      title: 'Phòng ban',
      dataIndex: 'department',
      key: 'department',
    },
    {
      title: 'Vai trò',
      dataIndex: 'roles',
      key: 'roles',
      render: (roles: string[]) => (
        <Space>
          {roles?.map((role) => (
            <Tag 
              color={role === 'Admin' ? 'red' : role === 'Manager' ? 'blue' : 'green'} 
              key={role} 
              style={{ borderRadius: 8, fontWeight: 500 }}
            >
              {role}
            </Tag>
          ))}
        </Space>
      ),
    },    {
      title: 'Trạng thái',
      dataIndex: 'status',
      key: 'status',
      render: (status: string, record: UserData) => (
        <Tag 
          color={record.isDelete === 1 ? 'red' : 'green'} 
          style={{ borderRadius: 8, fontWeight: 500 }}
        >
          {status}
        </Tag>
      ),
    },
    {
      title: 'Thao tác',
      key: 'action',
      render: (_: any, record: UserData) => (
        <Space size="middle">
          <Button
            type="primary"
            icon={<EditOutlined />}
            shape="circle"
            title="Chỉnh sửa"
            style={{ background: '#1677ff', border: 'none' }}
          />
          <Button
            type="primary"
            icon={<TeamOutlined />}
            shape="circle"
            title="Thêm vào đội nhóm"
            style={{ background: '#52c41a', border: 'none' }}
            onClick={() => handleAddUserToTeam(record)}
          />          <Popconfirm
            title="Bạn có chắc chắn muốn vô hiệu hóa nhân sự này?"
            description={record.isDelete === 1 ? "Người dùng này đã bị vô hiệu hóa" : "Thao tác này sẽ vô hiệu hóa người dùng"}
            onConfirm={() => handleDeleteUser(record.id)}
            okText="Đồng ý"
            cancelText="Hủy"
            disabled={record.isDelete === 1}
          >
            <Button
              type="primary"
              danger
              icon={<DeleteOutlined />}
              style={{ backgroundColor: '#ff4d4f', border: 'none' }}
              title="Vô hiệu hóa"
              disabled={record.isDelete === 1}
            >
              Xóa
            </Button>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  // Menu thêm mới
  const addMenu = (
    <Menu>
      <Menu.Item key="1" icon={<UserAddOutlined />} onClick={handleAddNewUser}>
        Thêm nhân sự mới
      </Menu.Item>
      <Menu.Item key="2" icon={<TeamOutlined />} onClick={handleAddToTeamFromList}>
        Thêm vào đội nhóm
      </Menu.Item>
    </Menu>
  );

  return (
    <div className="p-6" style={{ background: '#f5f7fa', minHeight: '100vh' }}>
      <Card
        bordered={false}
        style={{ borderRadius: 18, boxShadow: '0 4px 24px #00000010', maxWidth: 1200, margin: '0 auto' }}
        bodyStyle={{ padding: 32 }}
      >
        <div className="flex justify-between items-center mb-8">
          <Title level={2} style={{ margin: 0 }}>Quản lý nhân sự</Title>
          <Space>
            <Button icon={<FilterOutlined />}>Thêm bộ lọc</Button>
            <Button icon={<FileExcelOutlined />}>Xuất excel</Button>
            <Dropdown overlay={addMenu} trigger={['click']}>
              <Button
                type="primary"
                icon={<PlusOutlined />}
                shape="round"
                size="large"
                style={{ fontWeight: 600, background: 'linear-gradient(90deg, #1677ff 0%, #69c0ff 100%)', border: 'none' }}
              >
                Thêm mới
              </Button>
            </Dropdown>
          </Space>
        </div>

        <div className="mb-6">
          <Input
            placeholder="Nhập Mã nhân sự/ Email/ Họ và tên tìm kiếm"
            prefix={<SearchOutlined />}
            style={{ width: 320 }}
            value={searchText}
            onChange={e => setSearchText(e.target.value)}
            allowClear
          />
        </div>

        <Radio.Group 
          value={userType} 
          onChange={e => setUserType(e.target.value)}
          style={{ marginBottom: 16 }}
        >
          <Radio.Button value="all">Tất cả</Radio.Button>
          <Radio.Button value="admin">Quản trị viên</Radio.Button>
          <Radio.Button value="leader">Trưởng nhóm</Radio.Button>
          <Radio.Button value="member">Thành viên</Radio.Button>
        </Radio.Group>

        <Spin spinning={loading} tip="Đang tải dữ liệu...">
          <Table 
            columns={columns} 
            dataSource={filteredUsers}
            rowKey="id"
            pagination={{
              pageSize: 10,
              showSizeChanger: true,
              showTotal: (total) => `Tổng số ${total} nhân sự`,
            }}
            locale={{
              emptyText: <Empty description="Không tìm thấy nhân sự nào" imageStyle={{ height: 60 }} />,
            }}
            style={{ borderRadius: 12, overflow: 'hidden' }}
            size="middle"
          />
        </Spin>

        {isAddToTeamModalVisible && (
          <AddUserToTeamFromUserList
            visible={isAddToTeamModalVisible}
            onClose={() => setIsAddToTeamModalVisible(false)}
            onSuccess={handleAddToTeamSuccess}
            userId={selectedUser?.id || ''}
            userName={selectedUser?.name || ''}
          />
        )}
      </Card>
    </div>
  );
};

export default UserList;