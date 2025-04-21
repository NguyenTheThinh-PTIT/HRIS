import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Card, Form, Input, Button, Row, Col, Select, DatePicker, 
  Typography, Tabs, message, Upload, Spin, Divider
} from 'antd';
import { ArrowLeftOutlined, SaveOutlined, UploadOutlined } from '@ant-design/icons';
import { useSelector } from 'react-redux';
import dayjs from 'dayjs';
import { selectIsAuthenticated } from '~/store/authSlice';
import { fetchCurrentUserInfo, updateCurrentUserInfo, type CurrentUserInfo } from '~/services/userService';

const { Title, Text } = Typography;
const { TabPane } = Tabs;
const { Option } = Select;

/**
 * UserProfile - Trang hiển thị và chỉnh sửa thông tin chi tiết người dùng
 */
export default function UserProfile() {
  const navigate = useNavigate();
  const isAuth = useSelector(selectIsAuthenticated);
  const [form] = Form.useForm();
  const [loading, setLoading] = useState<boolean>(true);
  const [userInfo, setUserInfo] = useState<CurrentUserInfo | null>(null);
  const [messageApi, contextHolder] = message.useMessage();
  const [activeTab, setActiveTab] = useState<string>('general');
  const [saving, setSaving] = useState<boolean>(false);

  // Kiểm tra xác thực và chuyển hướng nếu chưa đăng nhập
  useEffect(() => {
    if (!isAuth) {
      navigate('/');
    }
  }, [isAuth, navigate]);

  // Tải dữ liệu người dùng từ API
  useEffect(() => {
    const loadUserInfo = async () => {
      try {
        setLoading(true);
        const data = await fetchCurrentUserInfo();
        setUserInfo(data);
        
        // Cập nhật form với dữ liệu từ API
        form.setFieldsValue({
          ...data,
          birthDate: data.birthDate ? dayjs(data.birthDate) : null,
        });
      } catch (error) {
        console.error('Không thể tải thông tin người dùng:', error);
        messageApi.error('Không thể tải thông tin người dùng');
      } finally {
        setLoading(false);
      }
    };
    
    if (isAuth) {
      loadUserInfo();
    }
  }, [isAuth, form]);

  // Xử lý khi form được submit
  const handleSubmit = async (values: any) => {
    try {
      setSaving(true);
      
      // Chuyển đổi định dạng ngày
      const formattedValues = {
        ...values,
        birthDate: values.birthDate ? values.birthDate.format('YYYY-MM-DD') : null,
      };
      
      // Gọi API cập nhật thông tin
      await updateCurrentUserInfo(formattedValues);
      messageApi.success('Thông tin đã được cập nhật thành công');
      
      // Tải lại thông tin người dùng
      const updatedUserInfo = await fetchCurrentUserInfo();
      setUserInfo(updatedUserInfo);
      
    } catch (error) {
      console.error('Lỗi khi cập nhật thông tin:', error);
      messageApi.error('Không thể cập nhật thông tin. Vui lòng thử lại sau.');
    } finally {
      setSaving(false);
    }
  };

  // Quay lại trang trước đó
  const goBack = () => {
    navigate(-1);
  };

  // Nếu đang tải dữ liệu, hiển thị spinner
  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%', padding: '100px 0' }}>
        <Spin size="large" tip="Đang tải thông tin..." />
      </div>
    );
  }
  
  return (
    <div className="user-profile">
      {contextHolder}
      
      <div style={{ display: 'flex', alignItems: 'center', marginBottom: '16px' }}>
        <Button 
          icon={<ArrowLeftOutlined />} 
          style={{ marginRight: '16px' }}
          onClick={goBack}
        >
          Quay lại
        </Button>
        <Title level={4} style={{ margin: 0 }}>
          Chi tiết thông tin: Nhân sự {userInfo?.fullName || 'Đang tải...'}
        </Title>
      </div>
      
      <Card bordered={false}>
        <Tabs 
          activeKey={activeTab}
          onChange={setActiveTab}
          tabPosition="left"
          style={{ minHeight: '500px' }}
        >
          <TabPane tab="Thông tin chung" key="general">
            <Form
              form={form}
              layout="vertical"
              initialValues={userInfo || {}}
              onFinish={handleSubmit}
            >
              <div style={{ marginBottom: '24px' }}>
                <Title level={5}>Thông tin cơ bản</Title>
              </div>

              <Row gutter={24}>
                {/* Ảnh đại diện */}
                <Col span={6}>
                  <div style={{ textAlign: 'center' }}>
                    <div style={{ marginBottom: '16px' }}>
                      {userInfo?.avatarUrl ? (
                        <img 
                          src={userInfo.avatarUrl} 
                          alt="Avatar" 
                          style={{ 
                            width: '150px', 
                            height: '150px', 
                            objectFit: 'cover',
                            borderRadius: '4px',
                            border: '1px solid #f0f0f0'
                          }} 
                        />
                      ) : (
                        <div 
                          style={{ 
                            width: '150px', 
                            height: '150px', 
                            background: '#f5f5f5',
                            borderRadius: '4px',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontSize: '32px',
                            color: '#bbb',
                            margin: '0 auto'
                          }}
                        >
                          No Image
                        </div>
                      )}
                    </div>
                    <Upload 
                      showUploadList={false}
                      beforeUpload={() => false}
                    >
                      <Button icon={<UploadOutlined />}>Thay đổi ảnh</Button>
                    </Upload>
                  </div>
                </Col>
                
                {/* Thông tin chính */}
                <Col span={18}>
                  <Row gutter={24}>
                    <Col span={12}>
                      <Form.Item 
                        name="email" 
                        label="Email công việc" 
                        rules={[{ type: 'email', message: 'Email không hợp lệ!' }]}
                      >
                        <Input disabled placeholder="Email công việc" />
                      </Form.Item>
                    </Col>
                    
                    <Col span={12}>
                      <Form.Item 
                        name="workplace" 
                        label="Phòng ban"
                      >
                        <Select placeholder="Chọn phòng ban">
                          <Option value="Hà Nội">Hà Nội</Option>
                          <Option value="Hồ Chí Minh">Hồ Chí Minh</Option>
                          <Option value="Đà Nẵng">Đà Nẵng</Option>
                        </Select>
                      </Form.Item>
                    </Col>

                    <Col span={12}>
                      <Form.Item 
                        name="fullName" 
                        label="Họ và tên"
                        rules={[{ required: true, message: 'Vui lòng nhập họ tên!' }]}
                      >
                        <Input placeholder="Họ và tên" />
                      </Form.Item>
                    </Col>

                    <Col span={12}>
                      <Form.Item 
                        name="birthDate" 
                        label="Ngày sinh nhật"
                      >
                        <DatePicker 
                          style={{ width: '100%' }} 
                          format="DD/MM/YYYY"
                          placeholder="DD/MM/YYYY" 
                        />
                      </Form.Item>
                    </Col>
                  </Row>
                </Col>

                <Divider />

                <Col span={24}>
                  <Title level={5} style={{ marginTop: '16px' }}>Thông tin cá nhân</Title>
                </Col>

                <Col span={8}>
                  <Form.Item name="sex" label="Giới tính">
                    <Select placeholder="Chọn giới tính">
                      <Option value="Nam">Nam</Option>
                      <Option value="Nữ">Nữ</Option>
                      <Option value="Khác">Khác</Option>
                    </Select>
                  </Form.Item>
                </Col>

                <Col span={8}>
                  <Form.Item name="numberPhone" label="Số điện thoại">
                    <Input placeholder="Nhập số điện thoại" />
                  </Form.Item>
                </Col>

                <Col span={8}>
                  <Form.Item name="maritalStatus" label="Tình trạng hôn nhân">
                    <Select placeholder="Chọn tình trạng">
                      <Option value="Độc thân">Độc thân</Option>
                      <Option value="Đã kết hôn">Đã kết hôn</Option>
                      <Option value="Ly hôn">Ly hôn</Option>
                    </Select>
                  </Form.Item>
                </Col>

                <Col span={8}>
                  <Form.Item name="nation" label="Dân tộc">
                    <Input placeholder="Nhập dân tộc" />
                  </Form.Item>
                </Col>

                <Col span={8}>
                  <Form.Item name="religion" label="Tôn giáo">
                    <Input placeholder="Nhập tôn giáo" />
                  </Form.Item>
                </Col>

                <Col span={8}>
                  <Form.Item name="currentResidence" label="Nơi ở hiện tại">
                    <Input placeholder="Nhập địa chỉ" />
                  </Form.Item>
                </Col>

                <Col span={24}>
                  <Form.Item name="originalPlace" label="Quê quán">
                    <Input placeholder="Nhập quê quán" />
                  </Form.Item>
                </Col>

                <Divider />
                
                <Col span={24}>
                  <Title level={5} style={{ marginTop: '16px' }}>Sở thích</Title>
                </Col>

                <Col span={8}>
                  <Form.Item name="interest" label="Sở thích">
                    <Input placeholder="Nhập sở thích..." />
                  </Form.Item>
                </Col>

                <Col span={8}>
                  <Form.Item name="favoriteColor" label="Màu sắc yêu thích">
                    <Input placeholder="Nhập màu sắc..." />
                  </Form.Item>
                </Col>

                <Col span={8}>
                  <Form.Item name="favoriteFood" label="Món ăn yêu thích">
                    <Input placeholder="Nhập món ăn..." />
                  </Form.Item>
                </Col>
              </Row>

              <div style={{ marginTop: '24px', textAlign: 'right' }}>
                <Button 
                  type="primary"
                  htmlType="submit"
                  icon={<SaveOutlined />}
                  loading={saving}
                >
                  Lưu thay đổi
                </Button>
              </div>
            </Form>
          </TabPane>
        </Tabs>
      </Card>
    </div>
  );
}