import React, { useEffect, useState } from 'react';
import { Table, Button, Space, Tag, Modal, message, Select, DatePicker, Input, Popconfirm } from 'antd';
import { UserAddOutlined, UserDeleteOutlined, CrownOutlined, UserSwitchOutlined } from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';
import teamService from '../../services/teamService';
import type { TeamMember } from '../../services/teamService';
import userService from '../../services/userService';
import type { User } from '../../services/userService';
import dayjs from 'dayjs';

interface TeamMembersProps {
  teamId: number;
}

const TeamMembers: React.FC<TeamMembersProps> = ({ teamId }) => {
  const [members, setMembers] = useState<TeamMember[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(false);
  const [isAddModalVisible, setIsAddModalVisible] = useState(false);
  const [selectedUser, setSelectedUser] = useState<number | null>(null);
  const [jobDetail, setJobDetail] = useState('');
  const [startDate, setStartDate] = useState<dayjs.Dayjs | null>(null);
  const [role, setRole] = useState('Member');

  const fetchMembers = async () => {
    try {
      setLoading(true);
      const data = await teamService.getTeamById(teamId);
      setMembers(data.userTeamEntities || []);
    } catch (error) {
      message.error('Failed to fetch team members');
    } finally {
      setLoading(false);
    }
  };

  const fetchUsers = async () => {
    try {
      const data = await userService.getAllUsers();
      setUsers(data);
    } catch (error) {
      message.error('Failed to fetch users');
    }
  };

  useEffect(() => {
    fetchMembers();
    fetchUsers();
  }, [teamId]);

  const handleAddMember = async () => {
    if (!selectedUser || !jobDetail || !startDate) {
      message.error('Please fill in all required fields');
      return;
    }

    try {
      await teamService.addMember({
        userId: selectedUser,
        teamId,
        jobDetail,
        startDate: startDate.format('YYYY-MM-DD'),
        role,
      });
      message.success('Member added successfully');
      setIsAddModalVisible(false);
      fetchMembers();
    } catch (error) {
      message.error('Failed to add member');
    }
  };

  const handleKickMember = async (userId: number) => {
    try {
      await teamService.kickMember(userId, teamId);
      message.success('Member removed successfully');
      fetchMembers();
    } catch (error) {
      message.error('Failed to remove member');
    }
  };

  const handleUpdateRole = async (userId: number, newRole: string) => {
    try {
      await teamService.updateRole({
        userId,
        teamId,
        roleUpdate: newRole,
      });
      message.success('Role updated successfully');
      fetchMembers();
    } catch (error) {
      message.error('Failed to update role');
    }
  };

  const columns: ColumnsType<TeamMember> = [
    {
      title: 'Họ và tên',
      dataIndex: ['user', 'fullName'],
      key: 'name',
      render: (text, record) => (
        <Space>
          {text}
          {record.roleTeam === 'Leader' && (
            <CrownOutlined style={{ color: '#faad14' }} />
          )}
        </Space>
      ),
    },
    {
      title: 'Email',
      dataIndex: ['user', 'email'],
      key: 'email',
    },
    {
      title: 'Vai trò',
      dataIndex: 'roleTeam',
      key: 'roleTeam',
      render: (role: string) => (
        <Select
          value={role}
          style={{ width: 120 }}
          onChange={(value) => handleUpdateRole(members.find(m => m.roleTeam === role)?.user.id!, value)}
          options={[
            { value: 'Leader', label: 'Trưởng nhóm' },
            { value: 'Member', label: 'Thành viên' },
            { value: 'Intern', label: 'Thực tập sinh' },
          ]}
        />
      ),
    },
    {
      title: 'Công việc',
      dataIndex: 'jobDetail',
      key: 'jobDetail',
    },
    {
      title: 'Ngày bắt đầu',
      dataIndex: 'startDate',
      key: 'startDate',
      render: (date: string) => dayjs(date).format('YYYY-MM-DD'),
    },
    {
      title: 'Trạng thái',
      dataIndex: 'status',
      key: 'status',
      render: (status: string) => (
        <Tag color={status === 'Active' ? 'green' : 'red'}>
          {status === 'Active' ? 'Đang hoạt động' : 'Không hoạt động'}
        </Tag>
      ),
    },
    {
      title: 'Thao tác',
      key: 'action',
      render: (_, record) => (
        <Space size="middle">
          <Button
            type="text"
            icon={<UserSwitchOutlined />}
            onClick={() => {/* TODO: Thêm logic đổi vai trò ở đây */}}
            title="Đổi vai trò"
          />
          <Popconfirm
            title="Bạn có chắc muốn xóa thành viên này?"
            onConfirm={() => handleKickMember(record.user.id)}
            okText="Xóa"
            cancelText="Hủy"
          >
            <Button
              type="text"
              danger
              icon={<UserDeleteOutlined />}
              title="Xóa thành viên"
            />
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Thành viên nhóm</h1>
        <Button
          type="primary"
          icon={<UserAddOutlined />}
          onClick={() => setIsAddModalVisible(true)}
        >
          Thêm thành viên
        </Button>
      </div>

      <Table
        columns={columns}
        dataSource={members}
        loading={loading}
        rowKey={(record) => record.id}
        pagination={false}
      />

      <Modal
        title="Thêm thành viên nhóm"
        open={isAddModalVisible}
        onOk={handleAddMember}
        onCancel={() => setIsAddModalVisible(false)}
        okText="Thêm"
        cancelText="Hủy"
      >
        <div className="space-y-4">
          <div>
            <label className="block mb-2">Người dùng</label>
            <Select
              style={{ width: '100%' }}
              placeholder="Chọn người dùng"
              onChange={(value) => setSelectedUser(value)}
              options={users
                .filter(user => !members.some(m => m.user.id === user.id))
                .map(user => ({
                  value: user.id,
                  label: user.fullName,
                }))}
            />
          </div>
          <div>
            <label className="block mb-2">Công việc</label>
            <Input
              placeholder="Nhập công việc"
              value={jobDetail}
              onChange={(e) => setJobDetail(e.target.value)}
            />
          </div>
          <div>
            <label className="block mb-2">Ngày bắt đầu</label>
            <DatePicker
              style={{ width: '100%' }}
              value={startDate}
              onChange={(date) => setStartDate(date)}
            />
          </div>
          <div>
            <label className="block mb-2">Vai trò</label>
            <Select
              style={{ width: '100%' }}
              value={role}
              onChange={(value) => setRole(value)}
              options={[
                { value: 'Member', label: 'Thành viên' },
                { value: 'Intern', label: 'Thực tập sinh' },
              ]}
            />
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default TeamMembers; 