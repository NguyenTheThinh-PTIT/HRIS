import React, { useEffect } from 'react';
import { useNavigate, Outlet } from 'react-router-dom';
import MainLayout from '../components/MainLayout';
import { useSelector } from 'react-redux';
import { selectIsAuthenticated } from '../store/authSlice';

export function meta() {
  return [
    { title: "Dashboard | Hệ thống quản lý công việc" },
    { name: "description", content: "Dashboard quản lý công việc" },
  ];
}

export default function Dashboard() {
  const navigate = useNavigate();
  
  // Sử dụng Redux hooks để kiểm tra xác thực
  const isAuth = useSelector(selectIsAuthenticated);
  
  // Kiểm tra xác thực và chuyển hướng nếu chưa đăng nhập
  useEffect(() => {
    if (!isAuth) {
      console.log('User is not authenticated, redirecting to login');
      navigate('/');
    }
  }, [isAuth, navigate]);

  // Nếu chưa xác thực, không hiển thị gì
  if (!isAuth) {
    return null;
  }

  // Nếu đã xác thực, hiển thị layout
  return <MainLayout />;
}