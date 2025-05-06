import { apiService } from '~/utils/api';
import { getAuthToken } from '~/utils/auth';

// Define UserData interface locally in this file
export interface UserData {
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

export interface LoginData {
  email: string;
  password: string;
}

export interface UpdatePasswordData {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}

export interface UpdateRoleData {
  userId: number;
  role: string;
}

export interface UserCreateData {
  fullName: string;
  email: string;
  password: string;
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
}

/**
 * Login user
 * @param loginData Login credentials
 * @returns Promise with login response
 */
export const login = async (loginData: LoginData) => {
  try {
    const response = await apiService.post('/user/login', loginData);
    return response;
  } catch (error) {
    console.error('Error during login:', error);
    throw error;
  }
};

/**
 * Fetch current user information
 * @returns Promise with current user details
 */
export const fetchCurrentUserInfo = async (): Promise<CurrentUserInfo> => {
  try {
    const response = await apiService.get('/user/display/info_current_user');
    return response as unknown as CurrentUserInfo;
  } catch (error) {
    console.error('Error fetching current user info:', error);
    throw error;
  }
};

/**
 * Update current user information
 * @param userData Updated user data
 * @param formData Optional FormData for file upload
 * @returns Promise with updated user information
 */
export const updateCurrentUserInfo = async (userData: Partial<CurrentUserInfo>, formData?: FormData): Promise<CurrentUserInfo> => {
  try {
    let response;
    
    if (formData) {
      // If formData is provided, use it for the request (with file upload)
      response = await apiService.putFormData('/user/update_user_current', formData);
    } else {
      // Otherwise, just send the userData directly
      response = await apiService.put('/user/update_user_current', userData);
    }
    
    return response as unknown as CurrentUserInfo;
  } catch (error) {
    console.error('Error updating user info:', error);
    throw error;
  }
}

/**
 * Update user password
 * @param data Password update data
 * @returns Promise with update status
 */
export const updatePassword = async (data: { oldPassword: string; newPassword: string }) => {
  try {
    const response = await apiService.put('/user/update_password', data);
    return response.data;
  } catch (error) {
    throw error;
  }
};

/**
 * Update user role
 * @param roleData Role update data
 * @returns Promise with update status
 */
export const updateUserRole = async (roleData: UpdateRoleData) => {
  try {
    const response = await apiService.put('/user/update_role', roleData);
    return response;
  } catch (error) {
    console.error('Error updating user role:', error);
    throw error;
  }
};

/**
 * Create a new user
 * @param userData New user data
 * @param avatarFile Optional avatar file
 * @returns Promise with created user details
 */
export const createUser = async (userData: UserCreateData, avatarFile?: File) => {
  try {
    if (avatarFile) {
      const formData = new FormData();
      formData.append('file', avatarFile);
      formData.append('metadata', JSON.stringify(userData));
      const response = await apiService.post('/user/create_user', formData);
      return response;
    } else {
      const response = await apiService.post('/user/create_user', userData);
      return response;
    }
  } catch (error) {
    console.error('Error creating user:', error);
    throw error;
  }
};

/**
 * Delete a user
 * @param userId User ID to delete
 * @returns Promise with deletion status
 */
export const deleteUser = async (userId: number) => {
  try {
    const response = await apiService.put(`/user/delete_user/${userId}`, {});
    return response;
  } catch (error) {
    console.error('Error deleting user:', error);
    throw error;
  }
};

/**
 * Fetch all users
 * @param params Optional filter parameters
 * @returns Promise with users array
 */
export const fetchUsers = async (params?: any) => {
  try {
    if (params) {
      const response = await apiService.get('/user/display/all', { params });
      return response;
    } else {
      const response = await apiService.get('/user/display/all');
      return response;
    }
  } catch (error) {
    console.error('Error fetching users:', error);
    throw error;
  }
};

/**
 * Create users from Excel file
 * @param file Excel file containing user data
 * @returns Promise with creation status
 */
export const createUsersFromExcel = async (file: File) => {
  try {
    const formData = new FormData();
    formData.append('file', file);
    const response = await apiService.post('/user/create_by_excel', formData);
    return response;
  } catch (error) {
    console.error('Error creating users from Excel:', error);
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
 * Fetch user detail by id
 * @param id User ID
 * @returns Promise with user detail
 */
export const fetchUserById = async (id: number) => {
  try {
    const response = await apiService.get(`/user/display/info_by_id/${id}`);
    return response;
  } catch (error) {
    console.error('Error fetching user by id:', error);
    throw error;
  }
};

/**
 * Update user by admin (with avatar)
 * @param userData Updated user data
 * @param avatarFile Optional avatar file
 * @returns Promise with updated user info
 */
export const updateUserByAdmin = async (userData: Partial<CurrentUserInfo>, avatarFile?: File) => {
  try {
    if (avatarFile) {
      const formData = new FormData();
      formData.append('file', avatarFile);
      formData.append('metadata', JSON.stringify(userData));
      const response = await apiService.put('/user/update_user_by_admin', formData);
      return response;
    } else {
      const response = await apiService.put('/user/update_user_by_admin', userData);
      return response;
    }
  } catch (error) {
    console.error('Error updating user by admin:', error);
    throw error;
  }
};