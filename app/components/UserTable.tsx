import React, { useState, useEffect } from 'react';
import { Table, Tag, Button, Space, Input, Tooltip, Dropdown } from 'antd';
import { SearchOutlined, FilterOutlined, EllipsisOutlined, UserAddOutlined } from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';
import '~/styles/userTable.css';

// Interface for user data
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
}

interface UserTableProps {
  users: UserData[];
  loading?: boolean;
  onAddUser?: () => void;
  onEditUser?: (user: UserData) => void;
  onDeleteUser?: (userId: string) => void;
}

/**
 * UserTable component - Hiển thị và quản lý danh sách người dùng
 * @param {UserData[]} users - Mảng dữ liệu người dùng
 * @param {boolean} loading - Trạng thái loading
 * @param {Function} onAddUser - Handler khi thêm người dùng mới
 * @param {Function} onEditUser - Handler khi sửa thông tin người dùng
 * @param {Function} onDeleteUser - Handler khi xóa người dùng
 */
const UserTable: React.FC<UserTableProps> = ({ 
  users, 
  loading = false,
  onAddUser,
  onEditUser,
  onDeleteUser
}) => {
  const [searchText, setSearchText] = useState('');
  const [filteredUsers, setFilteredUsers] = useState<UserData[]>(users);

  // Handle search
  const handleSearch = (value: string) => {
    setSearchText(value);
    if (!value.trim()) {
      setFilteredUsers(users);
      return;
    }

    const filtered = users.filter(user => 
      user.name.toLowerCase().includes(value.toLowerCase()) ||
      user.email.toLowerCase().includes(value.toLowerCase()) ||
      user.id.toLowerCase().includes(value.toLowerCase())
    );
    setFilteredUsers(filtered);
  };

  // Update filtered users when users prop changes
  useEffect(() => {
    if (searchText) {
      handleSearch(searchText);
    } else {
      setFilteredUsers(users);
    }
  }, [users]);

  // Action menu items
  const getActionMenuItems = (record: UserData) => [
    {
      key: 'edit',
      label: 'Chỉnh sửa',
      onClick: () => onEditUser && onEditUser(record)
    },
    {
      key: 'view',
      label: 'Xem chi tiết'
    },
    {
      type: 'divider'
    },
    {
      key: 'delete',
      label: 'Xóa',
      danger: true,
      onClick: () => onDeleteUser && onDeleteUser(record.id)
    }
  ];

  // Định nghĩa cột cho table
  const columns: ColumnsType<UserData> = [
    {
      title: 'Mã nhân sự',
      dataIndex: 'id',
      key: 'id',
      width: 100,
      render: text => <a style={{ color: '#1890ff' }}>{text}</a>,
    },
    {
      title: 'Họ và tên',
      dataIndex: 'name',
      key: 'name',
      sorter: (a, b) => a.name.localeCompare(b.name),
    },
    {
      title: 'Phòng ban',
      dataIndex: 'department',
      key: 'department',
      filters: Array.from(new Set(users.map(u => u.department)))
        .map(dept => ({ text: dept, value: dept })),
      onFilter: (value, record) => record.department === value,
    },
    {
      title: 'Chức vụ',
      dataIndex: 'position',
      key: 'position',
    },
    {
      title: 'Email',
      dataIndex: 'email',
      key: 'email',
    },
    {
      title: 'Trạng thái',
      dataIndex: 'status',
      key: 'status',
      render: status => (
        <Tag color={status === 'Đang làm việc' ? 'success' : 'error'}>
          {status}
        </Tag>
      ),
      filters: [
        { text: 'Đang làm việc', value: 'Đang làm việc' },
        { text: 'Đã nghỉ việc', value: 'Đã nghỉ việc' },
      ],
      onFilter: (value, record) => record.status === value,
    },
    {
      title: 'Hành động',
      key: 'action',
      width: 80,
      render: (_, record) => (
        <Dropdown 
          menu={{ items: getActionMenuItems(record) }} 
          placement="bottomRight"
          trigger={['click']}
        >
          <Button 
            icon={<EllipsisOutlined />} 
            type="text"
            className="user-action-button"
          />
        </Dropdown>
      ),
    },
  ];

  return (
    <div className="user-table-container">
      <div className="user-table-toolbar" style={{ 
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'center',
        marginBottom: 16
      }}>
        <Input 
          placeholder="Tìm kiếm theo tên, email, mã nhân sự..." 
          prefix={<SearchOutlined />} 
          className="user-search-input"
          value={searchText}
          onChange={(e) => handleSearch(e.target.value)}
          allowClear
        />
        
        <Space>
          <Tooltip title="Lọc nâng cao">
            <Button icon={<FilterOutlined />}>Lọc</Button>
          </Tooltip>
          <Button 
            type="primary" 
            icon={<UserAddOutlined />}
            onClick={onAddUser}
          >
            Thêm thành viên
          </Button>
        </Space>
      </div>

      <Table
        className="user-data-table"
        columns={columns}
        dataSource={filteredUsers}
        loading={loading}
        rowKey="id"
        pagination={{
          defaultPageSize: 10,
          showSizeChanger: true,
          pageSizeOptions: ['10', '20', '50'],
          showTotal: (total) => `Tổng số: ${total} thành viên`,
        }}
        bordered={false}
        scroll={{ x: 1200 }}
        size="middle"
        rowClassName="custom-row"
      />
    </div>
  );
};

export default UserTable;