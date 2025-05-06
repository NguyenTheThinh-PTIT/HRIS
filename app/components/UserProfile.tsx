import React, { useState, useEffect } from 'react';
import { Card, Avatar, Typography, Button, Space, Modal, Form, Input, Upload, message, Skeleton, Tag, Table, Tabs, DatePicker, Select } from 'antd';
import { UserOutlined, EditOutlined, UploadOutlined, LockOutlined, SaveOutlined } from '@ant-design/icons';
import * as userService from '~/services/userService';
import UpdatePassword from './UpdatePassword';
import dayjs from 'dayjs';
import type { RcFile } from 'antd/es/upload/interface';
import '~/styles/userProfile.css';

const { Title, Text } = Typography;
const { TabPane } = Tabs;
const { Option } = Select;

// Columns cho bảng hiển thị thông tin nhóm của người dùng
const teamColumns = [
  {
    title: 'Tên đội nhóm',
    dataIndex: ['team', 'name'],
    key: 'teamName',
    render: (text: string) => <span style={{ fontWeight: 'bold' }}>{text}</span>,
  },
  {
    title: 'Ngày bắt đầu',
    dataIndex: 'startDate',
    key: 'startDate',
    render: (text: string) => text ? new Date(text).toLocaleDateString() : 'Chưa cập nhật'
  },
  {
    title: 'Chi tiết công việc',
    dataIndex: 'jobDetail',
    key: 'jobDetail',
    ellipsis: true,
  },
  {
    title: 'Vai trò trong nhóm',
    dataIndex: 'roleTeam',
    key: 'roleTeam',
    render: (role: string) => (
      <Tag color={role === 'Leader' ? 'blue' : role === 'Member' ? 'green' : 'orange'}>
        {role}
      </Tag>
    ),
  },
  {
    title: 'Trạng thái',
    dataIndex: 'status',
    key: 'status',
    render: (status: string) => (
      <Tag color={status === 'Active' ? 'green' : status === 'Inactive' ? 'red' : 'blue'}>
        {status}
      </Tag>
    ),
  },
];

const UserProfile: React.FC = () => {
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [modalVisible, setModalVisible] = useState(false);
  const [passwordModalVisible, setPasswordModalVisible] = useState(false);
  const [form] = Form.useForm();
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [activeTab, setActiveTab] = useState('general');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchUserInfo();
  }, []);

  const fetchUserInfo = async () => {
    try {
      setLoading(true);
      const response = await userService.fetchCurrentUserInfo();
      console.log('API Response:', response);
      
      // Xử lý trường hợp response là null hoặc undefined
      if (!response) {
        message.error('Không nhận được dữ liệu từ API');
        setLoading(false);
        return;
      }
      
      setUser(response);
      
      // Cập nhật form với dữ liệu từ API
      form.setFieldsValue({
        ...response,
        birthDate: response.birthDate ? dayjs(response.birthDate) : null,
      });
    } catch (error) {
      console.error('Error fetching user info:', error);
      message.error('Không thể tải thông tin người dùng');
    } finally {
      setLoading(false);
    }
  };

  const beforeUpload = (file: RcFile) => {
    // Kiểm tra loại file
    const isImage = file.type.startsWith('image/');
    if (!isImage) {
      message.error('Bạn chỉ có thể tải lên file ảnh!');
      return Upload.LIST_IGNORE;
    }
    
    // Kiểm tra kích thước file (giới hạn ở 5MB)
    const isLt5M = file.size / 1024 / 1024 < 5;
    if (!isLt5M) {
      message.error('Ảnh phải có kích thước nhỏ hơn 5MB!');
      return Upload.LIST_IGNORE;
    }
    
    setAvatarFile(file);
    message.success(`Đã chọn ảnh: ${file.name}`);
    return false;
  };

  const handleUpdateProfile = async (values: any) => {
    try {
      setSaving(true);
      
      // Create a FormData object if we have a file to upload
      if (avatarFile) {
        const formData = new FormData();
        formData.append('file', avatarFile);
        
        // Format date fields if they exist
        const formattedValues = {
          ...values,
          birthDate: values.birthDate ? values.birthDate.format('YYYY-MM-DD') : undefined,
          // Keep original ID to ensure we're updating the correct user
          id: user?.id
        };
        
        await userService.updateCurrentUserInfo(formattedValues, formData);
      } else {
        // No file, just update the user data
        await userService.updateCurrentUserInfo({
          ...values,
          birthDate: values.birthDate ? values.birthDate.format('YYYY-MM-DD') : undefined,
          // Keep original ID to ensure we're updating the correct user
          id: user?.id
        });
      }
      
      message.success('Thông tin đã được cập nhật thành công');
      setModalVisible(false);
      form.resetFields();
      setAvatarFile(null);
      fetchUserInfo(); // Refresh user data after update
    } catch (error) {
      console.error('Error updating profile:', error);
      message.error('Không thể cập nhật thông tin');
    } finally {
      setSaving(false);
    }
  };

  const handleFileChange = (info: any) => {
    if (info.file.status === 'done' || info.file.status === 'uploading') {
      setAvatarFile(info.file.originFileObj);
    }
  };

  if (loading) {
    return (
      <Card style={{ maxWidth: 900, margin: '0 auto', padding: 24 }}>
        <Skeleton active avatar paragraph={{ rows: 8 }} />
      </Card>
    );
  }

  return (
    <div className="user-profile" style={{ maxWidth: 900, margin: '0 auto' }}>
      <Card bordered={false} style={{ borderRadius: 12, boxShadow: '0 2px 8px #f0f1f2', marginBottom: 24 }}>
        <div style={{ display: 'flex', alignItems: 'center', marginBottom: 24 }}>
          <Avatar src={user?.avatarUrl} size={96} style={{ border: '2px solid #1890ff', marginRight: 32 }} />
          <div>
            <Title level={3} style={{ margin: 0 }}>{user?.fullName || 'Đang tải...'}</Title>
            <div style={{ color: '#888' }}>{user?.email}</div>
            <div style={{ color: '#888' }}>{user?.workplace}</div>
            <Space size={[0, 8]} style={{ marginTop: 8 }}>
              {user?.roles?.map((role: string) => (
                <Tag color={role === 'Admin' ? 'red' : role === 'Manager' ? 'blue' : 'green'} key={role}>
                  {role}
                </Tag>
              ))}
            </Space>
          </div>
          <div style={{ marginLeft: 'auto' }}>
            <Space>
              <Button
                type="primary"
                icon={<LockOutlined />}
                onClick={() => setPasswordModalVisible(true)}
              >
                Đổi mật khẩu
              </Button>
              <Button
                type="primary"
                icon={<EditOutlined />}
                onClick={() => {
                  form.setFieldsValue({
                    ...user,
                    birthDate: user.birthDate ? dayjs(user.birthDate) : null,
                  });
                  setModalVisible(true);
                }}
              >
                Chỉnh sửa
              </Button>
            </Space>
          </div>
        </div>

        <Tabs activeKey={activeTab} onChange={setActiveTab}>
          <TabPane tab="Thông tin chung" key="general">
            <div style={{ marginTop: 16 }}>
              <Row gutter={32}>
                <Col span={12}>
                  <Title level={5}>Thông tin cơ bản</Title>
                  <div style={{ marginBottom: 16 }}>
                    <p><Text strong>Mã nhân viên:</Text> {user?.studentCode || 'Chưa cập nhật'}</p>
                    <p><Text strong>Ngày sinh:</Text> {user?.birthDate ? new Date(user.birthDate).toLocaleDateString() : 'Chưa cập nhật'}</p>
                    <p><Text strong>Giới tính:</Text> {user?.sex || 'Chưa cập nhật'}</p>
                    <p><Text strong>Số điện thoại:</Text> {user?.numberPhone || 'Chưa cập nhật'}</p>
                    <p><Text strong>Nơi làm việc:</Text> {user?.workplace || 'Chưa cập nhật'}</p>
                  </div>
                </Col>
                <Col span={12}>
                  <Title level={5}>Thông tin cá nhân</Title>
                  <div style={{ marginBottom: 16 }}>
                    <p><Text strong>Tình trạng hôn nhân:</Text> {user?.maritalStatus || 'Chưa cập nhật'}</p>
                    <p><Text strong>Dân tộc:</Text> {user?.nation || 'Chưa cập nhật'}</p>
                    <p><Text strong>Tôn giáo:</Text> {user?.religion || 'Chưa cập nhật'}</p>
                    <p><Text strong>Nguyên quán:</Text> {user?.originalPlace || 'Chưa cập nhật'}</p>
                    <p><Text strong>Nơi ở hiện tại:</Text> {user?.currentResidence || 'Chưa cập nhật'}</p>
                  </div>
                </Col>
              </Row>

              <Title level={5}>Thông tin khác</Title>
              <div style={{ marginBottom: 16 }}>
                <p><Text strong>Sở thích:</Text> {user?.interest || 'Chưa cập nhật'}</p>
                <p><Text strong>Màu sắc yêu thích:</Text> {user?.favoriteColor || 'Chưa cập nhật'}</p>
                <p><Text strong>Món ăn yêu thích:</Text> {user?.favoriteFood || 'Chưa cập nhật'}</p>
              </div>
            </div>
          </TabPane>

          <TabPane tab="Đội nhóm" key="teams">
            {user?.userTeamEntities && user.userTeamEntities.length > 0 ? (
              <Table 
                dataSource={user.userTeamEntities} 
                columns={teamColumns} 
                pagination={false} 
                rowKey="id"
                style={{ marginTop: 16 }}
              />
            ) : (
              <div style={{ textAlign: 'center', padding: '32px 0' }}>
                <Title level={5} style={{ color: '#999' }}>Hiện tại bạn chưa tham gia đội nhóm nào</Title>
              </div>
            )}
          </TabPane>
        </Tabs>
      </Card>

      <Modal
        title="Cập nhật thông tin cá nhân"
        open={modalVisible}
        onCancel={() => setModalVisible(false)}
        footer={null}
        width={700}
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleUpdateProfile}
          initialValues={{
            ...user,
            birthDate: user?.birthDate ? dayjs(user.birthDate) : undefined,
          }}
        >
          <div style={{ display: 'flex', gap: 16 }}>
            <div style={{ width: '25%', textAlign: 'center' }}>
              <Form.Item name="avatar" label="Ảnh đại diện">
                <Upload
                  name="file"
                  listType="picture-card"
                  showUploadList={false}
                  beforeUpload={beforeUpload}
                >
                  {user?.avatarUrl ? (
                    <img 
                      src={user.avatarUrl} 
                      alt="Avatar" 
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }} 
                    />
                  ) : (
                    <div>
                      <UploadOutlined />
                      <div style={{ marginTop: 8 }}>Tải lên</div>
                    </div>
                  )}
                </Upload>
              </Form.Item>
            </div>

            <div style={{ width: '75%' }}>
              <Row gutter={16}>
                <Col span={12}>
                  <Form.Item
                    name="fullName"
                    label="Họ và tên"
                    rules={[{ required: true, message: 'Vui lòng nhập họ tên!' }]}
                  >
                    <Input />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item
                    name="email"
                    label="Email"
                    rules={[
                      { required: true, message: 'Vui lòng nhập email!' },
                      { type: 'email', message: 'Email không hợp lệ!' }
                    ]}
                  >
                    <Input disabled />
                  </Form.Item>
                </Col>
              </Row>

              <Row gutter={16}>
                <Col span={12}>
                  <Form.Item
                    name="studentCode"
                    label="Mã nhân viên"
                  >
                    <Input />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item
                    name="birthDate"
                    label="Ngày sinh"
                  >
                    <DatePicker style={{ width: '100%' }} format="DD/MM/YYYY" />
                  </Form.Item>
                </Col>
              </Row>

              <Row gutter={16}>
                <Col span={12}>
                  <Form.Item
                    name="sex"
                    label="Giới tính"
                  >
                    <Select>
                      <Option value="Nam">Nam</Option>
                      <Option value="Nữ">Nữ</Option>
                      <Option value="Khác">Khác</Option>
                    </Select>
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item
                    name="numberPhone"
                    label="Số điện thoại"
                  >
                    <Input />
                  </Form.Item>
                </Col>
              </Row>

              <Row gutter={16}>
                <Col span={12}>
                  <Form.Item
                    name="workplace"
                    label="Nơi làm việc"
                  >
                    <Select>
                      <Option value="Hà Nội">Hà Nội</Option>
                      <Option value="Hồ Chí Minh">Hồ Chí Minh</Option>
                      <Option value="Đà Nẵng">Đà Nẵng</Option>
                    </Select>
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item
                    name="maritalStatus"
                    label="Tình trạng hôn nhân"
                  >
                    <Select>
                      <Option value="Độc thân">Độc thân</Option>
                      <Option value="Đã kết hôn">Đã kết hôn</Option>
                      <Option value="Ly hôn">Ly hôn</Option>
                    </Select>
                  </Form.Item>
                </Col>
              </Row>
            </div>
          </div>

          {/* Thêm thông tin khác */}
          <Divider />
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="nation" label="Dân tộc">
                <Input />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="religion" label="Tôn giáo">
                <Input />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="originalPlace" label="Quê quán">
                <Input />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="currentResidence" label="Nơi ở hiện tại">
                <Input />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="interest" label="Sở thích">
                <Input />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="favoriteColor" label="Màu sắc yêu thích">
                <Input />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item name="favoriteFood" label="Món ăn yêu thích">
            <Input />
          </Form.Item>

          <Form.Item>
            <div style={{ textAlign: 'right', marginTop: 16 }}>
              <Button onClick={() => setModalVisible(false)} style={{ marginRight: 8 }}>
                Hủy
              </Button>
              <Button type="primary" htmlType="submit" loading={saving} icon={<SaveOutlined />}>
                Lưu thay đổi
              </Button>
            </div>
          </Form.Item>
        </Form>
      </Modal>

      <UpdatePassword
        visible={passwordModalVisible}
        onClose={() => setPasswordModalVisible(false)}
      />
    </div>
  );
};

export default UserProfile;

// Import các components cần thiết
import { Row, Col, Divider } from 'antd';