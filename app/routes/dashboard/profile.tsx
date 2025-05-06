import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Card, Form, Input, Button, Row, Col, Select, DatePicker, 
  Typography, Tabs, message, Upload, Spin, Divider, Avatar, Skeleton
} from 'antd';
import { ArrowLeftOutlined, SaveOutlined, UploadOutlined, LoadingOutlined } from '@ant-design/icons';
import { useSelector } from 'react-redux';
import dayjs from 'dayjs';
import { selectIsAuthenticated } from '~/store/authSlice';
import { fetchCurrentUserInfo, updateCurrentUserInfo } from '~/services/userService';
import { getAuthToken } from '~/utils/auth';
import type { RcFile, UploadFile, UploadProps } from 'antd/es/upload/interface';

const { Title, Text } = Typography;
const { TabPane } = Tabs;
const { Option } = Select;

// Interface cho thông tin chi tiết người dùng hiện tại
interface CurrentUserInfo {
  id: number;
  fullName: string;
  email: string;
  studentCode: string;
  birthDate: string;
  sex: string;
  numberPhone: string;
  workplace: string;
  maritalStatus: string;
  nation: string;
  religion: string;
  originalPlace: string;
  currentResidence: string;
  interest: string;
  favoriteColor: string;
  favoriteFood: string;
  avatarUrl: string;
  status: string;
  isDelete: number;
  userTeamEntities: any[];
}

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
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [uploadLoading, setUploadLoading] = useState<boolean>(false);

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
        
        // Cập nhật ảnh đại diện nếu có
        if (data.avatarUrl) {
          console.log('Đường dẫn avatar từ API:', data.avatarUrl);
          
          // Kiểm tra nếu đường dẫn đã có http/https, sử dụng trực tiếp
          // Nếu không, thêm base URL
          let fullAvatarUrl = data.avatarUrl;
          if (data.avatarUrl && !data.avatarUrl.startsWith('http')) {
            if (data.avatarUrl.startsWith('/')) {
              fullAvatarUrl = `http://localhost:8080${data.avatarUrl}`;
            } else {
              fullAvatarUrl = `http://localhost:8080/${data.avatarUrl}`;
            }
          }
          
          console.log('Đường dẫn avatar đầy đủ:', fullAvatarUrl);
          setImageUrl(fullAvatarUrl);
        }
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

  // Xử lý trước khi upload ảnh
  const beforeUpload = (file: RcFile) => {
    // Kiểm tra loại file
    const isImage = file.type.startsWith('image/');
    if (!isImage) {
      messageApi.error('Bạn chỉ có thể tải lên file ảnh!');
      return Upload.LIST_IGNORE;
    }
    
    // Kiểm tra kích thước file (giới hạn ở 5MB)
    const isLt5M = file.size / 1024 / 1024 < 5;
    if (!isLt5M) {
      messageApi.error('Ảnh phải có kích thước nhỏ hơn 5MB!');
      return Upload.LIST_IGNORE;
    }
    
    // Tạo URL tạm thời để hiển thị ảnh đại diện
    setImageUrl(URL.createObjectURL(file));
    setImageFile(file);
    
    // Hiển thị thông báo đã chọn file
    messageApi.success(`Đã chọn ảnh: ${file.name}`);
    
    // Return false để ngăn Upload component tự động upload
    return false;
  };

  // Xử lý khi form được submit
  const handleSubmit = async (values: any) => {
    try {
      setSaving(true);
      // Chuyển đổi định dạng ngày
      const formattedValues = {
        ...values,
        birthDate: values.birthDate ? values.birthDate.format('YYYY-MM-DD') : null,
      };
      // Nếu có ảnh mới, gửi kèm FormData
      let updatedUserData;
      if (imageFile) {
        const formData = new FormData();
        formData.append('file', imageFile);
        formData.append('metadata', JSON.stringify(formattedValues));
        // Gọi API trực tiếp qua fetch (hoặc bạn có thể thêm hàm vào userService)
        const token = getAuthToken();
        const response = await fetch('http://localhost:8080/user/update_user_current', {
          method: 'PUT',
          headers: token ? { 'Authorization': `Bearer ${token}` } : {},
          body: formData,
        });
        if (!response.ok) throw new Error('Cập nhật thất bại');
        updatedUserData = await response.json();
      } else {
        updatedUserData = await updateCurrentUserInfo(formattedValues);
      }
      setUserInfo(updatedUserData);
      // Cập nhật URL ảnh từ API response
      if (updatedUserData.avatarUrl) {
        let fullAvatarUrl = updatedUserData.avatarUrl;
        if (updatedUserData.avatarUrl && !updatedUserData.avatarUrl.startsWith('http')) {
          if (updatedUserData.avatarUrl.startsWith('/')) {
            fullAvatarUrl = `http://localhost:8080${updatedUserData.avatarUrl}`;
          } else {
            fullAvatarUrl = `http://localhost:8080/${updatedUserData.avatarUrl}`;
          }
        }
        setImageUrl(fullAvatarUrl);
      }
      setImageFile(null);
      messageApi.success('Thông tin đã được cập nhật thành công');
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
  
  // Custom upload button
  const uploadButton = (
    <div>
      {uploadLoading ? <LoadingOutlined /> : <UploadOutlined />}
      <div style={{ marginTop: 8 }}>Thay đổi ảnh</div>
    </div>
  );

  // Nếu đang tải dữ liệu, hiển thị spinner
  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%', padding: '100px 0' }}>
        <Card style={{ width: 700, borderRadius: 12 }}>
          <Skeleton avatar paragraph={{ rows: 8 }} active />
        </Card>
      </div>
    );
  }
  
  return (
    <div className="user-profile" style={{ maxWidth: 900, margin: '0 auto' }}>
      {contextHolder}
      <Card bordered={false} style={{ borderRadius: 12, boxShadow: '0 2px 8px #f0f1f2', marginBottom: 24 }}>
        <div style={{ display: 'flex', alignItems: 'center', marginBottom: 24 }}>
          <Avatar src={imageUrl} size={96} style={{ border: '2px solid #1890ff', marginRight: 32 }} />
          <div>
            <Title level={3} style={{ margin: 0 }}>{userInfo?.fullName || 'Đang tải...'}</Title>
            <div style={{ color: '#888' }}>{userInfo?.email}</div>
            <div style={{ color: '#888' }}>{userInfo?.workplace}</div>
          </div>
        </div>
        <Divider />
        <Tabs activeKey={activeTab} onChange={setActiveTab} tabPosition="top" style={{ minHeight: '500px' }}>
          <TabPane tab="Thông tin chung" key="general">
            <Form
              form={form}
              layout="vertical"
              initialValues={userInfo || {}}
              onFinish={handleSubmit}
              labelAlign="left"
            >
              <Row gutter={32}>
                <Col span={12}>
                  <Title level={5}>Thông tin cơ bản</Title>
                  <Form.Item name="fullName" label="Họ và tên" rules={[{ required: true, message: 'Vui lòng nhập họ tên!' }]}> <Input placeholder="Họ và tên" /> </Form.Item>
                  <Form.Item name="email" label="Email công việc" rules={[{ type: 'email', message: 'Email không hợp lệ!' }]}> <Input disabled placeholder="Email công việc" /> </Form.Item>
                  <Form.Item name="birthDate" label="Ngày sinh nhật"> <DatePicker style={{ width: '100%' }} format="DD/MM/YYYY" placeholder="DD/MM/YYYY" /> </Form.Item>
                  <Form.Item name="studentCode" label="Mã sinh viên"> <Input placeholder="Mã sinh viên" /> </Form.Item>
                  <Form.Item name="workplace" label="Phòng ban"> <Select placeholder="Chọn phòng ban"><Option value="Hà Nội">Hà Nội</Option><Option value="Hồ Chí Minh">Hồ Chí Minh</Option><Option value="Đà Nẵng">Đà Nẵng</Option></Select> </Form.Item>
                  <Form.Item name="sex" label="Giới tính"> <Select placeholder="Chọn giới tính"><Option value="Nam">Nam</Option><Option value="Nữ">Nữ</Option><Option value="Khác">Khác</Option></Select> </Form.Item>
                  <Form.Item name="numberPhone" label="Số điện thoại"> <Input placeholder="Nhập số điện thoại" /> </Form.Item>
                </Col>
                <Col span={12}>
                  <Title level={5}>Thông tin cá nhân</Title>
                  <Form.Item name="maritalStatus" label="Tình trạng hôn nhân"> <Select placeholder="Chọn tình trạng"><Option value="Độc thân">Độc thân</Option><Option value="Đã kết hôn">Đã kết hôn</Option><Option value="Ly hôn">Ly hôn</Option></Select> </Form.Item>
                  <Form.Item name="nation" label="Dân tộc"> <Input placeholder="Nhập dân tộc" /> </Form.Item>
                  <Form.Item name="religion" label="Tôn giáo"> <Input placeholder="Nhập tôn giáo" /> </Form.Item>
                  <Form.Item name="currentResidence" label="Nơi ở hiện tại"> <Input placeholder="Nhập địa chỉ" /> </Form.Item>
                  <Form.Item name="originalPlace" label="Quê quán"> <Input placeholder="Nhập quê quán" /> </Form.Item>
                  <Form.Item name="interest" label="Sở thích"> <Input placeholder="Nhập sở thích..." /> </Form.Item>
                  <Form.Item name="favoriteColor" label="Màu sắc yêu thích"> <Input placeholder="Nhập màu sắc..." /> </Form.Item>
                  <Form.Item name="favoriteFood" label="Món ăn yêu thích"> <Input placeholder="Nhập món ăn..." /> </Form.Item>
                  <Form.Item label="Avatar">
                    <Upload
                      name="file"
                      listType="picture-card"
                      className="avatar-uploader"
                      showUploadList={false}
                      beforeUpload={beforeUpload}
                      accept="image/*"
                    >
                      {imageUrl ? (
                        <img src={imageUrl} alt="Avatar" style={{ width: 96, height: 96, objectFit: 'cover', borderRadius: '50%' }} />
                      ) : (
                        uploadButton
                      )}
                    </Upload>
                    <div style={{ color: '#888', fontSize: 12 }}>Kích thước tối đa: 5MB. Định dạng: JPG, PNG</div>
                  </Form.Item>
                </Col>
              </Row>
              <div style={{ marginTop: '24px', textAlign: 'right' }}>
                <Button type="primary" htmlType="submit" icon={<SaveOutlined />} loading={saving}>Lưu thay đổi</Button>
              </div>
            </Form>
          </TabPane>
        </Tabs>
      </Card>
    </div>
  );
}