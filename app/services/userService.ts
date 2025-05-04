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
    console.log('Updating user with data:', userData);
    
    // If no avatar file, use regular update
    if (!avatarFile) {
      return await updateCurrentUserInfo(userData);
    }
    
    // Create form data for multipart request
    const formData = new FormData();
    
    // Add the avatar file with the key "file"
    formData.append('file', avatarFile);
    
    // Prepare clean data object with only the fields that should be sent to the API
    const cleanUserData = {
      fullName: userData.fullName || '',
      email: userData.email || '',
      birthDate: userData.birthDate || '',
      sex: userData.sex || '',
      numberPhone: userData.numberPhone || '',
      workplace: userData.workplace || '',
      maritalStatus: userData.maritalStatus || '',
      nation: userData.nation || '',
      religion: userData.religion || '',
      originalPlace: userData.originalPlace || '',
      currentResidence: userData.currentResidence || '',
      interest: userData.interest || '',
      favoriteColor: userData.favoriteColor || '',
      favoriteFood: userData.favoriteFood || ''
    };
    
    // Add metadata as JSON string
    const metadata = JSON.stringify(cleanUserData);
    formData.append('metadata', metadata);
    
    console.log('Sending avatar update request with metadata:', metadata);
    console.log('File details:', avatarFile.name, avatarFile.type, avatarFile.size);
    
    // Using XMLHttpRequest for multipart/form-data
    return new Promise((resolve, reject) => {
      const xhr = new XMLHttpRequest();
      xhr.open('PUT', 'http://localhost:8080/user/update_user_current', true);
      
      // Add authentication header
      const token = getAuthToken();
      if (token) {
        xhr.setRequestHeader('Authorization', `Bearer ${token}`);
      }
      
      // Setup response handlers
      xhr.onreadystatechange = function() {
        if (xhr.readyState === 4) {
          console.log('Response headers:', xhr.getAllResponseHeaders());
          console.log('Response status:', xhr.status);
          
          if (xhr.responseText) {
            console.log('Response text:', xhr.responseText.substring(0, 200) + 
                        (xhr.responseText.length > 200 ? '...' : ''));
          }
        }
      };
      
      xhr.onload = function() {
        if (xhr.status >= 200 && xhr.status < 300) {
          try {
            // First try to parse as JSON
            if (xhr.responseText && xhr.responseText.trim()) {
              const response = JSON.parse(xhr.responseText);
              console.log('Update successful, returned data:', response);
              resolve(response);
            } else {
              // If empty response but successful status, fetch updated user info
              console.log('Empty response with successful status, fetching current user info');
              fetchCurrentUserInfo().then(resolve).catch(reject);
            }
          } catch (e) {
            console.error('Error parsing JSON response:', e);
            
            // If can't parse JSON but request was successful, fetch fresh data
            console.log('Could not parse response, fetching fresh user data');
            fetchCurrentUserInfo().then(resolve).catch(reject);
          }
        } else {
          console.error('API Error:', xhr.status, xhr.statusText);
          console.error('Response:', xhr.responseText);
          reject(new Error(`HTTP Error: ${xhr.status}, ${xhr.statusText}`));
        }
      };
      
      xhr.onerror = function() {
        console.error('Network connection error');
        reject(new Error('Network connection error'));
      };
      
      xhr.timeout = 30000; // 30 seconds timeout
      xhr.ontimeout = function() {
        console.error('Request timed out');
        reject(new Error('Request timed out, please try again'));
      };
      
      // Send the form data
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