import React, { useState, useEffect } from 'react';
import { Table, Input, Button, Space, Radio, Tag, Pagination } from 'antd';
import { SearchOutlined, PlusOutlined, FilterOutlined, FileExcelOutlined } from '@ant-design/icons';
import { fetchUsers } from '~/services/userService';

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

/**
 * UserList component - Hiển thị danh sách nhân sự theo thiết kế mẫu Figma
 */
const UserList: React.FC = () => {
  const [userType, setUserType] = useState<string>('trưởng nhóm');
  const [searchText, setSearchText] = useState<string>('');
  const [users, setUsers] = useState<UserData[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [pageSize, setPageSize] = useState<number>(10);

  // Tải dữ liệu users từ API backend
  useEffect(() => {
    const loadUsers = async () => {
      try {
        setLoading(true);
        // Gọi API để lấy danh sách người dùng
        const response = await fetchUsers();
        
        // Chuyển đổi dữ liệu API thành định dạng UserData
        const formattedData: UserData[] = response.map((user: any, index: number) => ({
          key: user.id?.toString() || String(index),
          id: String(user.id).padStart(6, '0'),
          name: user.fullName || 'Chưa cập nhật',
          department: user.workplace || 'Phòng ban quản lý',
          position: 'Quản lý', // Thông tin mặc định hoặc lấy từ API
          email: user.email || '',
          phone: user.numberPhone || '',
          joinDate: '12/10/2008', // Thông tin mặc định hoặc lấy từ API
          status: user.status || 'Đang làm việc',
        }));
        
        setUsers(formattedData);
      } catch (error) {
        console.error('Không thể tải dữ liệu người dùng:', error);
        
        // Fallback dữ liệu mẫu nếu API có vấn đề
        const mockUsers: UserData[] = [];
        for (let i = 0; i < 10; i++) {
          mockUsers.push({
            key: i.toString(),
            id: String(i+1).padStart(6, '0'),
            name: 'Nguyễn Thế Thịnh',
            department: 'Phòng ban quản lý',
            position: 'Quản lý',
            email: 'ThinhNT@gmail.com',
            phone: '0123456789',
            joinDate: '12/10/2008',
            status: 'Đang làm việc',
          });
        }
        setUsers(mockUsers);
      } finally {
        setLoading(false);
      }
    };
    
    loadUsers();
  }, []);

  // Lọc users dựa trên searchText
  const filteredUsers = users.filter(user => 
    user.name.toLowerCase().includes(searchText.toLowerCase()) ||
    user.email.toLowerCase().includes(searchText.toLowerCase()) ||
    user.id.toLowerCase().includes(searchText.toLowerCase())
  );

  // Tính toán dữ liệu hiển thị trên trang hiện tại
  const paginatedUsers = filteredUsers.slice(
    (currentPage - 1) * pageSize, 
    currentPage * pageSize
  );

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
      title: 'Ngày gia nhập',
      dataIndex: 'joinDate',
      key: 'joinDate',
      width: '10%',
    },
    {
      title: 'Trạng thái làm việc',
      dataIndex: 'status',
      key: 'status',
      width: '12%',
      render: (text: string) => (
        <Tag color={text === 'Đang làm việc' ? 'success' : 'error'}>
          {text}
        </Tag>
      ),
    },
    {
      title: 'Hành động',
      key: 'action',
      width: '10%',
      render: () => (
        <Button size="small" type="default">Cập nhật</Button>
      ),
    },
  ];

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
          <Button type="primary" icon={<PlusOutlined />}>Thêm mới</Button>
        </Space>
      </div>

      <Radio.Group 
        value={userType} 
        onChange={e => setUserType(e.target.value)}
        style={{ marginBottom: '16px' }}
      >
        <Radio.Button value="quản trị viên">Quản trị viên</Radio.Button>
        <Radio.Button value="trưởng nhóm">Trưởng nhóm</Radio.Button>
        <Radio.Button value="thành viên">Thành viên</Radio.Button>
        <Radio.Button value="khác">Khác</Radio.Button>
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
    </div>
  );
};

export default UserList;