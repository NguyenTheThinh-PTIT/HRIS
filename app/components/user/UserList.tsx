import React, { useEffect, useState } from 'react';
import { Table, Button, Space, Tag, Modal, message, Avatar, Card, Tooltip, Popconfirm, Empty, Spin } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined, UserOutlined, EyeOutlined } from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';
import userService from '../../services/userService';
import type { User } from '../../services/userService';
import UserForm from './UserForm';

const UserList: React.FC = () => {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(false);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [userDetail, setUserDetail] = useState<any>(null);
  const [userDetailVisible, setUserDetailVisible] = useState(false);
  const [userDetailLoading, setUserDetailLoading] = useState(false);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const data = await userService.getAllUsers();
      setUsers(Array.isArray(data) ? data : (data?.data || []));
    } catch (error) {
      message.error('Failed to fetch users');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleCreate = () => {
    setEditingUser(null);
    setIsModalVisible(true);
  };

  const handleEdit = (user: User) => {
    setEditingUser(user);
    setIsModalVisible(true);
  };

  const handleDelete = async (id: number) => {
    try {
      await userService.deleteUser(id);
      message.success('User deleted successfully');
      fetchUsers();
    } catch (error) {
      message.error('Failed to delete user');
    }
  };

  const handleModalClose = () => {
    setIsModalVisible(false);
    setEditingUser(null);
  };

  const handleFormSubmit = async (values: any, avatar?: File) => {
    try {
      // Nếu đang chỉnh sửa, bổ sung id và đảm bảo birthDate là string
      let payload = values;
      if (values.birthDate && typeof values.birthDate !== 'string' && values.birthDate.format) {
        payload = { ...payload, birthDate: values.birthDate.format('YYYY-MM-DD') };
      }

      if (editingUser) {
        payload = { ...payload, id: editingUser.id };
        await userService.updateUser(payload, avatar);
        message.success('User updated successfully');
      } else {
        await userService.createUser(payload, avatar);
        message.success('User created successfully');
      }
      handleModalClose();
      fetchUsers();
    } catch (error: any) {
      const errMsg = error?.response?.data || error?.message || 'Thao tác thất bại';
      message.error(errMsg);
    }
  };

  const handleViewUser = async (user: User) => {
    setUserDetailVisible(true);
    setUserDetailLoading(true);
    try {
      const res = await fetch(`http://localhost:8080/user/display/info_by_id/${user.id}`, {
        headers: {
          // Nếu cần token:
          // 'Authorization': `Bearer ${token}`
        }
      });
      const data = await res.json();
      setUserDetail(data);
    } catch (error) {
      message.error('Không thể lấy thông tin chi tiết user');
      setUserDetail(null);
    } finally {
      setUserDetailLoading(false);
    }
  };

  const columns: ColumnsType<User> = [
    {
      title: 'Ảnh',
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
      title: 'Họ và tên',
      dataIndex: 'fullName',
      key: 'name',
      render: (text) => <span style={{ fontWeight: 500 }}>{text}</span>,
    },
    {
      title: 'Email',
      dataIndex: 'email',
      key: 'email',
    },
    {
      title: 'Số điện thoại',
      dataIndex: 'numberPhone',
      key: 'phone',
    },
    {
      title: 'Nơi làm việc',
      dataIndex: 'workplace',
      key: 'workplace',
    },
    {
      title: 'Vai trò',
      dataIndex: 'roles',
      key: 'roles',
      render: (roles: string[]) => (
        <Space>          {roles.map((role) => (
            <Tag color={role === 'Admin' ? 'red' : role === 'Manager' ? 'blue' : 'green'} key={role} style={{ borderRadius: 8, fontWeight: 500 }}>
              {role === 'Admin' ? 'Quản trị viên' : role === 'Manager' ? 'Quản lý' : 'Thành viên'}
            </Tag>
          ))}
        </Space>
      ),
    },
    {
      title: 'Tình trạng hôn nhân',
      dataIndex: 'maritalStatus',
      key: 'status',
      render: (status: string) => (
        <Tag color={status === 'Độc thân' ? 'red' : 'green'} style={{ borderRadius: 8, fontWeight: 500 }}>
          {status}
        </Tag>
      ),
    },
    {
      title: 'Thao tác',
      key: 'action',
      render: (_, record) => (
        <Space size="middle">
          <Tooltip title="Xem chi tiết">
            <Button
              shape="circle"
              icon={<EyeOutlined />}
              onClick={() => handleViewUser(record)}
              style={{ background: '#52c41a', border: 'none', color: '#fff' }}
            />
          </Tooltip>
          <Tooltip title="Chỉnh sửa">
            <Button
              shape="circle"
              icon={<EditOutlined />}
              onClick={() => handleEdit(record)}
              style={{ background: '#1677ff', border: 'none', color: '#fff' }}
            />
          </Tooltip>
          <Popconfirm
            title="Bạn có chắc chắn muốn xóa người dùng này?"
            onConfirm={() => handleDelete(record.id)}
            okText="Đồng ý"
            cancelText="Hủy"
          >
            <Tooltip title="Xóa">
              <Button
                shape="circle"
                danger
                icon={<DeleteOutlined />}
                style={{ background: '#ff4d4f', border: 'none', color: '#fff' }}
              />
            </Tooltip>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  const InfoRow = ({ label, value }: { label: string, value: any }) => (
    <div style={{ display: 'flex', marginBottom: 8 }}>
      <span style={{ minWidth: 110, color: '#888', fontWeight: 500 }}>{label}:</span>
      <span style={{ fontWeight: 500, color: '#222', marginLeft: 8 }}>{value}</span>
    </div>
  );

  return (
    <div className="p-6" style={{ background: '#f5f7fa', minHeight: '100vh' }}>
      <Card
        bordered={false}
        style={{ borderRadius: 18, boxShadow: '0 4px 24px #00000010', maxWidth: 1200, margin: '0 auto' }}
        bodyStyle={{ padding: 32 }}
      >
        <div className="flex justify-between items-center mb-8">
          <h1 style={{ fontSize: 28, fontWeight: 700, margin: 0 }}>Quản lý nhân sự</h1>
          <Button
            type="primary"
            icon={<PlusOutlined />}
            shape="round"
            size="large"
            onClick={handleCreate}
            style={{ fontWeight: 600, background: 'linear-gradient(90deg, #1677ff 0%, #69c0ff 100%)', border: 'none' }}
          >
            Thêm nhân sự
          </Button>
        </div>
        <Spin spinning={loading} tip="Đang tải dữ liệu...">
          <Table
            columns={columns}
            dataSource={users}
            rowKey="id"
            pagination={{
              pageSize: 10,
              showSizeChanger: true,
              showTotal: (total) => `Tổng số ${total} nhân sự`,
            }}
            locale={{
              emptyText: <Empty description="Không có nhân sự nào" imageStyle={{ height: 60 }} />,
            }}
            style={{ borderRadius: 12, overflow: 'hidden' }}
            size="middle"
          />
        </Spin>
        <Modal
          title="Thông tin chi tiết người dùng"
          open={userDetailVisible}
          onCancel={() => setUserDetailVisible(false)}
          footer={null}
          width={600}
          style={{ borderRadius: 16 }}
        >
          <Spin spinning={userDetailLoading}>
            {userDetail ? (
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: 12 }}>
                <Avatar
                  src={userDetail.avatarUrl}
                  size={100}
                  style={{ marginBottom: 16, border: '2px solid #e6e6e6' }}
                />
                <h2 style={{ marginBottom: 4, fontWeight: 700 }}>{userDetail.fullName}</h2>
                <span style={{ color: '#888', marginBottom: 16 }}>{userDetail.username}</span>
                <div style={{ width: '100%', display: 'flex', flexWrap: 'wrap', gap: 16, justifyContent: 'center' }}>
                  <div style={{ flex: '1 1 220px', minWidth: 200 }}>
                    <InfoRow label="Email" value={userDetail.email} />
                    <InfoRow label="Mã sinh viên" value={userDetail.studentCode || '-'} />
                    <InfoRow label="Ngày sinh" value={userDetail.birthDate} />
                    <InfoRow label="Giới tính" value={userDetail.sex} />
                    <InfoRow label="Số điện thoại" value={userDetail.numberPhone} />
                    <InfoRow label="Nơi làm việc" value={userDetail.workplace} />
                    <InfoRow label="Tình trạng hôn nhân" value={userDetail.maritalStatus} />
                  </div>
                  <div style={{ flex: '1 1 220px', minWidth: 200 }}>
                    <InfoRow label="Dân tộc" value={userDetail.nation} />
                    <InfoRow label="Tôn giáo" value={userDetail.religion} />
                    <InfoRow label="Quê quán" value={userDetail.originalPlace} />
                    <InfoRow label="Nơi ở hiện tại" value={userDetail.currentResidence} />
                    <InfoRow label="Sở thích" value={userDetail.interest} />
                    <InfoRow label="Màu yêu thích" value={userDetail.favoriteColor} />
                    <InfoRow label="Món ăn yêu thích" value={userDetail.favoriteFood} />
                  </div>
                </div>
                <div style={{ marginTop: 18, width: '100%', textAlign: 'center' }}>
                  <InfoRow label="Trạng thái" value={userDetail.status} />
                  <InfoRow label="Vai trò" value={userDetail.roles && userDetail.roles.length > 0 ? userDetail.roles.join(', ') : '-'} />
                </div>
                <div style={{ marginTop: 18, width: '100%' }}>
                  <div style={{ fontWeight: 600, marginBottom: 8, fontSize: 16, textAlign: 'center' }}>Đội nhóm tham gia</div>
                  {Array.isArray(userDetail.userTeamEntities) && userDetail.userTeamEntities.length > 0 ? (
                    <div style={{ maxHeight: 150, overflowY: 'auto' }}>
                      {userDetail.userTeamEntities.map((team: any, idx: number) => (
                        <div key={idx} style={{ padding: 8, borderBottom: '1px solid #f0f0f0', display: 'flex', flexDirection: 'column', alignItems: 'flex-start' }}>
                          <div><b>Vai trò:</b> <span style={{ color: '#888' }}>{team.roleTeam}</span></div>
                          <div><b>Ngày bắt đầu:</b> <span style={{ color: '#1677ff' }}>{team.startDate}</span></div>
                          <div><b>Công việc:</b> <span>{team.jobDetail}</span></div>
                          <div><b>Trạng thái:</b> <span>{team.status}</span></div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div style={{ color: '#888', textAlign: 'center' }}>Chưa tham gia đội nhóm nào</div>
                  )}
                </div>
              </div>
            ) : (
              <p>Không có dữ liệu.</p>
            )}
          </Spin>
        </Modal>
        <Modal
          title={editingUser ? 'Chỉnh sửa nhân sự' : 'Thêm nhân sự'}
          open={isModalVisible}
          onCancel={handleModalClose}
          footer={null}
          width={800}
          style={{ borderRadius: 16 }}
          bodyStyle={{ padding: 32 }}
          destroyOnClose
        >
          <UserForm
            key={editingUser?.id ?? 'new'}
            initialValues={editingUser}
            onSubmit={handleFormSubmit}
            onCancel={handleModalClose}
          />
        </Modal>
      </Card>
    </div>
  );
};

export default UserList;