import React, { useState, useEffect } from 'react';
import { Table, Input, Button, Space, Radio, Tag, Pagination, Dropdown, message, Modal, Form, Popconfirm } from 'antd';
import { SearchOutlined, PlusOutlined, FilterOutlined, FileExcelOutlined, TeamOutlined, EllipsisOutlined, UserAddOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons';
import { fetchUsers, deleteUser } from '~/services/userService';
import AddUserToTeamFromUserList from '~/components/AddUserToTeamFromUserList';
import { Menu } from 'antd';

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
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [pageSize, setPageSize] = useState<number>(10);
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
      const response = await fetchUsers();
      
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
          status: user.maritalStatus || 'Đang làm việc',
          avatarUrl: user.avatarUrl || '',
          roles: user.roles || []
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

  // Tính toán dữ liệu hiển thị trên trang hiện tại
  const paginatedUsers = filteredUsers.slice(
    (currentPage - 1) * pageSize, 
    currentPage * pageSize
  );

  // Hiển thị menu thêm mới
  const showAddMenu = () => {
    setIsAddMenuVisible(true);
  };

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
      setLoading(true);
      // Gọi API xóa người dùng
      await deleteUser(userId);
      // Xóa người dùng khỏi state sau khi xóa thành công
      setUsers(prevUsers => prevUsers.filter(user => user.key !== userId));
      // Hiển thị thông báo thành công
      message.success('Đã xóa người dùng thành công');
    } catch (error) {
      console.error('Không thể xóa người dùng:', error);
      message.error('Không thể xóa người dùng. Vui lòng thử lại sau.');
    } finally {
      setLoading(false);
    }
  };

  // Định nghĩa cột cho table
  const columns = [
    {
      title: 'Mã nhân sự',
      dataIndex: 'id',
      key: 'id',
      width: '10%',
      render: (text: string) => <a style={{ color: '#1890ff' }}>{text}</a>,
    },
    {
      title: 'Họ và tên',
      dataIndex: 'name',
      key: 'name',
      width: '15%',
    },
    {
      title: 'Phòng ban',
      dataIndex: 'department',
      key: 'department',
      width: '15%',
    },
    {
      title: 'Chức vụ',
      dataIndex: 'position',
      key: 'position',
      width: '10%',
      render: (_: string, record: UserData) => {
        if (record.roles?.includes('Admin')) {
          return 'Quản trị viên';
        } else if (record.roles?.some(role => role.toLowerCase().includes('leader'))) {
          return 'Trưởng nhóm';
        }
        return record.position;
      }
    },
    {
      title: 'Email',
      dataIndex: 'email',
      key: 'email',
      width: '18%',
    },
    {
      title: 'Số điện thoại',
      dataIndex: 'phone',
      key: 'phone',
      width: '10%',
    },
    {
      title: 'Trạng thái',
      dataIndex: 'status',
      key: 'status',
      width: '12%',
      render: (text: string, record: UserData) => {
        return (
          <Tag color={record.isDelete === 1 ? 'red' : 'green'}>
            {record.isDelete === 1 ? 'Không hoạt động' : 'Hoạt động'}
          </Tag>
        );
      },
    },
    {
      title: 'Hành động',
      key: 'action',
      width: '10%',
      render: (_: any, record: UserData) => (
        <Dropdown
          overlay={
            <Menu>
              <Menu.Item 
                key="addToTeam" 
                icon={<TeamOutlined />}
                onClick={() => handleAddUserToTeam(record)}
              >
                Thêm vào đội nhóm
              </Menu.Item>
              <Menu.Item 
                key="update" 
                icon={<EditOutlined />}
                onClick={() => message.info(`Sửa thông tin người dùng ${record.name}`)}
              >
                Cập nhật
              </Menu.Item>
              <Menu.Divider />
              <Menu.Item 
                key="delete" 
                danger 
                icon={<DeleteOutlined />}
                onClick={() => Modal.confirm({
                  title: 'Xác nhận xóa người dùng',
                  content: `Bạn có chắc chắn muốn xóa người dùng ${record.name}?`,
                  onOk: () => handleDeleteUser(record.key),
                  okText: 'Xóa',
                  cancelText: 'Hủy',
                })}
              >
                Xóa
              </Menu.Item>
            </Menu>
          }
          trigger={['click']}
        >
          <Button type="link" icon={<EllipsisOutlined />} />
        </Dropdown>
      ),
    },
  ];

  // Menu thêm mới
  const addMenu = (
    <Menu>
      <Menu.Item key="addUser" icon={<UserAddOutlined />} onClick={handleAddNewUser}>
        Thêm người dùng mới
      </Menu.Item>
      <Menu.Item key="addToTeam" icon={<TeamOutlined />} onClick={handleAddToTeamFromList}>
        Thêm người dùng vào đội nhóm
      </Menu.Item>
    </Menu>
  );

  return (
    <div style={{ backgroundColor: 'white', borderRadius: '8px', padding: '20px' }}>
      <div style={{ marginBottom: '16px' }}>
        <h1 style={{ fontSize: '18px', fontWeight: 'bold', margin: '0' }}>Danh sách nhân sự</h1>
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '16px' }}>
        <Input
          placeholder="Nhập Mã nhân sự/ Email/ Họ và tên tìm kiếm"
          prefix={<SearchOutlined />}
          style={{ width: 320 }}
          value={searchText}
          onChange={e => setSearchText(e.target.value)}
          allowClear
        />

        <Space>
          <Button icon={<FilterOutlined />}>Thêm bộ lọc</Button>
          <Button icon={<FileExcelOutlined />}>Xuất excel</Button>
          <Dropdown overlay={addMenu} trigger={['click']}>
            <Button type="primary" icon={<PlusOutlined />} onClick={showAddMenu}>
              Thêm mới
            </Button>
          </Dropdown>
        </Space>
      </div>

      <Radio.Group 
        value={userType} 
        onChange={e => setUserType(e.target.value)}
        style={{ marginBottom: '16px' }}
      >
        <Radio.Button value="all">Tất cả</Radio.Button>
        <Radio.Button value="admin">Quản trị viên</Radio.Button>
        <Radio.Button value="leader">Trưởng nhóm</Radio.Button>
        <Radio.Button value="member">Thành viên</Radio.Button>
      </Radio.Group>

      <Table 
        columns={columns} 
        dataSource={paginatedUsers}
        loading={loading}
        pagination={false}
        scroll={{ x: 1300 }}
        rowClassName="custom-row"
      />
      
      <div style={{ 
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'center',
        marginTop: '16px' 
      }}>
        <div>
          Số lượng {filteredUsers.length} bản ghi
        </div>
        <Pagination
          current={currentPage}
          onChange={setCurrentPage}
          total={filteredUsers.length}
          pageSize={pageSize}
          onShowSizeChange={(current, size) => setPageSize(size)}
          showSizeChanger
          pageSizeOptions={['10', '20', '50']}
          simple
        />
      </div>

      {/* Modal thêm người dùng vào team */}
      {isAddToTeamModalVisible && (
        <AddUserToTeamFromUserList
          visible={isAddToTeamModalVisible}
          onClose={() => {
            setIsAddToTeamModalVisible(false);
            setSelectedUser(null);
            setIsUserSelectionMode(false);
          }}
          onSuccess={handleAddToTeamSuccess}
          userId={selectedUser?.key || ''}
          userName={selectedUser?.name || ''}
          showUserSelection={isUserSelectionMode}
          users={isUserSelectionMode ? users : []}
          onUserSelected={(user) => {
            setSelectedUser(user);
            setIsUserSelectionMode(false);
          }}
        />
      )}
    </div>
  );
};

export default UserList;