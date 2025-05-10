import React, { useState } from 'react';
import { Form, Input, Button, Space, DatePicker, Select, Upload, message } from 'antd';
import { UploadOutlined, UserOutlined } from '@ant-design/icons';
import type { UploadFile } from 'antd/es/upload/interface';
import type { User } from '../../services/userService';
import dayjs from 'dayjs';

interface UserFormProps {
  initialValues: User | null;
  onSubmit: (values: any, avatar?: File) => void;
  onCancel: () => void;
}

const UserForm: React.FC<UserFormProps> = ({
  initialValues,
  onSubmit,
  onCancel,
}) => {
  const [form] = Form.useForm();
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [avatarUrl, setAvatarUrl] = useState<string>(initialValues?.avatarUrl || '');
  console.log(initialValues);
  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      const formattedValues = {
        ...values,
        birthDate: values.birthDate.format('YYYY-MM-DD'),
      };
      onSubmit(formattedValues, avatarFile || undefined);
    } catch (error) {
      console.error('Validation failed:', error);
    }
  };

  const handleAvatarChange = (info: any) => {
    if (info.file.status === 'done') {
      setAvatarUrl(URL.createObjectURL(info.file.originFileObj));
      setAvatarFile(info.file.originFileObj);
      message.success('Avatar uploaded successfully');
    } else if (info.file.status === 'error') {
      message.error('Avatar upload failed');
    }
  };

  const uploadProps = {
    name: 'file',
    showUploadList: false,
    beforeUpload: (file: File) => {
      const isImage = file.type.startsWith('image/');
      if (!isImage) {
        message.error('You can only upload image files!');
        return false;
      }
      const isLt2M = file.size / 1024 / 1024 < 2;
      if (!isLt2M) {
        message.error('Image must be smaller than 2MB!');
        return false;
      }
      return true;
    },
    onChange: handleAvatarChange,
  };

  return (
    <Form
      form={form}
      layout="vertical"
      initialValues={{
        ...initialValues,
        birthDate: initialValues?.birthDate ? dayjs(initialValues.birthDate) : undefined,
      }}
      onFinish={handleSubmit}
    >
      <div className="flex justify-center mb-6">
        <div className="text-center">
          <div className="mb-2">
            {avatarUrl ? (
              <img
                src={avatarUrl}
                alt="Avatar"
                className="w-24 h-24 rounded-full object-cover"
              />
            ) : (
              <div className="w-24 h-24 rounded-full bg-gray-200 flex items-center justify-center">
                <UserOutlined className="text-4xl text-gray-400" />
              </div>
            )}
          </div>
          <Upload {...uploadProps}>
            <Button icon={<UploadOutlined />}>Upload Avatar</Button>
          </Upload>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <Form.Item
          name="fullName"
          label="Họ và tên"
          rules={[{ required: true, message: 'Vui lòng nhập họ và tên' }]}
        >
          <Input placeholder="Nhập họ và tên" />
        </Form.Item>

        <Form.Item
          name="email"
          label="Email"
          rules={[
            { required: true, message: 'Vui lòng nhập email' },
            { type: 'email', message: 'Vui lòng nhập email hợp lệ' },
          ]}
        >
          <Input placeholder="Nhập email" />
        </Form.Item>

        <Form.Item
          name="numberPhone"
          label="Số điện thoại"
          rules={[{ required: true, message: 'Vui lòng nhập số điện thoại' }]}
        >
          <Input placeholder="Nhập số điện thoại" />
        </Form.Item>

        <Form.Item
          name="birthDate"
          label="Ngày sinh"
          rules={[{ required: true, message: 'Vui lòng chọn ngày sinh' }]}
        >
          <DatePicker style={{ width: '100%' }} />
        </Form.Item>

        <Form.Item
          name="sex"
          label="Giới tính"
          rules={[{ required: true, message: 'Vui lòng chọn giới tính' }]}
        >
          <Select
            placeholder="Chọn giới tính"
            options={[
              { value: 'Male', label: 'Nam' },
              { value: 'Female', label: 'Nữ' },
              { value: 'Other', label: 'Khác' },
            ]}
          />
        </Form.Item>

        <Form.Item
          name="workplace"
          label="Nơi làm việc"
          rules={[{ required: true, message: 'Vui lòng nhập nơi làm việc' }]}
        >
          <Input placeholder="Nhập nơi làm việc" />
        </Form.Item>

        <Form.Item
          name="maritalStatus"
          label="Tình trạng hôn nhân"
          rules={[{ required: true, message: 'Vui lòng chọn tình trạng hôn nhân' }]}
        >
          <Select
            placeholder="Chọn tình trạng hôn nhân"
            options={[
              { value: 'Single', label: 'Độc thân' },
              { value: 'Married', label: 'Đã kết hôn' },
              { value: 'Divorced', label: 'Ly hôn' },
              { value: 'Widowed', label: 'Góa' },
            ]}
          />
        </Form.Item>

        <Form.Item
          name="nation"
          label="Dân tộc"
          rules={[{ required: true, message: 'Vui lòng nhập dân tộc' }]}
        >
          <Input placeholder="Nhập dân tộc" />
        </Form.Item>

        <Form.Item
          name="religion"
          label="Tôn giáo"
          rules={[{ required: true, message: 'Vui lòng nhập tôn giáo' }]}
        >
          <Input placeholder="Nhập tôn giáo" />
        </Form.Item>

        <Form.Item
          name="originalPlace"
          label="Nguyên quán"
          rules={[{ required: true, message: 'Vui lòng nhập nguyên quán' }]}
        >
          <Input placeholder="Nhập nguyên quán" />
        </Form.Item>

        <Form.Item
          name="currentResidence"
          label="Nơi ở hiện tại"
          rules={[{ required: true, message: 'Vui lòng nhập nơi ở hiện tại' }]}
        >
          <Input placeholder="Nhập nơi ở hiện tại" />
        </Form.Item>

        <Form.Item
          name="interest"
          label="Sở thích"
          rules={[{ required: true, message: 'Vui lòng nhập sở thích' }]}
        >
          <Input.TextArea
            placeholder="Nhập sở thích"
            rows={2}
            showCount
            maxLength={200}
          />
        </Form.Item>

        <Form.Item
          name="favoriteColor"
          label="Màu yêu thích"
        >
          <Input placeholder="Nhập màu yêu thích" />
        </Form.Item>

        <Form.Item
          name="favoriteFood"
          label="Món ăn yêu thích"
        >
          <Input placeholder="Nhập món ăn yêu thích" />
        </Form.Item>
      </div>

      <Form.Item className="mb-0 text-right">
        <Space>
          <Button onClick={onCancel}>Hủy</Button>
          <Button type="primary" htmlType="submit">
            {initialValues ? 'Cập nhật' : 'Tạo mới'}
          </Button>
        </Space>
      </Form.Item>
    </Form>
  );
};

export default UserForm; 