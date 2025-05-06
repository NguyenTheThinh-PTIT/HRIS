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
  roles: string[]; // Thêm trường roles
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
    
    // Check if user is marked as deleted (isDelete = 1)
    if (response && response.isDelete === 1) {
      throw new Error('USER_DELETED');
    }
    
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
    console.log('Update current user with data:', userData);
    
    // Xử lý khi có file (ảnh đại diện)
    if (formData && formData.has('file')) {
      // Sử dụng POST thay vì PUT vì backend có thể không hỗ trợ FormData với PUT
      const fileFormData = new FormData();
      fileFormData.append('file', formData.get('file') as File);
      // Gọi API riêng để cập nhật ảnh đại diện nếu có
      try {
        // Thử sử dụng API riêng cho việc cập nhật avatar nếu có
        await apiService.post('/user/upload_avatar', fileFormData);
        console.log('Avatar updated successfully');
      } catch (avatarError) {
        console.error('Error updating avatar:', avatarError);
        // Tiếp tục cập nhật thông tin người dùng ngay cả khi cập nhật avatar thất bại
      }
    }

    // Format dữ liệu người dùng để đảm bảo định dạng đúng
    const formattedUserData = { ...userData };
    
    // Xử lý định dạng ngày tháng
    if (formattedUserData.birthDate) {
      if (typeof formattedUserData.birthDate === 'object' && formattedUserData.birthDate.format) {
        // Nếu là đối tượng dayjs
        formattedUserData.birthDate = formattedUserData.birthDate.format('YYYY-MM-DD');
      } else if (typeof formattedUserData.birthDate !== 'string') {
        // Nếu không phải là chuỗi
        formattedUserData.birthDate = String(formattedUserData.birthDate);
      }
    }
    
    // Gọi API cập nhật thông tin người dùng (không bao gồm ảnh đại diện)
    const response = await apiService.put('/user/update_user_current', formattedUserData);
    console.log('User info update response:', response);
    
    // Lấy lại thông tin người dùng mới nhất từ API GET để đảm bảo đồng bộ
    const updatedUserInfo = await fetchCurrentUserInfo();
    return updatedUserInfo;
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
export const deleteUser = async (userId: number | string) => {
  try {
    // Call API to mark user as deleted (isDelete=1)
    const response = await apiService.put(`/user/delete_user/${userId}`, {});
    
    // If the API doesn't automatically update team memberships, we would need
    // to handle that here by updating all teams where this user is a member
    // to change their status to "Leave"
    
    // For example, if needed:
    // await apiService.put(`/team/update_member_status_by_user/${userId}`, { status: 'Leave' });
    
    return response;
  } catch (error) {
    console.error('Error deleting user:', error);
    throw error;
  }
};

/**
 * Fetch all users
 * @param params Optional filter parameters
 * @param includeDeleted Whether to include users marked as deleted (isDelete=1) in the final results.
 *                      Default is true - to include all users regardless of isDelete status
 * @returns Promise with users array
 */
export const fetchUsers = async (params?: any, includeDeleted: boolean = true) => {
  try {
    let response;
    if (params) {
      response = await apiService.get('/user/display/all', { params });
    } else {
      response = await apiService.get('/user/display/all');
    }
    
    // Nếu includeDeleted = false thì lọc người dùng bị xóa, mặc định là lấy tất cả
    if (!includeDeleted && Array.isArray(response)) {
      return response.filter(user => user.isDelete !== 1);
    }
    
    return response;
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