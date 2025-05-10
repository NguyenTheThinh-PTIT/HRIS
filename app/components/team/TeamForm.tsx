import React from 'react';
import { Form, Input, Button, Space } from 'antd';
import type { Team } from '../../services/teamService';

interface TeamFormProps {
  initialValues: Team | null;
  onSubmit: (values: any) => void;
  onCancel: () => void;
}

const TeamForm: React.FC<TeamFormProps> = ({
  initialValues,
  onSubmit,
  onCancel,
}) => {
  const [form] = Form.useForm();

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      onSubmit(values);
    } catch (error) {
      console.error('Validation failed:', error);
    }
  };

  return (
    <Form
      form={form}
      layout="vertical"
      initialValues={initialValues || {}}
      onFinish={handleSubmit}
    >
      <Form.Item
        name="name"
        label="Tên nhóm"
        rules={[{ required: true, message: 'Vui lòng nhập tên nhóm' }]}
      >
        <Input placeholder="Nhập tên nhóm" />
      </Form.Item>

      <Form.Item
        name="description"
        label="Mô tả"
        rules={[{ required: true, message: 'Vui lòng nhập mô tả nhóm' }]}
      >
        <Input.TextArea
          placeholder="Nhập mô tả nhóm"
          rows={4}
          showCount
          maxLength={500}
        />
      </Form.Item>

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

export default TeamForm; 