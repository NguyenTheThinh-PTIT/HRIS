import { apiService } from '~/utils/api';
import { getAuthToken } from '~/utils/auth';

// Define UserData interface locally in this file
interface UserData {
  key: string;
  id: string;
  name: string;
  department: string;
  position: string;
  email: string;
  phone: string;
  joinDate: string;
  status: string;
}

// Interface cho thông tin chi tiết người dùng hiện tại
export interface CurrentUserInfo {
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
 * Fetch current user information from API
 * @returns Promise with current user detailed information
 */
export const fetchCurrentUserInfo = async (): Promise<CurrentUserInfo> => {
  try {
    // Gọi API để lấy thông tin người dùng
    console.log('Đang gọi API lấy thông tin người dùng...');
    const response = await apiService.get('/user/display/info_current_user');
    console.log('Thông tin người dùng từ API:', response);
    return response;
  } catch (error) {
    console.error('Error fetching current user info:', error);
    throw error;
  }
};

/**
 * Update current user information
 * @param userData Updated user data
 * @returns Promise with updated user information
 */
export const updateCurrentUserInfo = async (userData: Partial<CurrentUserInfo>): Promise<CurrentUserInfo> => {
  try {
    console.log('Đang cập nhật thông tin người dùng:', userData);
    const response = await apiService.put('/user/update_user_current', userData);
    console.log('Kết quả cập nhật:', response);
    return response;
  } catch (error) {
    console.error('Error updating user info:', error);
    throw error;
  }
};

/**
 * Update current user information with avatar
 * @param userData Updated user data
 * @param avatarFile Optional avatar file
 * @returns Promise with updated user information
 */
export const updateUserWithAvatar = async (
  userData: Partial<CurrentUserInfo>,
  avatarFile?: File
): Promise<CurrentUserInfo> => {
  try {
    // If no avatar file, use regular update
    if (!avatarFile) {
      return await updateCurrentUserInfo(userData);
    }
    
    // Create form data for multipart request
    const formData = new FormData();
    
    // Add the avatar file with the key "file"
    formData.append('file', avatarFile);
    
    // Add metadata dưới dạng JSON string
    const metadata = JSON.stringify(userData);
    formData.append('metadata', metadata);
    
    console.log('Đang gửi yêu cầu cập nhật thông tin người dùng với avatar...');
    console.log('File:', avatarFile.name, avatarFile.type, avatarFile.size);
    console.log('Metadata:', metadata);
    
    // Sử dụng XMLHttpRequest để gửi yêu cầu multipart/form-data
    return new Promise((resolve, reject) => {
      const xhr = new XMLHttpRequest();
      xhr.open('PUT', 'http://localhost:8080/user/update_user_current', true);
      
      // Thêm header xác thực 
      const token = getAuthToken();
      if (token) {
        xhr.setRequestHeader('Authorization', `Bearer ${token}`);
      }
      
      // Xử lý sự kiện hoàn thành
      xhr.onload = function() {
        if (xhr.status >= 200 && xhr.status < 300) {
          try {
            const response = JSON.parse(xhr.responseText);
            console.log('Cập nhật thành công, dữ liệu trả về:', response);
            resolve(response);
          } catch (e) {
            console.error('Lỗi parse JSON:', e);
            reject(new Error('Lỗi parse JSON response'));
          }
        } else {
          console.error('Lỗi API:', xhr.status, xhr.statusText, xhr.responseText);
          reject(new Error(`HTTP Error: ${xhr.status}`));
        }
      };
      
      // Xử lý lỗi kết nối
      xhr.onerror = function() {
        console.error('Lỗi kết nối mạng');
        reject(new Error('Lỗi kết nối mạng'));
      };
      
      // Gửi form data
      xhr.send(formData);
    });
  } catch (error) {
    console.error('Error updating user info with avatar:', error);
    throw error;
  }
};

/**
 * Fetch users with optional filtering
 * 
 * @param params Filter parameters for the query
 * @returns Promise with user data
 */
export const fetchUsers = async (params?: any) => {
  try {
    console.log('Fetching users with params:', params);
    const response = await apiService.get('/user/display/all', { params });
    return response;
  } catch (error) {
    console.error('Error fetching users:', error);
    throw error;
  }
};

/**
 * Transform backend user data to the format expected by the frontend
 */
const mapBackendUsersToUserData = (backendUsers: any[]): UserData[] => {
  if (!Array.isArray(backendUsers)) {
    console.warn('Invalid backend user data format', backendUsers);
    return [];
  }
  
  return backendUsers.map((user, index) => ({
    key: user.id?.toString() || String(index),
    id: user.id?.toString().padStart(6, '0') || String(index),
    name: user.fullName || 'Không có tên',
    department: user.workplace || 'Chưa phân công',
    position: 'Quản lý', // Giá trị mặc định
    email: user.email || '',
    phone: user.numberPhone || '',
    joinDate: '12/10/2008', // Giá trị mặc định
    status: user.status || 'Đang làm việc',
  }));
};

/**
 * Update user data
 * 
 * @param id User ID
 * @param data Updated user data
 * @returns Promise with success status
 */
export const updateUser = async (id: string, data: Partial<UserData>) => {
  return await apiService.put(`/user/${id}`, data);
};

/**
 * Create a new user
 * 
 * @param data New user data
 * @returns Promise with success status and new user ID
 */
export const createUser = async (data: Omit<UserData, 'key' | 'id'>) => {
  return await apiService.post('/user', data);
};

/**
 * Delete a user (soft delete)
 * @param userId User ID to delete
 * @returns Promise with deletion status
 */
export const deleteUser = async (userId: string) => {
  try {
    const response = await apiService.delete(`/user/delete/${userId}`);
    return response;
  } catch (error) {
    console.error('Error deleting user:', error);
    throw error;
  }
};