import React, { useState, useEffect } from 'react';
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
  Card,
  Avatar,
  Tag,
  Typography,
  Skeleton,
  DatePicker,
} from 'antd';
import {
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  UserAddOutlined,
  TeamOutlined,
} from '@ant-design/icons';
import * as teamService from '~/services/teamService';
import * as userService from '~/services/userService';
import type { TeamData, TeamMember, UpdateRoleData, KickMemberData } from '~/services/teamService';

const { Option } = Select;
const { Title } = Typography;

const TeamManagement: React.FC = () => {
  const [teams, setTeams] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedTeam, setSelectedTeam] = useState<TeamData | null>(null);
  const [form] = Form.useForm();
  const [addMemberForm] = Form.useForm();
  const [addMemberModalVisible, setAddMemberModalVisible] = useState(false);
  const [users, setUsers] = useState<any[]>([]);
  const [expandedRowKeys, setExpandedRowKeys] = useState<number[]>([]);
  const [membersMap, setMembersMap] = useState<Record<number, any[]>>({});
  const [membersLoading, setMembersLoading] = useState<Record<number, boolean>>({});

  useEffect(() => {
    fetchTeams();
    fetchUsers();
  }, []);

  const fetchTeams = async () => {
    try {
      setLoading(true);
      const response = await teamService.fetchTeams();
      setTeams(response as unknown as any[]);
    } catch (error) {
      message.error('Failed to fetch teams');
    } finally {
      setLoading(false);
    }
  };

  const fetchUsers = async () => {
    try {
      const response = await userService.fetchUsers();
      setUsers(response.data || response);
    } catch (error) {
      message.error('Failed to fetch users');
    }
  };

  const fetchMembers = async (teamId: number) => {
    setMembersLoading((prev) => ({ ...prev, [teamId]: true }));
    try {
      const response = await teamService.fetchTeamById(String(teamId));
      setMembersMap((prev) => ({ ...prev, [teamId]: response as unknown as any[] }));
    } catch (error) {
      message.error('Failed to fetch team members');
    } finally {
      setMembersLoading((prev) => ({ ...prev, [teamId]: false }));
    }
  };

  const handleExpand = (expanded: boolean, record: any) => {
    const teamId = Number(record.id);
    if (expanded) {
      fetchMembers(teamId);
      setExpandedRowKeys((prev) => [...prev, teamId]);
    } else {
      setExpandedRowKeys((prev) => prev.filter((id) => id !== teamId));
    }
  };

  const handleCreateTeam = async (values: TeamData) => {
    try {
      await teamService.createTeam(values);
      message.success('Team created successfully');
      setModalVisible(false);
      form.resetFields();
      fetchTeams();
    } catch (error) {
      message.error('Failed to create team');
    }
  };

  const handleUpdateTeam = async (values: TeamData) => {
    if (!selectedTeam?.id) return;
    try {
      await teamService.updateTeam({ ...values, id: selectedTeam.id });
      message.success('Team updated successfully');
      setModalVisible(false);
      form.resetFields();
      fetchTeams();
    } catch (error) {
      message.error('Failed to update team');
    }
  };

  const handleAddMember = async (values: TeamMember) => {
    if (!selectedTeam?.id) return;
    try {
      await teamService.addMemberToTeam({
        ...values,
        teamId: selectedTeam.id,
        jobDetail: values.jobDetail || "",
        startDate: values.startDate && typeof (values.startDate as any).format === 'function'
          ? (values.startDate as any).format('YYYY-MM-DD')
          : (values.startDate || new Date().toISOString().slice(0,10))
      });
      message.success('Member added successfully');
      setAddMemberModalVisible(false);
      addMemberForm.resetFields();
      fetchTeams();
    } catch (error) {
      message.error('Failed to add member');
    }
  };

  const handleUpdateRole = async (memberId: number, newRole: string) => {
    if (!selectedTeam?.id) return;
    try {
      await teamService.updateMemberRole({
        userId: memberId,
        teamId: selectedTeam.id,
        roleUpdate: newRole,
      });
      message.success('Role updated successfully');
      fetchTeams();
    } catch (error) {
      message.error('Failed to update role');
    }
  };

  const handleKickMember = async (memberId: number) => {
    if (!selectedTeam?.id) return;
    try {
      await teamService.removeMemberFromTeam({
        userId: memberId,
        teamId: selectedTeam.id,
      });
      message.success('Member removed successfully');
      fetchTeams();
    } catch (error) {
      message.error('Failed to remove member');
    }
  };

  const columns = [
    {
      title: 'Tên đội nhóm',
      dataIndex: 'name',
      key: 'name',
      render: (text: string) => <b>{text}</b>,
    },
    {
      title: 'Mô tả',
      dataIndex: 'description',
      key: 'description',
      render: (text: string) => <span style={{ color: '#555' }}>{text}</span>,
    },
    {
      title: 'Trạng thái',
      dataIndex: 'status',
      key: 'status',
      render: (status: string) => (
        <Tag color={status === 'active' ? 'green' : 'red'} style={{ fontWeight: 500 }}>
          {status?.toUpperCase()}
        </Tag>
      ),
    },
    {
      title: 'Thao tác',
      key: 'action',
      render: (_: any, record: TeamData) => (
        <Space size="middle">
          <Button
            type="primary"
            icon={<EditOutlined />}
            onClick={() => {
              setSelectedTeam(record);
              form.setFieldsValue(record);
              setModalVisible(true);
            }}
            shape="circle"
            title="Sửa"
          />
          <Button
            type="primary"
            icon={<UserAddOutlined />}
            onClick={() => {
              setSelectedTeam(record);
              setAddMemberModalVisible(true);
            }}
            shape="circle"
            title="Thêm thành viên"
          />
        </Space>
      ),
    },
  ];

  const memberColumns = [
    {
      title: 'Thành viên',
      dataIndex: 'user',
      key: 'user',
      render: (user: any) => (
        <Space>
          <Avatar src={user.avatarUrl} size={36}>{user.fullName[0]}</Avatar>
          <span>{user.fullName}</span>
        </Space>
      ),
    },
    {
      title: 'Vai trò',
      dataIndex: 'roleTeam',
      key: 'roleTeam',
      render: (role: string, record: any) => (
        <Select
          defaultValue={role}
          style={{ width: 120 }}
          onChange={(value) => handleUpdateRole(record.user.id, value)}
          size="small"
        >
          <Option value="MEMBER">Member</Option>
          <Option value="LEADER">Leader</Option>
          <Option value="ADMIN">Admin</Option>
        </Select>
      ),
    },
    {
      title: 'Công việc',
      dataIndex: 'jobDetail',
      key: 'jobDetail',
    },
    {
      title: 'Ngày vào',
      dataIndex: 'startDate',
      key: 'startDate',
      render: (date: string) => date ? new Date(date).toLocaleDateString() : '',
    },
    {
      title: 'Trạng thái',
      dataIndex: 'status',
      key: 'status',
      render: (status: string) => (
        <Tag color={status === 'Active' ? 'green' : 'red'} style={{ fontWeight: 500 }}>{status}</Tag>
      ),
    },
    {
      title: 'Thao tác',
      key: 'action',
      render: (_: any, record: any) => (
        <Popconfirm
          title="Bạn chắc chắn muốn xóa thành viên này?"
          onConfirm={() => handleKickMember(record.user.id)}
          okText="Đồng ý"
          cancelText="Hủy"
        >
          <Button type="link" danger icon={<DeleteOutlined />}>
            Xóa
          </Button>
        </Popconfirm>
      ),
    },
  ];

  return (
    <div className="p-6" style={{ maxWidth: 1200, margin: '0 auto' }}>
      <div className="flex justify-between items-center mb-6">
        <Title level={2} style={{ margin: 0 }}>Quản lý đội nhóm</Title>
        <Button
          type="primary"
          icon={<PlusOutlined />}
          onClick={() => {
            setSelectedTeam(null);
            form.resetFields();
            setModalVisible(true);
          }}
        >
          Thêm đội nhóm
        </Button>
      </div>

      <Table
        columns={columns}
        dataSource={teams}
        loading={loading}
        bordered
        size="middle"
        rowKey={record => String(record.id)}
        expandable={{
          expandedRowRender: (record) => (
            <Card title={<b>Danh sách thành viên</b>} bordered={false} style={{ borderRadius: 12, margin: 0, boxShadow: '0 2px 8px #f0f1f2' }}>
              {membersLoading[Number(record.id)] ? (
                <Skeleton avatar paragraph={{ rows: 4 }} active />
              ) : (
                <Table
                  columns={memberColumns}
                  dataSource={membersMap[Number(record.id)] || []}
                  pagination={false}
                  rowKey={row => String(row.id)}
                  size="small"
                  bordered
                  style={{ background: '#fff', borderRadius: 8 }}
                />
              )}
            </Card>
          ),
          expandedRowKeys: expandedRowKeys,
          onExpand: handleExpand,
        }}
        pagination={{ pageSize: 6 }}
        style={{ background: '#fff', borderRadius: 8 }}
      />

      <Modal
        title={selectedTeam ? 'Cập nhật đội nhóm' : 'Thêm đội nhóm'}
        open={modalVisible}
        onCancel={() => setModalVisible(false)}
        footer={null}
        width={600}
        styles={{ body: { padding: 24 } }}
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={selectedTeam ? handleUpdateTeam : handleCreateTeam}
        >
          <div className="grid grid-cols-2 gap-4">
            <Form.Item
              name="name"
              label="Tên đội nhóm"
              rules={[{ required: true, message: 'Vui lòng nhập tên đội nhóm!' }]}
            >
              <Input />
            </Form.Item>
            <Form.Item
              name="description"
              label="Mô tả"
              rules={[{ required: true, message: 'Vui lòng nhập mô tả!' }]}
            >
              <Input.TextArea />
            </Form.Item>
            <Form.Item
              name="status"
              label="Trạng thái"
              rules={[{ required: true, message: 'Vui lòng chọn trạng thái!' }]}
            >
              <Select>
                <Option value="active">Đang hoạt động</Option>
                <Option value="inactive">Không hoạt động</Option>
              </Select>
            </Form.Item>
          </div>
          <Form.Item>
            <Button type="primary" htmlType="submit" style={{ float: 'right' }}>
              {selectedTeam ? 'Cập nhật' : 'Thêm mới'}
            </Button>
          </Form.Item>
        </Form>
      </Modal>

      <Modal
        title="Thêm thành viên vào đội nhóm"
        open={addMemberModalVisible}
        onCancel={() => setAddMemberModalVisible(false)}
        footer={null}
        width={500}
        styles={{ body: { padding: 24 } }}
      >
        <Form
          form={addMemberForm}
          layout="vertical"
          onFinish={(values) => handleAddMember({
            ...values,
            jobDetail: values.jobDetail || "",
            startDate: values.startDate && typeof (values.startDate as any).format === 'function'
              ? (values.startDate as any).format('YYYY-MM-DD')
              : (values.startDate || new Date().toISOString().slice(0,10))
          })}
        >
          <Form.Item
            name="userId"
            label="Chọn nhân sự"
            rules={[{ required: true, message: 'Vui lòng chọn nhân sự!' }]}
          >
            <Select showSearch placeholder="Chọn nhân sự">
              {users.map((user) => (
                <Option key={user.id} value={user.id}>
                  <Avatar src={user.avatarUrl} size={24} style={{ marginRight: 8 }} />
                  {user.fullName}
                </Option>
              ))}
            </Select>
          </Form.Item>
          <Form.Item
            name="role"
            label="Vai trò"
            rules={[{ required: true, message: 'Vui lòng chọn vai trò!' }]}
          >
            <Select>
              <Option value="MEMBER">Member</Option>
              <Option value="LEADER">Leader</Option>
              <Option value="ADMIN">Admin</Option>
            </Select>
          </Form.Item>
          <Form.Item
            name="jobDetail"
            label="Công việc"
            rules={[{ required: true, message: 'Vui lòng nhập công việc!' }]}
          >
            <Input placeholder="Nhập công việc..." />
          </Form.Item>
          <Form.Item
            name="startDate"
            label="Ngày vào"
            rules={[{ required: true, message: 'Vui lòng chọn ngày vào!' }]}
          >
            <DatePicker style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item>
            <Button type="primary" htmlType="submit" style={{ float: 'right' }}>
              Thêm thành viên
            </Button>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default TeamManagement; 