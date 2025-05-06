import React, { useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import UserDetailView from '~/components/UserDetailView';

/**
 * Trang hiển thị chi tiết thông tin nhân sự
 */
const UserDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  
  const handleBack = () => {
    navigate('/dashboard/users');
  };

  // Nếu không có ID, chuyển hướng về trang danh sách
  useEffect(() => {
    if (!id) {
      navigate('/dashboard/users');
    }
    
    // Đảm bảo các event handlers của Sidebar vẫn hoạt động
    const cleanup = () => {
      // Reset các event listeners nếu cần
    };
    
    return cleanup;
  }, [id, navigate]);

  if (!id) {
    return null;
  }

  return <UserDetailView userId={id} onBack={handleBack} />;
};

export default UserDetailPage;