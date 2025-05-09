import React, { useState } from 'react';
import { Modal, Form, Input, Button, message } from 'antd';
import { LockOutlined } from '@ant-design/icons';
import userService from '~/services/userService';

interface UpdatePasswordProps {
  visible: boolean;
  onClose: () => void;
}

const UpdatePassword: React.FC<UpdatePasswordProps> = ({ visible, onClose }) => {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const handleSubmit = async (values: any) => {
    try {
      setLoading(true);
      
      // Match property names exactly as expected by the API
      const payload = {
        oldPassword: values.oldPassword,
        newPassword1: values.newPassword,
        newPassword2: values.confirmPassword
      };
      
      console.log('Sending password update payload:', JSON.stringify(payload));
      await userService.updatePassword(payload);
      message.success('Cập nhật mật khẩu thành công');
      form.resetFields();
      onClose();
    } catch (error: any) {
      console.error('Password update error:', error);
      // Show more specific error message if available
      const errorMessage = error.response?.data?.message || 'Cập nhật mật khẩu thất bại';
      message.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      title="Cập nhật mật khẩu"
      open={visible}
      onCancel={onClose}
      footer={null}
      width={400}
      styles={{ body: { padding: 24 } }}
    >
      <Form
        form={form}
        layout="vertical"
        onFinish={handleSubmit}
      >        <Form.Item
          name="oldPassword"
          label="Mật khẩu cũ"
          rules={[
            { required: true, message: 'Vui lòng nhập mật khẩu cũ!' },
            { min: 6, message: 'Mật khẩu phải có ít nhất 6 ký tự!' }
          ]}
        >
          <Input.Password
            prefix={<LockOutlined />}
            placeholder="Nhập mật khẩu cũ"
            autoComplete="current-password"
          />
        </Form.Item>        <Form.Item
          name="newPassword"
          label="Mật khẩu mới"
          rules={[
            { required: true, message: 'Vui lòng nhập mật khẩu mới!' },
            { min: 6, message: 'Mật khẩu phải có ít nhất 6 ký tự!' }
          ]}
        >
          <Input.Password
            prefix={<LockOutlined />}
            placeholder="Nhập mật khẩu mới"
            autoComplete="new-password"
          />
        </Form.Item>        <Form.Item
          name="confirmPassword"
          label="Xác nhận mật khẩu mới"
          dependencies={['newPassword']}
          rules={[
            { required: true, message: 'Vui lòng xác nhận mật khẩu mới!' },
            ({ getFieldValue }) => ({
              validator(_, value) {
                if (!value || getFieldValue('newPassword') === value) {
                  return Promise.resolve();
                }
                return Promise.reject(new Error('Mật khẩu xác nhận không khớp!'));
              },
            }),
          ]}
        >
          <Input.Password
            prefix={<LockOutlined />}
            placeholder="Xác nhận mật khẩu mới"
            autoComplete="new-password"
          />
        </Form.Item>

        <Form.Item>
          <Button type="primary" htmlType="submit" loading={loading} style={{ width: '100%' }}>
            Cập nhật mật khẩu
          </Button>
        </Form.Item>
      </Form>
    </Modal>
  );
};

export default UpdatePassword;