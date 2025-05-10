import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Table,
  Button,
  Modal,
  Form,
  Input,
  Select,
  message,
  Space,
  Popconfirm,
  Upload,
  Avatar,
  Tag,
  Card,
  DatePicker,
  Typography,
  Skeleton,
} from 'antd';
import {
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  UploadOutlined,
  UserOutlined,
  EyeOutlined,
} from '@ant-design/icons';
import userService from '~/services/userService';
import type { User } from '~/services/userService';
import dayjs from 'dayjs';
import { useSelector } from 'react-redux';
import { selectCurrentUser } from '~/store/authSlice';

const { Option } = Select;
const { TextArea } = Input;
const { Title } = Typography;

const UserManagement: React.FC = () => {
  const navigate = useNavigate(); // Hook cho điều hướng
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedUser, setSelectedUser] = useState<any>(null);
  const [form] = Form.useForm();
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [detailModalVisible, setDetailModalVisible] = useState(false);
  const [detailUser, setDetailUser] = useState<User | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);

  const currentUser = useSelector(selectCurrentUser);

  // Responsive modal width
  const modalWidth = window.innerWidth < 900 ? '95vw' : 800;

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const response = await userService.getAllUsers();
      setUsers(response as unknown as any[]);
    } catch (error) {
      message.error('Failed to fetch users');
    } finally {
      setLoading(false);
    }
  };

  // Hàm điều hướng đến trang chi tiết nhân sự
  const navigateToUserDetail = (userId: number) => {
    navigate(`/dashboard/users/${userId}`);
  };

  // Giữ lại handleShowDetail để hỗ trợ tương thích ngược
  const handleShowDetail = async (userId: number) => {
    try {
      setDetailLoading(true);
      setDetailModalVisible(true);
      const user = await userService.getUserById(userId);
      setDetailUser(user as unknown as User);
    } catch (error) {
      message.error('Failed to fetch user detail');
    } finally {
      setDetailLoading(false);
    }
  };

  const handleCreateUser = async (values: any) => {
    try {
      await userService.createUser(values, avatarFile || undefined);
      message.success('User created successfully');
      setModalVisible(false);
      form.resetFields();
      setAvatarFile(null);
      fetchUsers();
    } catch (error) {
      message.error('Failed to create user');
    }
  };

  const handleUpdateUser = async (values: any) => {
    // Chỉ log currentUser (người đăng nhập)
    console.log('Current logged-in user:', currentUser);
    if (!currentUser?.roles?.includes('Admin')) {
      message.error('Bạn không có quyền Admin để chỉnh sửa người dùng!');
      return;
    }
    if (!selectedUser?.id) return;
    // Chuyển birthDate về string nếu là object (dayjs)
    if (values.birthDate && typeof values.birthDate !== 'string' && values.birthDate.format) {
      values.birthDate = values.birthDate.format('YYYY-MM-DD');
    }
    try {
      await userService.updateUser({
        ...values,
        id: selectedUser.id,
      }, avatarFile || undefined);
      message.success('User updated successfully');
      setModalVisible(false);
      form.resetFields();
      setAvatarFile(null);
      fetchUsers();
    } catch (error) {
      console.error('Error updating user:', error);
      message.error('Failed to update user');
    }
  };
  const handleDeleteUser = async (userId: number) => {
    try {
      setLoading(true);
      // Call API to delete user using the correct endpoint
      const response = await userService.deleteUser(userId);
      
      // Update the user in the local state based on the isDelete status
      setUsers(prevUsers => prevUsers.map(user => 
        user.id === userId 
          ? { ...user, isDelete: 1 } // Mark as deleted
          : user
      ));
      
      // Show success message
      message.success('Cập nhật trạng thái người dùng thành công');
    } catch (error) {
      console.error('Error deleting user:', error);
      message.error('Không thể cập nhật trạng thái người dùng. Vui lòng thử lại sau.');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateRole = async (userId: number, role: string) => {
    try {
      await userService.updateRole({ userId, roles: [role] });
      message.success('Role updated successfully');
      fetchUsers();
    } catch (error) {
      message.error('Failed to update role');
    }
  };

  const handleFileChange = (info: any) => {
    if (info.file.status === 'done' || info.file.status === 'uploading') {
      setAvatarFile(info.file.originFileObj);
    }
  };

  const columns = [
    {
      title: 'Avatar',
      dataIndex: 'avatarUrl',
      key: 'avatarUrl',
      render: (avatarUrl: string) => (
        <Avatar src={avatarUrl} icon={<UserOutlined />} size={40} />
      ),
    },
    {
      title: 'Full Name',
      dataIndex: 'fullName',
      key: 'fullName',
      render: (text: string, record: any) => (
        <a 
          onClick={() => navigateToUserDetail(record.id)}
          style={record.isDelete === 1 ? { textDecoration: 'line-through', color: '#999' } : {}}
        >
          <b>{text}</b> {record.isDelete === 1 && <Tag color="red">Đã xóa</Tag>}
        </a>
      ),
    },
    {
      title: 'Email',
      dataIndex: 'email',
      key: 'email',
      render: (text: string) => <span style={{ color: '#555' }}>{text}</span>,
    },
    {
      title: 'Workplace',
      dataIndex: 'workplace',
      key: 'workplace',
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      render: (_: string, record: any) => (
        <Tag color={record.isDelete === 1 ? 'red' : 'green'} style={{ fontWeight: 500 }}>
          {record.isDelete === 1 ? 'Không hoạt động' : 'Hoạt động'}
        </Tag>
      ),
    },
    {
      title: 'Role',
      dataIndex: 'roles',
      key: 'roles',
      render: (roles: string[]) => (
        <Space>
          {roles?.map((role) => <Tag color={role === 'Admin' ? 'volcano' : role === 'Manager' ? 'geekblue' : 'blue'} key={role}>{role}</Tag>)}
        </Space>
      ),
    },
    {
      title: 'Action',
      key: 'action',
      render: (_: any, record: any) => (
        <Space size="middle">
          <Button
            icon={<EyeOutlined />}
            onClick={() => navigateToUserDetail(record.id)}
            shape="circle"
            title="Chi tiết"
          />
          <Button
            type="primary"
            icon={<EditOutlined />}
            onClick={async () => {
              setModalVisible(true);
              setSelectedUser(null);
              form.resetFields();
              try {
                const user = await userService.getUserById(record.id);
                setSelectedUser(user);
                form.setFieldsValue({
                  ...user,
                  birthDate: user.birthDate ? dayjs(user.birthDate) : null,
                });
              } catch (e) {
                message.error('Không thể lấy thông tin người dùng!');
                setModalVisible(false);
              }
            }}
            shape="circle"
            title="Chỉnh sửa"
          />          <Popconfirm
            title="Bạn có chắc chắn muốn vô hiệu hóa nhân sự này?"
            onConfirm={() => handleDeleteUser(record.id)}
            okText="Đồng ý"
            cancelText="Hủy"
          >
            <Button 
              type="primary" 
              danger 
              icon={<DeleteOutlined />} 
              style={{ backgroundColor: '#ff4d4f', border: 'none' }} 
              title="Vô hiệu hóa" 
            >
              Xóa
            </Button>
          </Popconfirm>
          <Select
            defaultValue={record.roles?.[0] || 'User'}
            style={{ width: 110 }}
            onChange={(value) => handleUpdateRole(record.id, value)}
            size="small"
          >
            <Option value="User">User</Option>
            <Option value="Manager">Manager</Option>
            <Option value="Admin">Admin</Option>
          </Select>
        </Space>
      ),
    },
  ];

  return (
    <div className="p-6" style={{ maxWidth: 1200, margin: '0 auto' }}>
      <div className="flex justify-between items-center mb-6">
        <Title level={2} style={{ margin: 0 }}>Quản lý nhân sự</Title>
        <Button
          type="primary"
          icon={<PlusOutlined />}
          onClick={() => {
            setSelectedUser(null);
            form.resetFields();
            setModalVisible(true);
          }}
        >
          Thêm nhân sự
        </Button>
      </div>

      <Table
        columns={columns}
        dataSource={users}
        loading={loading}
        rowKey="id"
        bordered
        size="middle"
        pagination={{ pageSize: 8 }}
        style={{ background: '#fff', borderRadius: 8 }}
      />

      <Modal
        title={<span><UserOutlined /> Thông tin chi tiết nhân sự</span>}
        open={detailModalVisible}
        onCancel={() => setDetailModalVisible(false)}
        footer={null}
        width={modalWidth}
        styles={{ body: { padding: 0 } }}
      >
        {detailLoading ? (
          <Skeleton avatar paragraph={{ rows: 8 }} active />
        ) : detailUser ? (
          <Card bordered={false} style={{ borderRadius: 12, boxShadow: '0 2px 8px #f0f1f2' }}>
            <div style={{ display: 'flex', alignItems: 'center', marginBottom: 24 }}>
              <Avatar src={detailUser.avatarUrl} size={80} style={{ border: '2px solid #1890ff', marginRight: 32 }} />
              <div>
                <Title level={4} style={{ margin: 0 }}>{detailUser.fullName}</Title>
                <div style={{ color: '#888' }}>{detailUser.email}</div>
                <div style={{ color: '#888' }}>{detailUser.workplace}</div>
                <div style={{ color: '#888' }}>{detailUser.status}</div>
              </div>
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 24 }}>
              <div style={{ minWidth: 220 }}><b>Mã SV:</b> {detailUser.studentCode}</div>
              <div style={{ minWidth: 220 }}><b>Ngày sinh:</b> {detailUser.birthDate}</div>
              <div style={{ minWidth: 220 }}><b>Điện thoại:</b> {detailUser.numberPhone}</div>
              <div style={{ minWidth: 220 }}><b>Hôn nhân:</b> {detailUser.maritalStatus}</div>
              <div style={{ minWidth: 220 }}><b>Dân tộc:</b> {detailUser.nation}</div>
              <div style={{ minWidth: 220 }}><b>Tôn giáo:</b> {detailUser.religion}</div>
              <div style={{ minWidth: 220 }}><b>Quê quán:</b> {detailUser.originalPlace}</div>
              <div style={{ minWidth: 220 }}><b>Địa chỉ:</b> {detailUser.currentResidence}</div>
              <div style={{ minWidth: 220 }}><b>Sở thích:</b> {detailUser.interest}</div>
              <div style={{ minWidth: 220 }}><b>Màu yêu thích:</b> {detailUser.favoriteColor}</div>
              <div style={{ minWidth: 220 }}><b>Món ăn yêu thích:</b> {detailUser.favoriteFood}</div>
            </div>
          </Card>
        ) : null}
      </Modal>

      <Modal
        title={selectedUser ? 'Cập nhật nhân sự' : 'Thêm nhân sự'}
        open={modalVisible}
        onCancel={() => setModalVisible(false)}
        footer={null}
        width={modalWidth}
        styles={{ body: { padding: 24 } }}
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={selectedUser ? handleUpdateUser : handleCreateUser}
        >
          <div className="grid grid-cols-2 gap-4">
            <Form.Item
              name="fullName"
              label="Họ và tên"
              rules={[{ required: true, message: 'Vui lòng nhập họ tên!' }]}
            >
              <Input />
            </Form.Item>
            <Form.Item
              name="email"
              label="Email"
              rules={[
                { required: true, message: 'Vui lòng nhập email!' },
                { type: 'email', message: 'Email không hợp lệ!' },
              ]}
            >
              <Input />
            </Form.Item>
            <Form.Item
              name="studentCode"
              label="Mã sinh viên"
              rules={[{ required: true, message: 'Vui lòng nhập mã sinh viên!' }]}
            >
              <Input />
            </Form.Item>
            <Form.Item
              name="birthDate"
              label="Ngày sinh"
              rules={[{ required: true, message: 'Vui lòng chọn ngày sinh!' }]}
            >
              <DatePicker style={{ width: '100%' }} />
            </Form.Item>
            <Form.Item
              name="sex"
              label="Giới tính"
              rules={[{ required: true, message: 'Vui lòng chọn giới tính!' }]}
            >
              <Select>
                <Option value="MALE">Nam</Option>
                <Option value="FEMALE">Nữ</Option>
                <Option value="OTHER">Khác</Option>
              </Select>
            </Form.Item>
            <Form.Item
              name="numberPhone"
              label="Số điện thoại"
              rules={[{ required: true, message: 'Vui lòng nhập số điện thoại!' }]}
            >
              <Input />
            </Form.Item>
            <Form.Item
              name="workplace"
              label="Phòng ban"
              rules={[{ required: true, message: 'Vui lòng nhập phòng ban!' }]}
            >
              <Input />
            </Form.Item>
            <Form.Item
              name="maritalStatus"
              label="Hôn nhân"
              rules={[{ required: true, message: 'Vui lòng chọn tình trạng!' }]}
            >
              <Select>
                <Option value="SINGLE">Độc thân</Option>
                <Option value="MARRIED">Đã kết hôn</Option>
                <Option value="DIVORCED">Ly hôn</Option>
              </Select>
            </Form.Item>
            <Form.Item
              name="nation"
              label="Dân tộc"
              rules={[{ required: true, message: 'Vui lòng nhập dân tộc!' }]}
            >
              <Input />
            </Form.Item>
            <Form.Item
              name="religion"
              label="Tôn giáo"
              rules={[{ required: true, message: 'Vui lòng nhập tôn giáo!' }]}
            >
              <Input />
            </Form.Item>
            <Form.Item
              name="originalPlace"
              label="Quê quán"
              rules={[{ required: true, message: 'Vui lòng nhập quê quán!' }]}
            >
              <Input />
            </Form.Item>
            <Form.Item
              name="currentResidence"
              label="Địa chỉ"
              rules={[{ required: true, message: 'Vui lòng nhập địa chỉ!' }]}
            >
              <Input />
            </Form.Item>
          </div>
          <Form.Item
            name="interest"
            label="Sở thích"
            rules={[{ required: true, message: 'Vui lòng nhập sở thích!' }]}
          >
            <TextArea rows={2} />
          </Form.Item>
          <Form.Item
            name="favoriteColor"
            label="Màu sắc yêu thích"
            rules={[{ required: true, message: 'Vui lòng nhập màu sắc!' }]}
          >
            <Input />
          </Form.Item>
          <Form.Item
            name="favoriteFood"
            label="Món ăn yêu thích"
            rules={[{ required: true, message: 'Vui lòng nhập món ăn!' }]}
          >
            <Input />
          </Form.Item>
          <Form.List name="listUserTeamDTO">
            {(fields, { add, remove }) => (
              <>
                <label><b>Đội nhóm</b></label>
                {fields.map(({ key, name, ...restField }) => (
                  <div key={key} style={{ display: 'flex', gap: 8, marginBottom: 8 }}>
                    <Form.Item
                      {...restField}
                      name={[name, 'teamId']}
                      rules={[{ required: true, message: 'Chọn team!' }]}
                    >
                      <Input placeholder="ID Team" />
                    </Form.Item>
                    <Form.Item
                      {...restField}
                      name={[name, 'jobDetail']}
                      rules={[{ required: true, message: 'Nhập công việc!' }]}
                    >
                      <Input placeholder="Công việc" />
                    </Form.Item>
                    <Form.Item
                      {...restField}
                      name={[name, 'roleTeam']}
                      rules={[{ required: true, message: 'Nhập vai trò!' }]}
                    >
                      <Input placeholder="Vai trò" />
                    </Form.Item>
                    <Form.Item
                      {...restField}
                      name={[name, 'status']}
                      rules={[{ required: true, message: 'Nhập trạng thái!' }]}
                    >
                      <Input placeholder="Trạng thái" />
                    </Form.Item>
                    <Form.Item
                      {...restField}
                      name={[name, 'startDate']}
                      rules={[{ required: true, message: 'Chọn ngày bắt đầu!' }]}
                    >
                      <DatePicker placeholder="Ngày bắt đầu" />
                    </Form.Item>
                    <Button danger onClick={() => remove(name)}>Xóa</Button>
                  </div>
                ))}
                <Form.Item>
                  <Button type="dashed" onClick={() => add()} block>
                    Thêm đội nhóm
                  </Button>
                </Form.Item>
              </>
            )}
          </Form.List>
          <Form.Item label="Avatar">
            <Upload
              name="file"
              listType="picture"
              maxCount={1}
              onChange={handleFileChange}
            >
              <Button icon={<UploadOutlined />}>Upload Avatar</Button>
            </Upload>
            <div style={{ color: '#888', fontSize: 12 }}>Kích thước tối đa: 5MB. Định dạng: JPG, PNG</div>
          </Form.Item>
          <Form.Item>
            <Button type="primary" htmlType="submit" style={{ float: 'right' }}>
              {selectedUser ? 'Cập nhật' : 'Thêm mới'}
            </Button>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default UserManagement;