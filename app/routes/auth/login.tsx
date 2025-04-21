import React from "react";
import LoginForm from "~/components/LoginForm";
import { ConfigProvider } from 'antd';
import "~/styles/login.css";

export function meta() {
  return [
    { title: "Đăng nhập | Hệ thống quản lý công việc" },
    { name: "description", content: "Đăng nhập vào hệ thống quản lý công việc" },
  ];
}

export default function Login() {
  return (
    <div className="login-page">
      <ConfigProvider
        theme={{
          token: {
            colorPrimary: '#1890ff',
            borderRadius: 6,
          },
        }}
      >
        <LoginForm />
      </ConfigProvider>
    </div>
  );
}