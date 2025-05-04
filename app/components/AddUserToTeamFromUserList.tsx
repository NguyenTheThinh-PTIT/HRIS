import React, { useEffect, useState } from 'react';
import { Modal, Form, Select, DatePicker, Input, Button, message, Spin, Table } from 'antd';
import { TeamOutlined, UserOutlined, SearchOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import { apiService } from '~/utils/api';
import { fetchTeams } from '~/services/teamService';

// Interface cho props của component
interface AddUserToTeamFromUserListProps {
  visible: boolean;
  onClose: () => void;
  onSuccess: () => void;
  userId: string;
  userName: string;
  showUserSelection?: boolean;
  users?: any[];
  onUserSelected?: (user: any) => void;
}

// Interface cho team trong dropdown
interface TeamOption {
  value: string;
  label: string;
}

// Interface cho vai trò
interface RoleOption {
  value: string;
  label: string;
}

const roleOptions: RoleOption[] = [
  { value: 'Member', label: 'Thành viên' },
  { value: 'Intern', label: 'Thực tập sinh' },
  { value: 'Leader', label: 'Trưởng nhóm' }
];

/**
 * Modal component để thêm người dùng vào team từ trang quản lý nhân sự
 */
const AddUserToTeamFromUserList: React.FC<AddUserToTeamFromUserListProps> = ({
  visible,
  onClose,
  onSuccess,
  userId,
  userName,
  showUserSelection = false,
  users = [],
  onUserSelected
}) => {
  const [form] = Form.useForm();
  const [teams, setTeams] = useState<TeamOption[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [searchText, setSearchText] = useState<string>('');
  const [filteredUsers, setFilteredUsers] = useState<any[]>(users);

  // Tải danh sách teams khi modal hiển thị
  useEffect(() => {
    if (visible) {
      loadTeams();
      if (showUserSelection) {
        setFilteredUsers(users);
      }
    }
  }, [visible, users, showUserSelection]);

  // Reset form khi đóng modal
  useEffect(() => {
    if (!visible) {
      form.resetFields();
      setSearchText('');
    }
  }, [visible, form]);

  // Lọc users dựa trên searchText
  useEffect(() => {
    if (searchText && users.length > 0) {
      const filtered = users.filter(user => 
        user.name?.toLowerCase().includes(searchText.toLowerCase()) ||
        user.email?.toLowerCase().includes(searchText.toLowerCase()) ||
        user.id?.toLowerCase().includes(searchText.toLowerCase())
      );
      setFilteredUsers(filtered);
    } else {
      setFilteredUsers(users);
    }
  }, [searchText, users]);

  // Tải danh sách teams từ API
  const loadTeams = async () => {
    try {
      setLoading(true);
      const response = await fetchTeams();
      
      if (Array.isArray(response)) {
        // Lọc chỉ những team đang hoạt động
        const activeTeams = response
          .filter(team => team.isActive || team.status === 'active')
          .map(team => ({
            value: team.id.toString(),
            label: team.name
          }));
        
        if (activeTeams.length === 0) {
          message.warning('Không có đội nhóm nào đang hoạt động. Vui lòng tạo đội nhóm trước khi thêm thành viên.');
        }
        
        setTeams(activeTeams);
      } else {
        message.error('Không thể tải danh sách đội nhóm. Vui lòng thử lại sau.');
        setTeams([]);
      }
    } catch (error) {
      console.error('Không thể tải danh sách team:', error);
      message.error('Không thể tải danh sách đội nhóm. Vui lòng thử lại sau.');
      setTeams([]);
    } finally {
      setLoading(false);
    }
  };

  // Xử lý chọn người dùng
  const handleSelectUser = (user: any) => {
    if (onUserSelected) {
      onUserSelected(user);
    }
  };

  // Xử lý submit form
  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      setSubmitting(true);

      // Chuẩn bị payload cho API
      const payload = {
        userId: userId,
        teamId: values.teamId,
        jobDetail: values.jobDetail || "",
        startDate: values.startDate ? values.startDate.format('YYYY-MM-DD') : dayjs().format('YYYY-MM-DD'),
        role: values.role
      };

      // Gọi API để thêm người dùng vào team
      await apiService.post('/team/add_member_team', payload);

      message.success('Thêm thành viên vào đội nhóm thành công!');
      onSuccess();
    } catch (error) {
      console.error('Không thể thêm người dùng vào team:', error);
      message.error('Không thể thêm thành viên. Vui lòng kiểm tra thông tin và thử lại sau.');
    } finally {
      setSubmitting(false);
    }
  };

  // Cột cho bảng chọn người dùng
  const userSelectColumns = [
    { 
      title: 'Mã nhân sự', 
      dataIndex: 'id', 
      key: 'id',
      width: '15%',
      render: (text: string) => <span>{text}</span>
    },
    { 
      title: 'Họ và tên', 
      dataIndex: 'name', 
      key: 'name',
      width: '30%' 
    },
    { 
      title: 'Email', 
      dataIndex: 'email', 
      key: 'email',
      width: '30%' 
    },
    { 
      title: 'Thao tác', 
      key: 'action',
      width: '20%',
      render: (_: any, record: any) => (
        <Button 
          type="primary" 
          icon={<TeamOutlined />} 
          onClick={() => handleSelectUser(record)}
        >
          Chọn
        </Button>
      )
    },
  ];

  // Hiển thị modal chọn người dùng
  if (showUserSelection && visible) {
    return (
      <Modal
        title={<div><TeamOutlined /> Chọn người dùng để thêm vào đội nhóm</div>}
        open={visible}
        onCancel={onClose}
        footer={null}
        width={800}
      >
        <div style={{ marginBottom: 16 }}>
          <Input
            placeholder="Tìm kiếm người dùng theo tên, email, mã nhân sự..."
            prefix={<SearchOutlined />}
            value={searchText}
            onChange={e => setSearchText(e.target.value)}
            allowClear
            style={{ width: '100%' }}
          />
        </div>
        <Table
          columns={userSelectColumns}
          dataSource={filteredUsers}
          rowKey="key"
          pagination={{ pageSize: 5 }}
          loading={loading}
        />
      </Modal>
    );
  }

  // Hiển thị modal thêm người dùng vào team
  return (
    <Modal
      title={<div><TeamOutlined /> Thêm người dùng vào đội nhóm</div>}
      open={visible}
      onCancel={onClose}
      footer={null}
      destroyOnClose={true}
      width={500}
    >
      {loading ? (
        <div style={{ textAlign: 'center', padding: '24px' }}>
          <Spin tip="Đang tải danh sách đội nhóm..." />
        </div>
      ) : (
        <Form
          form={form}
          layout="vertical"
          onFinish={handleSubmit}
          initialValues={{
            role: 'Member',
            startDate: dayjs()
          }}
        >
          <Form.Item label="Người dùng">
            <Input 
              disabled 
              value={userName} 
              prefix={<UserOutlined />} 
            />
            <div style={{ fontSize: '12px', color: '#999', marginTop: '4px' }}>
              ID: {userId}
            </div>
          </Form.Item>

          <Form.Item
            name="teamId"
            label="Đội nhóm"
            rules={[{ required: true, message: 'Vui lòng chọn đội nhóm!' }]}
          >
            <Select
              showSearch
              placeholder="Chọn đội nhóm"
              optionFilterProp="label"
              options={teams}
              style={{ width: '100%' }}
              filterOption={(input, option) =>
                option?.label?.toLowerCase().indexOf(input.toLowerCase()) >= 0
              }
            />
          </Form.Item>

          <Form.Item
            name="role"
            label="Vai trò trong đội nhóm"
            rules={[{ required: true, message: 'Vui lòng chọn vai trò!' }]}
          >
            <Select
              placeholder="Chọn vai trò"
              options={roleOptions}
              style={{ width: '100%' }}
            />
          </Form.Item>

          <Form.Item
            name="jobDetail"
            label="Chi tiết công việc"
          >
            <Input.TextArea
              placeholder="Mô tả công việc và trách nhiệm của thành viên trong đội nhóm"
              rows={3}
            />
          </Form.Item>

          <Form.Item
            name="startDate"
            label="Ngày bắt đầu"
          >
            <DatePicker
              format="DD/MM/YYYY"
              style={{ width: '100%' }}
            />
          </Form.Item>

          <div style={{ textAlign: 'right', marginTop: '24px' }}>
            <Button onClick={onClose} style={{ marginRight: '8px' }}>
              Hủy
            </Button>
            <Button type="primary" htmlType="submit" loading={submitting}>
              Thêm vào đội nhóm
            </Button>
          </div>
        </Form>
      )}
    </Modal>
  );
};

export default AddUserToTeamFromUserList;