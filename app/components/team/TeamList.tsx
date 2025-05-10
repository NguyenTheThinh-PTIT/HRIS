import React, { useEffect, useState } from 'react';
import { Table, Button, Space, Tag, Modal, message, Card, Tooltip, Empty, Spin, Avatar, Form, Select, Input, DatePicker, Popconfirm } from 'antd';
import { PlusOutlined, EditOutlined, TeamOutlined, UserAddOutlined, CrownOutlined, UserDeleteOutlined, UserSwitchOutlined } from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';
import teamService from '../../services/teamService';
import userService from '../../services/userService';
import type { Team, TeamMember } from '../../services/teamService';
import TeamForm from './TeamForm';
import { useNavigate } from 'react-router-dom';
import dayjs from 'dayjs';

const TeamList: React.FC = () => {
  const [teams, setTeams] = useState<Team[]>([]);
  const [loading, setLoading] = useState(false);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [editingTeam, setEditingTeam] = useState<Team | null>(null);
  const navigate = useNavigate();

  // State cho modal thành viên
  const [membersModalVisible, setMembersModalVisible] = useState(false);
  const [selectedTeamId, setSelectedTeamId] = useState<number | null>(null);
  const [selectedTeamName, setSelectedTeamName] = useState<string>('');
  const [teamMembers, setTeamMembers] = useState<TeamMember[]>([]);
  const [membersLoading, setMembersLoading] = useState(false);
  
  // State cho modal thêm thành viên
  const [addMemberModalVisible, setAddMemberModalVisible] = useState(false);
  const [availableUsers, setAvailableUsers] = useState<any[]>([]);
  const [loadingUsers, setLoadingUsers] = useState(false);
  const [addMemberForm] = Form.useForm();
  
  // State cho modal cập nhật vai trò
  const [roleModalVisible, setRoleModalVisible] = useState(false);
  const [selectedMember, setSelectedMember] = useState<TeamMember | null>(null);
  const [updateRoleForm] = Form.useForm();
  const [updatingRole, setUpdatingRole] = useState(false);

  const fetchTeams = async () => {
    try {
      setLoading(true);
      const data = await teamService.getAllTeams();
      setTeams(data);
    } catch (error) {
      message.error('Failed to fetch teams');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTeams();
  }, []);

  const fetchTeamMembers = async (teamId: number) => {
    if (!teamId) return;
    
    try {
      setMembersLoading(true);
      // Tìm tên team từ danh sách teams
      const team = teams.find(t => t.id === teamId);
      if (team) {
        setSelectedTeamName(team.name);
      }
      
      // Gọi API để lấy danh sách thành viên
      const response = await teamService.getTeamMembers(teamId);
      if (Array.isArray(response)) {
        setTeamMembers(response);
      } else {
        message.error('Định dạng dữ liệu API không hợp lệ');
        setTeamMembers([]);
      }
    } catch (error) {
      console.error("Không thể tải dữ liệu thành viên:", error);
      message.error('Không thể tải dữ liệu thành viên đội nhóm');
      setTeamMembers([]);
    } finally {
      setMembersLoading(false);
    }
  };

  // Lấy danh sách người dùng khả dụng (người chưa tham gia nhóm)
  const fetchAvailableUsers = async () => {
    try {
      setLoadingUsers(true);
      const allUsers = await userService.getAllUsers();
      
      // Lọc ra những người dùng chưa tham gia nhóm hiện tại
      const currentMemberIds = teamMembers.map(member => member.user?.id);
      const availableUsers = Array.isArray(allUsers) 
        ? allUsers.filter(user => !currentMemberIds.includes(user.id))
        : [];
        
      setAvailableUsers(availableUsers);
    } catch (error) {
      console.error('Failed to fetch users:', error);
      message.error('Không thể tải danh sách người dùng');
    } finally {
      setLoadingUsers(false);
    }
  };

  const handleCreate = () => {
    setEditingTeam(null);
    setIsModalVisible(true);
  };

  const handleEdit = (team: Team) => {
    setEditingTeam(team);
    setIsModalVisible(true);
  };

  // Mở modal hiển thị thành viên
  const handleViewMembers = (teamId: number) => {
    setSelectedTeamId(teamId);
    setMembersModalVisible(true);
    fetchTeamMembers(teamId);
  };

  // Mở modal thêm thành viên
  const handleShowAddMemberModal = () => {
    if (!selectedTeamId) return;
    
    addMemberForm.resetFields();
    setAddMemberModalVisible(true);
    fetchAvailableUsers();
  };

  // Xử lý thêm thành viên mới
  const handleAddMember = async (values: any) => {
    if (!selectedTeamId) return;

    try {
      const addMemberData = {
        userId: values.userId,
        teamId: selectedTeamId,
        jobDetail: values.jobDetail || 'Chưa có mô tả',
        startDate: values.startDate ? values.startDate.format('YYYY-MM-DD') : dayjs().format('YYYY-MM-DD'),
        role: values.role || 'Member'
      };

      await teamService.addMember(addMemberData);
      message.success('Thêm thành viên thành công');
      setAddMemberModalVisible(false);
      fetchTeamMembers(selectedTeamId); // Làm mới danh sách thành viên
    } catch (error) {
      console.error('Failed to add member:', error);
      message.error('Không thể thêm thành viên');
    }
  };

  // Xử lý xóa thành viên
  const handleKickMember = async (record: TeamMember) => {
    if (!selectedTeamId || !record.user?.id) return;

    try {
      setMembersLoading(true);
      await teamService.kickMember({
        userId: record.user.id,
        teamId: selectedTeamId
      });
      message.success('Đã xóa thành viên khỏi nhóm');
      fetchTeamMembers(selectedTeamId); // Làm mới danh sách thành viên
    } catch (error) {
      console.error('Failed to kick member:', error);
      message.error('Không thể xóa thành viên');
    } finally {
      setMembersLoading(false);
    }
  };

  // Mở modal cập nhật vai trò
  const handleShowUpdateRoleModal = (record: TeamMember) => {
    setSelectedMember(record);
    updateRoleForm.setFieldsValue({
      roleUpdate: record.roleTeam
    });
    setRoleModalVisible(true);
  };

  // Xử lý cập nhật vai trò thành viên
  const handleUpdateRole = async (values: any) => {
    if (!selectedTeamId || !selectedMember?.user?.id) return;

    try {
      setUpdatingRole(true);
      await teamService.updateRole({
        userId: selectedMember.user.id,
        teamId: selectedTeamId,
        roleUpdate: values.roleUpdate
      });
      message.success('Cập nhật vai trò thành công');
      setRoleModalVisible(false);
      fetchTeamMembers(selectedTeamId); // Làm mới danh sách thành viên
    } catch (error) {
      console.error('Failed to update role:', error);
      message.error('Không thể cập nhật vai trò');
    } finally {
      setUpdatingRole(false);
    }
  };

  const handleModalClose = () => {
    setIsModalVisible(false);
    setEditingTeam(null);
  };

  const handleMembersModalClose = () => {
    setMembersModalVisible(false);
    setTeamMembers([]);
    setSelectedTeamId(null);
  };

  const handleFormSubmit = async (values: any) => {
    try {
      if (editingTeam) {
        await teamService.updateTeam({
          id: editingTeam.id,
          ...values,
          status: editingTeam.status,
        });
        message.success('Team updated successfully');
      } else {
        await teamService.createTeam(values);
        message.success('Team created successfully');
      }
      handleModalClose();
      fetchTeams();
    } catch (error) {
      message.error('Operation failed');
    }
  };

  // Cột cho bảng chính hiển thị danh sách teams
  const columns: ColumnsType<Team> = [
    {
      title: 'Tên',
      dataIndex: 'name',
      key: 'name',
      render: (text) => <span style={{ fontWeight: 500 }}>{text}</span>,
    },
    {
      title: 'Mô tả',
      dataIndex: 'description',
      key: 'description',
      ellipsis: true,
    },
    {
      title: 'Trạng thái',
      dataIndex: 'status',
      key: 'status',
      render: (status: string) => (
        <Tag color={status === 'Active' ? 'green' : 'red'} style={{ borderRadius: 8, fontWeight: 500 }}>
          {status === 'Active' ? 'Đang hoạt động' : 'Không hoạt động'}
        </Tag>
      ),
    },
    {
      title: 'Thao tác',
      key: 'action',
      render: (_, record) => (
        <Space size="middle">
          <Tooltip title="Chỉnh sửa">
            <Button
              shape="circle"
              type="primary"
              icon={<EditOutlined />}
              onClick={() => handleEdit(record)}
              style={{ background: '#1677ff', border: 'none', color: '#fff' }}
            />
          </Tooltip>
          <Tooltip title="Thành viên">
            <Button
              shape="circle"
              type="default"
              icon={<TeamOutlined />}
              onClick={() => handleViewMembers(record.id)}
              style={{ background: '#e6f4ff', border: 'none', color: '#1677ff' }}
            />
          </Tooltip>
        </Space>
      ),
    },
  ];

  // Cột cho bảng thành viên trong modal
  const memberColumns: ColumnsType<TeamMember> = [
    {
      title: 'Tên',
      dataIndex: ['user', 'fullName'],
      key: 'name',
      render: (text, record) => (
        <Space>
          <Avatar 
            src={record.user?.avatarUrl} 
            size="small"
            style={{ marginRight: 8 }}
          >
            {text?.charAt(0)}
          </Avatar>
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
        <Tag color={role === 'Leader' ? 'blue' : role === 'Member' ? 'green' : 'orange'}>
          {role === 'Leader' ? 'Trưởng nhóm' : role === 'Member' ? 'Thành viên' : 'Thực tập sinh'}
        </Tag>
      ),
    },
    {
      title: 'Công việc',
      dataIndex: 'jobDetail',
      key: 'jobDetail',
      ellipsis: true,
    },
    {
      title: 'Ngày bắt đầu',
      dataIndex: 'startDate',
      key: 'startDate',
      render: (date: string) => dayjs(date).format('DD/MM/YYYY'),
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
      title: 'Action',
      key: 'action',
      render: (_, record) => (
        <Space>
          <Tooltip title="Đổi vai trò">
            <Button
              type="text"
              icon={<UserSwitchOutlined />}
              onClick={() => handleShowUpdateRoleModal(record)}
            />
          </Tooltip>
          <Tooltip title="Xóa thành viên">
            <Popconfirm
              title="Bạn có chắc chắn muốn xóa thành viên này khỏi nhóm?"
              onConfirm={() => handleKickMember(record)}
              okText="Xóa"
              cancelText="Hủy"
            >
              <Button
                danger
                type="text"
                icon={<UserDeleteOutlined />}
              />
            </Popconfirm>
          </Tooltip>
        </Space>
      ),
    },
  ];

  return (
    <div className="p-6" style={{ background: '#f5f7fa', minHeight: '100vh' }}>
      <Card
        bordered={false}
        style={{ borderRadius: 18, boxShadow: '0 4px 24px #00000010', maxWidth: 1000, margin: '0 auto' }}
        bodyStyle={{ padding: 32 }}
      >
        <div className="flex justify-between items-center mb-8">
          <h1 style={{ fontSize: 28, fontWeight: 700, margin: 0 }}>Quản lý đội nhóm</h1>
          <Button
            type="primary"
            icon={<PlusOutlined />}
            shape="round"
            size="large"
            onClick={handleCreate}
            style={{ 
              fontWeight: 600, 
              background: 'linear-gradient(90deg, #1677ff 0%, #69c0ff 100%)', 
              border: 'none',
              padding: '0 24px',
              height: '40px'
            }}
          >
            + Thêm đội nhóm
          </Button>
        </div>
        <Spin spinning={loading} tip="Đang tải dữ liệu...">
          <Table
            columns={columns}
            dataSource={teams}
            rowKey="id"
            pagination={{
              pageSize: 10,
              showSizeChanger: true,
              showTotal: (total) => `Tổng cộng ${total} đội nhóm`,
              style: { marginTop: '16px' }
            }}
            locale={{
              emptyText: <Empty description="Chưa có dữ liệu đội nhóm" imageStyle={{ height: 60 }} />,
            }}
            style={{ 
              borderRadius: 12, 
              overflow: 'hidden',
              boxShadow: '0 2px 8px rgba(0,0,0,0.05)'
            }}
            size="middle"
          />
        </Spin>
        
        {/* Modal cho form tạo/sửa team */}
        <Modal
          title={editingTeam ? 'Chỉnh sửa thông tin đội nhóm' : 'Thêm đội nhóm mới'}
          open={isModalVisible}
          onCancel={handleModalClose}
          footer={null}
          width={600}
          style={{ borderRadius: 16 }}
          bodyStyle={{ padding: 32 }}
        >
          <TeamForm
            initialValues={editingTeam}
            onSubmit={handleFormSubmit}
            onCancel={handleModalClose}
          />
        </Modal>
        
        {/* Modal hiển thị danh sách thành viên */}
        <Modal
          title={`Danh sách thành viên: ${selectedTeamName}`}
          open={membersModalVisible}
          onCancel={handleMembersModalClose}
          width={800}
          footer={[
            <Button key="back" onClick={handleMembersModalClose}>
              Đóng
            </Button>,
            <Button 
              key="addMember" 
              type="primary" 
              icon={<UserAddOutlined />}
              onClick={handleShowAddMemberModal}
              style={{ marginLeft: '8px' }}
            >
              Thêm thành viên
            </Button>
          ]}
        >
          <Spin spinning={membersLoading} tip="Đang tải dữ liệu...">
            {teamMembers.length > 0 ? (
              <Table
                columns={memberColumns}
                dataSource={teamMembers}
                rowKey="id"
                pagination={{ pageSize: 5 }}
                style={{ 
                  marginTop: 16,
                  borderRadius: 8,
                  overflow: 'hidden'
                }}
              />
            ) : (
              <Empty 
                description="Chưa có thành viên nào" 
                image={Empty.PRESENTED_IMAGE_SIMPLE} 
                style={{ margin: '32px 0' }}
              />
            )}
          </Spin>
        </Modal>
        
        {/* Modal thêm thành viên */}
        <Modal
          title="Thêm thành viên"
          open={addMemberModalVisible}
          onCancel={() => setAddMemberModalVisible(false)}
          footer={null}
        >
          <Spin spinning={loadingUsers}>
            <Form
              form={addMemberForm}
              layout="vertical"
              onFinish={handleAddMember}
            >
              <Form.Item
                name="userId"
                label="Chọn người dùng"
                rules={[{ required: true, message: 'Vui lòng chọn người dùng' }]}
              >
                <Select 
                  placeholder="Chọn người dùng"
                  optionFilterProp="children"
                  showSearch
                >
                  {availableUsers.map(user => (
                    <Select.Option key={user.id} value={user.id}>
                      {user.fullName} ({user.email})
                    </Select.Option>
                  ))}
                </Select>
              </Form.Item>
              
              <Form.Item
                name="role"
                label="Vai trò"
                initialValue="Member"
              >
                <Select>
                  <Select.Option value="Leader">Trưởng nhóm</Select.Option>
                  <Select.Option value="Member">Thành viên</Select.Option>
                  <Select.Option value="Intern">Thực tập sinh</Select.Option>
                </Select>
              </Form.Item>
              
              <Form.Item
                name="jobDetail"
                label="Mô tả công việc"
              >
                <Input.TextArea placeholder="Mô tả vai trò của thành viên" rows={3} />
              </Form.Item>
              
              <Form.Item
                name="startDate"
                label="Ngày bắt đầu"
                initialValue={dayjs()}
              >
                <DatePicker format="YYYY-MM-DD" style={{ width: '100%' }} />
              </Form.Item>
              
              <Form.Item style={{ marginBottom: 0, textAlign: 'right' }}>
                <Button type="default" style={{ marginRight: 8 }} onClick={() => setAddMemberModalVisible(false)}>
                  Hủy
                </Button>
                <Button type="primary" htmlType="submit">
                  Thêm thành viên
                </Button>
              </Form.Item>
            </Form>
          </Spin>
        </Modal>

        {/* Modal cập nhật vai trò thành viên */}
        <Modal
          title="Cập nhật vai trò thành viên"
          open={roleModalVisible}
          onCancel={() => setRoleModalVisible(false)}
          footer={null}
          confirmLoading={updatingRole}
        >
          {selectedMember && (
            <Form
              form={updateRoleForm}
              layout="vertical"
              onFinish={handleUpdateRole}
            >
              <div style={{ marginBottom: 16 }}>
                <p><strong>Thành viên:</strong> {selectedMember.user?.fullName}</p>
                <p><strong>Email:</strong> {selectedMember.user?.email}</p>
                <p><strong>Vai trò hiện tại:</strong> {selectedMember.roleTeam}</p>
              </div>
              
              <Form.Item
                name="roleUpdate"
                label="Chọn vai trò mới"
                rules={[{ required: true, message: 'Vui lòng chọn vai trò' }]}
              >
                <Select>
                  <Select.Option value="Leader">Trưởng nhóm</Select.Option>
                  <Select.Option value="Member">Thành viên</Select.Option>
                  <Select.Option value="Intern">Thực tập sinh</Select.Option>
                </Select>
              </Form.Item>
              
              <Form.Item style={{ marginBottom: 0, textAlign: 'right' }}>
                <Button type="default" style={{ marginRight: 8 }} onClick={() => setRoleModalVisible(false)}>
                  Hủy
                </Button>
                <Button type="primary" htmlType="submit" loading={updatingRole}>
                  Cập nhật
                </Button>
              </Form.Item>
            </Form>
          )}
        </Modal>
      </Card>
    </div>
  );
};

export default TeamList;