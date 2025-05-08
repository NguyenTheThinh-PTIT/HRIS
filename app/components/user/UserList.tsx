import React, { useEffect, useState } from 'react';
import { Table, Button, Space, Tag, Modal, message, Avatar, Card, Tooltip, Popconfirm, Empty, Spin } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined, UserOutlined } from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';
import userService from '../../services/userService';
import type { User } from '../../services/userService';
import UserForm from './UserForm';

const UserList: React.FC = () => {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(false);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const data = await userService.getAllUsers();
      setUsers(data);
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
      if (editingUser) {
        await userService.updateUser(values, avatar);
        message.success('User updated successfully');
      } else {
        await userService.createUser(values, avatar);
        message.success('User created successfully');
      }
      handleModalClose();
      fetchUsers();
    } catch (error) {
      message.error('Operation failed');
    }
  };

  const columns: ColumnsType<User> = [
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
      title: 'Name',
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
      title: 'Phone',
      dataIndex: 'numberPhone',
      key: 'phone',
    },
    {
      title: 'Workplace',
      dataIndex: 'workplace',
      key: 'workplace',
    },
    {
      title: 'Roles',
      dataIndex: 'roles',
      key: 'roles',
      render: (roles: string[]) => (
        <Space>
          {roles.map((role) => (
            <Tag color={role === 'Admin' ? 'red' : role === 'Manager' ? 'blue' : 'green'} key={role} style={{ borderRadius: 8, fontWeight: 500 }}>
              {role}
            </Tag>
          ))}
        </Space>
      ),
    },
    {
      title: 'Status',
      dataIndex: 'maritalStatus',
      key: 'status',
      render: (status: string) => (
        <Tag color={status === 'Độc thân' ? 'red' : 'green'} style={{ borderRadius: 8, fontWeight: 500 }}>
          {status}
        </Tag>
      ),
    },
    {
      title: 'Action',
      key: 'action',
      render: (_, record) => (
        <Space size="middle">
          <Tooltip title="Edit">
            <Button
              shape="round"
              type="primary"
              icon={<EditOutlined />}
              onClick={() => handleEdit(record)}
              style={{ background: '#001529', border: 'none' }}
            >
              Edit
            </Button>
          </Tooltip>
          <Popconfirm
            title="Are you sure to delete this user?"
            onConfirm={() => handleDelete(record.id)}
            okText="Yes"
            cancelText="No"
          >
            <Tooltip title="Delete">
              <Button
                shape="round"
                danger
                icon={<DeleteOutlined />}
                style={{ background: '#ff4d4f', border: 'none', color: '#fff' }}
              >
                Delete
              </Button>
            </Tooltip>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <div className="p-6" style={{ background: '#f5f7fa', minHeight: '100vh' }}>
      <Card
        bordered={false}
        style={{ borderRadius: 18, boxShadow: '0 4px 24px #00000010', maxWidth: 1200, margin: '0 auto' }}
        bodyStyle={{ padding: 32 }}
      >
        <div className="flex justify-between items-center mb-8">
          <h1 style={{ fontSize: 28, fontWeight: 700, margin: 0 }}>User Management</h1>
          <Button
            type="primary"
            icon={<PlusOutlined />}
            shape="round"
            size="large"
            onClick={handleCreate}
            style={{ fontWeight: 600, background: 'linear-gradient(90deg, #1677ff 0%, #69c0ff 100%)', border: 'none' }}
          >
            + Create User
          </Button>
        </div>
        <Spin spinning={loading} tip="Loading users...">
          <Table
            columns={columns}
            dataSource={users}
            rowKey="id"
            pagination={{
              pageSize: 10,
              showSizeChanger: true,
              showTotal: (total) => `Total ${total} users`,
            }}
            locale={{
              emptyText: <Empty description="No users found" imageStyle={{ height: 60 }} />,
            }}
            style={{ borderRadius: 12, overflow: 'hidden' }}
            size="middle"
          />
        </Spin>
        <Modal
          title={editingUser ? 'Edit User' : 'Create User'}
          open={isModalVisible}
          onCancel={handleModalClose}
          footer={null}
          width={800}
          style={{ borderRadius: 16 }}
          bodyStyle={{ padding: 32 }}
        >
          <UserForm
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