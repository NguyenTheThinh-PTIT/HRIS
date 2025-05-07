import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  Form, Input, Button, Checkbox,
  Typography, message
} from "antd";
import {
  UserOutlined, LockOutlined
} from "@ant-design/icons";
import { login } from "~/utils/auth";
import ptitLogo from "~/assets/Watermark-TYP.png";
import { useDispatch, useSelector } from 'react-redux';
import { selectIsAuthenticated } from '~/store/authSlice';
import { apiService } from "~/utils/api";
import { setNotifications } from "~/store/notificationSlice";
// import { connectSocket } from "~/services/socketService";

const { Text, Link } = Typography;

/**
 * LoginForm component - Hiển thị form đăng nhập
 * Xử lý xác thực người dùng và điều hướng sau đăng nhập
 */
export default function LoginForm() {
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loginForm] = Form.useForm();
  const [messageApi, contextHolder] = message.useMessage();
  const dispatch = useDispatch();
  // Sử dụng selector từ Redux store
  const isAuthenticated = useSelector(selectIsAuthenticated);

  // Nếu người dùng đã đăng nhập, chuyển hướng đến dashboard
  useEffect(() => {
    if (isAuthenticated) {
      navigate('/dashboard');
    }
  }, [isAuthenticated, navigate]);

  // Handle login submission
  const onLoginFinish = async (values: any) => {
    setError(null);
    setIsLoading(true);

    try {
      // Validate form
      if (!values.username || !values.password) {
        throw new Error("Vui lòng nhập đầy đủ thông tin đăng nhập");
      }

      // Call the login API (sẽ tự động lưu vào Redux store)
      const response = await login(values.username, values.password);
      console.log("Login successful:", response);

      apiService.get("/notification/display").then((responses) => {
        console.log("get all noti", responses);
        dispatch(setNotifications(responses));
      }).catch((error) => {
        console.error("Failed to fetch notifications:", error);
      });
      // connectSocket(response.token);

      // Success message
      messageApi.success("Đăng nhập thành công!");

      // Redux sẽ tự động cập nhật isAuthenticated và useEffect sẽ xử lý việc chuyển hướng
    } catch (err: any) {
      console.error("Login error:", err);
      // Handle specific error for deleted users
      if (err.message === 'USER_DELETED') {
        setError("Tài khoản này đã bị xóa. Vui lòng liên hệ quản trị viên.");
      } else {
        // Handle other errors
        setError(err.message || "Đăng nhập thất bại. Vui lòng thử lại.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="login-container" style={{
      maxWidth: 400,
      width: '100%',
      margin: '0 auto',
      backgroundColor: 'white',
      borderRadius: '8px',
      boxShadow: '0 2px 12px rgba(0,0,0,0.08)'
    }}>
      {contextHolder} {/* For message component */}

      {/* Logo ở giữa trang */}
      <div style={{
        display: 'flex',
        justifyContent: 'center',
        marginTop: '-40px',
        marginBottom: '20px'
      }}>
        <img
          src={ptitLogo}
          alt="Tôi yêu PTIT"
          style={{
            height: '80px',
            filter: 'drop-shadow(0 2px 5px rgba(0,0,0,0.1))'
          }}
        />
      </div>

      <div style={{ textAlign: 'center', marginBottom: '24px' }}>
        <h2 style={{ fontSize: '24px', fontWeight: 'bold', margin: 0 }}>Đăng nhập</h2>
        <p style={{ fontSize: '14px', color: 'rgba(0, 0, 0, 0.45)', marginTop: '8px' }}>
          Chào mừng đến với hệ thống quản lý công việc
        </p>
      </div>

      {error && (
        <div className="login-error" style={{ color: '#ff4d4f', marginBottom: 16, textAlign: 'center' }}>
          {error}
        </div>
      )}

      <Form
        name="login-form"
        form={loginForm}
        initialValues={{ remember: true }}
        onFinish={onLoginFinish}
        layout="vertical"
        size="large"
      >
        <Form.Item
          name="username"
          rules={[{ required: true, message: "Vui lòng nhập tên đăng nhập!" }]}
        >
          <Input
            prefix={<UserOutlined className="site-form-item-icon" />}
            placeholder="Email hoặc tên đăng nhập"
          />
        </Form.Item>

        <Form.Item
          name="password"
          rules={[{ required: true, message: "Vui lòng nhập mật khẩu!" }]}
        >
          <Input.Password
            prefix={<LockOutlined className="site-form-item-icon" />}
            placeholder="Mật khẩu"
          />
        </Form.Item>

        <Form.Item>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Form.Item name="remember" valuePropName="checked" noStyle>
              <Checkbox>Ghi nhớ đăng nhập</Checkbox>
            </Form.Item>
            <Link href="#" className="login-form-forgot">
              Quên mật khẩu?
            </Link>
          </div>
        </Form.Item>

        <Form.Item>
          <Button
            type="primary"
            htmlType="submit"
            className="login-form-button"
            block
            loading={isLoading}
          >
            Đăng nhập
          </Button>
        </Form.Item>
      </Form>

      {/* Footer */}
      <div style={{
        textAlign: 'center',
        fontSize: '12px',
        color: 'rgba(0, 0, 0, 0.45)',
        padding: '16px 0'
      }}>
        <div>Quản lý công việc PTIT</div>
        <div>Copyright ©2023-2025 Produced by PTIT</div>
      </div>
    </div>
  );
}