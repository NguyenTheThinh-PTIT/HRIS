import React, { useEffect } from 'react';
import UserList from '~/components/UserList';
import { useSelector } from 'react-redux';
import { selectIsAuthenticated } from '~/store/authSlice';
import { useNavigate } from 'react-router-dom';

/**
 * Users Page - Hiển thị và quản lý danh sách người dùng trong hệ thống
 * Thiết kế theo mẫu Figma
 */
export default function UsersPage() {
  const navigate = useNavigate();
  const isAuth = useSelector(selectIsAuthenticated);

  // Kiểm tra xác thực và chuyển hướng nếu chưa đăng nhập
  useEffect(() => {
    if (!isAuth) {
      navigate('/');
    }
  }, [isAuth, navigate]);

  // Nếu chưa xác thực, không hiển thị gì
  if (!isAuth) {
    return null;
  }

  // Hiển thị trang danh sách nhân sự theo thiết kế Figma
  return <UserList />;
}