import React, { useEffect } from 'react';
import { useNavigate, Outlet } from 'react-router-dom';
import MainLayout from '../components/MainLayout';
import { useDispatch, useSelector } from 'react-redux';
import { clearCredentials, selectIsAuthenticated } from '../store/authSlice';
import { isTokenExpired } from '~/utils/checktokenexpired';
import { connectSocket } from '~/services/socketService';

export function meta() {
  return [
    { title: "Dashboard | Hệ thống quản lý công việc" },
    { name: "description", content: "Dashboard quản lý công việc" },
  ];
}

export default function Dashboard() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const isAuth = useSelector(selectIsAuthenticated);
  
  // Kiểm tra xác thực và chuyển hướng nếu chưa đăng nhập
  useEffect(() => {
    if (!isAuth) {
      console.log('User is not authenticated, redirecting to login');
      navigate('/');
      return;
    }

    const root = localStorage.getItem('persist:root');
    if (root) {
      try {
        const persistRoot = JSON.parse(root);
        const authState = JSON.parse(persistRoot.auth);
        const token = authState?.token;
        if (!token || isTokenExpired(token)) {
          dispatch(clearCredentials());
          navigate('/');
        }
        connectSocket(token);
      } catch (err) {
        dispatch(clearCredentials());
        navigate('/');
      }
    }

  }, [isAuth, navigate, dispatch]);

  // Nếu chưa xác thực, không hiển thị gì
  if (!isAuth) {
    return null;
  }


  // Nếu đã xác thực, hiển thị layout
  return <MainLayout />;
}