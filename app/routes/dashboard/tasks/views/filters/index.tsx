import React from 'react';
import {
  Button,
  Col,
  DatePicker,
  Form,
  Input,
  Row,
  Select,
  Space,
} from 'antd';

const { RangePicker } = DatePicker;

export default function Filter() {
  const [form] = Form.useForm();

  return (
    <Form
      form={form}
      layout="vertical"
      style={{
        width: '100%',
        backgroundColor: 'white',
        borderRadius: '8px',
        boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)',
        padding: '20px',
      }}
      initialValues={{ variant: 'filled' }}
    >
      {/* Row 1 */}
      <Row gutter={16}>
        <Col span={10}>
          <Form.Item
            name="taskId"
            label="Mã công việc"
            rules={[{ message: 'Vui lòng nhập mã công việc!' }]}
          >
            <Input placeholder="Nhập mã công việc" />
          </Form.Item>
        </Col>

        <Col span={14}>
          <Row gutter={8}>
            <Col span={12}>
              <Form.Item
                name="userReceiverId"
                label="Tìm kiếm trong"
                rules={[{ message: 'Vui lòng chọn!' }]}
              >
                <Select
                  showSearch
                  placeholder="Người nhận việc/giao việc"
                  filterOption={(input, option) =>
                    (option?.label ?? '').toLowerCase().includes(input.toLowerCase())
                  }
                  options={[
                    { value: '1', label: 'Người nhận việc' },
                    { value: '2', label: 'Người giao việc' },
                  ]}
                />
              </Form.Item>
            </Col>

            <Col span={12}>
              <Form.Item
                name="value"
                label="với giá trị"
                rules={[{ message: 'Vui lòng chọn!' }]}
              >
                <Select
                  showSearch
                  placeholder="Chọn giá trị"
                  filterOption={(input, option) =>
                    (option?.label ?? '').toLowerCase().includes(input.toLowerCase())
                  }
                  options={[
                    { value: '1', label: 'Jack' },
                    { value: '2', label: 'Lucy' },
                    { value: '3', label: 'Tom' },
                  ]}
                />
              </Form.Item>
            </Col>
          </Row>
        </Col>
      </Row>

      {/* Row 2 */}
      <Row gutter={16}>
        <Col span={10}>
          <Form.Item
            name="createdAt"
            label="Thời gian"
          >
            <RangePicker style={{ width: '100%' }} />
          </Form.Item>
        </Col>

        <Col span={14}>
          <Row gutter={8}>
            <Col span={12}>
              <Form.Item
                name="taskName"
                label="Công việc"
                rules={[{ message: 'Vui lòng nhập tên công việc' }]}
              >
                <Input placeholder="Nhập tên công việc" />
              </Form.Item>
            </Col>

            <Col span={12}>
              <Form.Item
                name="status"
                label="Trạng thái"
              >
                <Select
                  showSearch
                  placeholder="Chọn trạng thái"
                  filterOption={(input, option) =>
                    (option?.label ?? '').toLowerCase().includes(input.toLowerCase())
                  }
                  options={[
                    { value: '1', label: 'Chờ xử lý' },
                    { value: '2', label: 'Chờ kiểm tra' },
                    { value: '4', label: 'Hủy bởi người giao' },
                    { value: '5', label: 'Hoàn thành' },
                    { value: '6', label: 'Người nhận từ chối' },
                  ]}
                />
              </Form.Item>
            </Col>
          </Row>
        </Col>
      </Row>

      {/* Buttons */}
      <Row>
        <Col span={24}>
          <Space style={{ display: 'flex', justifyContent: 'center', marginTop: '20px' }}>
            <Button type="primary" htmlType="submit">
              Tìm kiếm
            </Button>
            <Button type="default" htmlType="button">
              Đặt lại
            </Button>
          </Space>
        </Col>
      </Row>
    </Form>
  );
}
