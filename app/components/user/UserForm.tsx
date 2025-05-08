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
          label="Full Name"
          rules={[{ required: true, message: 'Please enter full name' }]}
        >
          <Input placeholder="Enter full name" />
        </Form.Item>

        <Form.Item
          name="email"
          label="Email"
          rules={[
            { required: true, message: 'Please enter email' },
            { type: 'email', message: 'Please enter a valid email' },
          ]}
        >
          <Input placeholder="Enter email" />
        </Form.Item>

        <Form.Item
          name="numberPhone"
          label="Phone Number"
          rules={[{ required: true, message: 'Please enter phone number' }]}
        >
          <Input placeholder="Enter phone number" />
        </Form.Item>

        <Form.Item
          name="birthDate"
          label="Birth Date"
          rules={[{ required: true, message: 'Please select birth date' }]}
        >
          <DatePicker style={{ width: '100%' }} />
        </Form.Item>

        <Form.Item
          name="sex"
          label="Gender"
          rules={[{ required: true, message: 'Please select gender' }]}
        >
          <Select
            placeholder="Select gender"
            options={[
              { value: 'Male', label: 'Male' },
              { value: 'Female', label: 'Female' },
              { value: 'Other', label: 'Other' },
            ]}
          />
        </Form.Item>

        <Form.Item
          name="workplace"
          label="Workplace"
          rules={[{ required: true, message: 'Please enter workplace' }]}
        >
          <Input placeholder="Enter workplace" />
        </Form.Item>

        <Form.Item
          name="maritalStatus"
          label="Marital Status"
          rules={[{ required: true, message: 'Please select marital status' }]}
        >
          <Select
            placeholder="Select marital status"
            options={[
              { value: 'Single', label: 'Single' },
              { value: 'Married', label: 'Married' },
              { value: 'Divorced', label: 'Divorced' },
              { value: 'Widowed', label: 'Widowed' },
            ]}
          />
        </Form.Item>

        <Form.Item
          name="nation"
          label="Nationality"
          rules={[{ required: true, message: 'Please enter nationality' }]}
        >
          <Input placeholder="Enter nationality" />
        </Form.Item>

        <Form.Item
          name="religion"
          label="Religion"
          rules={[{ required: true, message: 'Please enter religion' }]}
        >
          <Input placeholder="Enter religion" />
        </Form.Item>

        <Form.Item
          name="originalPlace"
          label="Original Place"
          rules={[{ required: true, message: 'Please enter original place' }]}
        >
          <Input placeholder="Enter original place" />
        </Form.Item>

        <Form.Item
          name="currentResidence"
          label="Current Residence"
          rules={[{ required: true, message: 'Please enter current residence' }]}
        >
          <Input placeholder="Enter current residence" />
        </Form.Item>

        <Form.Item
          name="interest"
          label="Interests"
          rules={[{ required: true, message: 'Please enter interests' }]}
        >
          <Input.TextArea
            placeholder="Enter interests"
            rows={2}
            showCount
            maxLength={200}
          />
        </Form.Item>

        <Form.Item
          name="favoriteColor"
          label="Favorite Color"
        >
          <Input placeholder="Enter favorite color" />
        </Form.Item>

        <Form.Item
          name="favoriteFood"
          label="Favorite Food"
        >
          <Input placeholder="Enter favorite food" />
        </Form.Item>
      </div>

      <Form.Item className="mb-0 text-right">
        <Space>
          <Button onClick={onCancel}>Cancel</Button>
          <Button type="primary" htmlType="submit">
            {initialValues ? 'Update' : 'Create'}
          </Button>
        </Space>
      </Form.Item>
    </Form>
  );
};

export default UserForm; 