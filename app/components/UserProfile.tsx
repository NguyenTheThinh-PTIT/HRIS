import React, { useState, useEffect } from 'react';
import { Card, Avatar, Typography, Button, Space, Modal, Form, Input, Upload, message, Skeleton } from 'antd';
import { UserOutlined, EditOutlined, UploadOutlined, LockOutlined } from '@ant-design/icons';
import * as userService from '~/services/userService';
import UpdatePassword from './UpdatePassword';

const { Title, Text } = Typography;

const UserProfile: React.FC = () => {
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [modalVisible, setModalVisible] = useState(false);
  const [passwordModalVisible, setPasswordModalVisible] = useState(false);
  const [form] = Form.useForm();
  const [avatarFile, setAvatarFile] = useState<File | null>(null);

  useEffect(() => {
    fetchUserInfo();
  }, []);

  const fetchUserInfo = async () => {
    try {
      setLoading(true);
      const response = await userService.fetchCurrentUserInfo();
      setUser(response);
    } catch (error) {
      message.error('Failed to fetch user info');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateProfile = async (values: any) => {
    try {
      await userService.updateCurrentUserInfo(values);
      message.success('Profile updated successfully');
      setModalVisible(false);
      form.resetFields();
      setAvatarFile(null);
      fetchUserInfo();
    } catch (error) {
      message.error('Failed to update profile');
    }
  };

  const handleFileChange = (info: any) => {
    if (info.file.status === 'done' || info.file.status === 'uploading') {
      setAvatarFile(info.file.originFileObj);
    }
  };

  if (loading) {
    return (
      <Card style={{ maxWidth: 800, margin: '0 auto', padding: 24 }}>
        <Skeleton active avatar paragraph={{ rows: 4 }} />
      </Card>
    );
  }

  return (
    <div style={{ maxWidth: 800, margin: '0 auto', padding: 24 }}>
      <Card>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
          <Title level={2} style={{ margin: 0 }}>Thông tin cá nhân</Title>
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
                form.setFieldsValue(user);
                setModalVisible(true);
              }}
            >
              Chỉnh sửa
            </Button>
          </Space>
        </div>

        <div style={{ display: 'flex', gap: 24 }}>
          <Avatar
            src={user?.avatarUrl}
            icon={<UserOutlined />}
            size={120}
            style={{ border: '2px solid #f0f0f0' }}
          />
          
          <div style={{ flex: 1 }}>
            <Title level={3} style={{ marginTop: 0 }}>{user?.fullName}</Title>
            <Space direction="vertical" size="small">
              <Text><b>Email:</b> {user?.email}</Text>
              <Text><b>Mã sinh viên:</b> {user?.studentCode || 'Chưa cập nhật'}</Text>
              <Text><b>Ngày sinh:</b> {user?.birthDate ? new Date(user.birthDate).toLocaleDateString() : 'Chưa cập nhật'}</Text>
              <Text><b>Giới tính:</b> {user?.sex || 'Chưa cập nhật'}</Text>
              <Text><b>Số điện thoại:</b> {user?.numberPhone || 'Chưa cập nhật'}</Text>
              <Text><b>Nơi làm việc:</b> {user?.workplace || 'Chưa cập nhật'}</Text>
            </Space>
          </div>
        </div>

        <div style={{ marginTop: 24 }}>
          <Title level={4}>Thông tin bổ sung</Title>
          <Space direction="vertical" size="small">
            <Text><b>Tình trạng hôn nhân:</b> {user?.maritalStatus || 'Chưa cập nhật'}</Text>
            <Text><b>Dân tộc:</b> {user?.nation || 'Chưa cập nhật'}</Text>
            <Text><b>Tôn giáo:</b> {user?.religion || 'Chưa cập nhật'}</Text>
            <Text><b>Nguyên quán:</b> {user?.originalPlace || 'Chưa cập nhật'}</Text>
            <Text><b>Nơi ở hiện tại:</b> {user?.currentResidence || 'Chưa cập nhật'}</Text>
            <Text><b>Sở thích:</b> {user?.interest || 'Chưa cập nhật'}</Text>
            <Text><b>Màu sắc yêu thích:</b> {user?.favoriteColor || 'Chưa cập nhật'}</Text>
            <Text><b>Món ăn yêu thích:</b> {user?.favoriteFood || 'Chưa cập nhật'}</Text>
          </Space>
        </div>
      </Card>

      <Modal
        title="Chỉnh sửa thông tin cá nhân"
        open={modalVisible}
        onCancel={() => setModalVisible(false)}
        footer={null}
        width={600}
        styles={{ body: { padding: 24 } }}
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleUpdateProfile}
          initialValues={user}
        >
          <div className="grid grid-cols-2 gap-4">
            <Form.Item
              name="fullName"
              label="Họ và tên"
              rules={[{ required: true, message: 'Vui lòng nhập họ và tên!' }]}
            >
              <Input placeholder={user?.fullName || 'Nhập họ và tên'} />
            </Form.Item>
            <Form.Item
              name="email"
              label="Email"
              rules={[
                { required: true, message: 'Vui lòng nhập email!' },
                { type: 'email', message: 'Email không hợp lệ!' }
              ]}
            >
              <Input placeholder={user?.email || 'Nhập email'} />
            </Form.Item>
            <Form.Item
              name="studentCode"
              label="Mã sinh viên"
            >
              <Input placeholder={user?.studentCode || 'Nhập mã sinh viên'} />
            </Form.Item>
            <Form.Item
              name="birthDate"
              label="Ngày sinh"
            >
              <Input type="date" placeholder={user?.birthDate || 'Nhập ngày sinh'} />
            </Form.Item>
            <Form.Item
              name="sex"
              label="Giới tính"
            >
              <Input placeholder={user?.sex || 'Nhập giới tính'} />
            </Form.Item>
            <Form.Item
              name="numberPhone"
              label="Số điện thoại"
            >
              <Input placeholder={user?.numberPhone || 'Nhập số điện thoại'} />
            </Form.Item>
            <Form.Item
              name="workplace"
              label="Nơi làm việc"
            >
              <Input placeholder={user?.workplace || 'Nhập nơi làm việc'} />
            </Form.Item>
            <Form.Item
              name="maritalStatus"
              label="Tình trạng hôn nhân"
            >
              <Input placeholder={user?.maritalStatus || 'Nhập tình trạng hôn nhân'} />
            </Form.Item>
            <Form.Item
              name="nation"
              label="Dân tộc"
            >
              <Input placeholder={user?.nation || 'Nhập dân tộc'} />
            </Form.Item>
            <Form.Item
              name="religion"
              label="Tôn giáo"
            >
              <Input placeholder={user?.religion || 'Nhập tôn giáo'} />
            </Form.Item>
            <Form.Item
              name="originalPlace"
              label="Nguyên quán"
            >
              <Input placeholder={user?.originalPlace || 'Nhập nguyên quán'} />
            </Form.Item>
            <Form.Item
              name="currentResidence"
              label="Nơi ở hiện tại"
            >
              <Input placeholder={user?.currentResidence || 'Nhập nơi ở hiện tại'} />
            </Form.Item>
            <Form.Item
              name="interest"
              label="Sở thích"
            >
              <Input placeholder={user?.interest || 'Nhập sở thích'} />
            </Form.Item>
            <Form.Item
              name="favoriteColor"
              label="Màu sắc yêu thích"
            >
              <Input placeholder={user?.favoriteColor || 'Nhập màu sắc yêu thích'} />
            </Form.Item>
            <Form.Item
              name="favoriteFood"
              label="Món ăn yêu thích"
            >
              <Input placeholder={user?.favoriteFood || 'Nhập món ăn yêu thích'} />
            </Form.Item>
            <Form.Item
              name="avatar"
              label="Ảnh đại diện"
            >
              <Upload
                listType="picture-card"
                showUploadList={false}
                onChange={handleFileChange}
                beforeUpload={() => false}
              >
                <div>
                  <UploadOutlined />
                  <div style={{ marginTop: 8 }}>Tải lên</div>
                </div>
              </Upload>
            </Form.Item>
          </div>
          <Form.Item>
            <Button type="primary" htmlType="submit" style={{ float: 'right' }}>
              Cập nhật
            </Button>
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