import { apiService } from '~/utils/api';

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
    const response = await apiService.get('/user/display/info_current_user');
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
    const response = await apiService.put('/user/update_user_current', userData);
    return response;
  } catch (error) {
    console.error('Error updating user info:', error);
    throw error;
  }
};

/**
 * Fetch users with optional filtering
 * 
 * @param params Filter parameters for the query
 * @returns Promise with user data
 */
export const fetchUsers = async (params?: Record<string, any>): Promise<any[]> => {
  try {
    // Call real API endpoint to get user data
    const response = await apiService.get('/user/display/all', params);
    return response;
  } catch (error) {
    console.error('Error fetching users:', error);
    throw error; // Re-throw the error for proper handling in UI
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