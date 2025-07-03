import api from '~/utils/api';
import { API_URL } from '~/config';

export interface User {
  id: number;
  username: string;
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
  roles: string[];
  userTeamEntities: any[];
}

export interface CreateUserRequest {
  fullName: string;
  email: string;
  studentCode?: string;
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

export interface UpdateUserRequest {
  id?: number;
  fullName: string;
  email: string;
  studentCode?: string;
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

export interface UpdateRoleDTO {
  userId: number;
  roles: string[];
}

export interface UpdatePasswordDTO {
  oldPassword: string;
  newPassword1: string;
  newPassword2: string;
}

const userService = {
  // Get current user info
  getCurrentUser: async () => {
    return await api.get(`/user/display/info_current_user`);
  },

  // Get user by ID
  getUserById: async (id: number) => {
    const res = await api.get(`/user/display/info_by_id/${id}`);
    if (res && res.data) return res.data;
    return res;
  },

  // Get all users
  getAllUsers: async () => {
    return await api.get(`/user/display/all`);
  },

  // Create new user
  createUser: async (data: CreateUserRequest, avatar?: File) => {
    const formData = new FormData();
    formData.append(
      'metadata',
      new Blob([JSON.stringify(data)], { type: 'application/json' })
    );
    if (avatar) {
      formData.append('file', avatar);
    }
    return await api.post(`/user/create_user`, formData);
  },

  // Update user (admin)
  updateUser: async (data: UpdateUserRequest, avatar?: File) => {
    console.log('userService.updateUser called with:', { data, avatar });
    const formData = new FormData();
    // formData.append('metadata', JSON.stringify(data));
    if (avatar) {
      formData.append('file', avatar);
    }
    const metadataObj = JSON.stringify(data)
    const metadataBlob = new Blob(
        [metadataObj],
        { type: "application/json" }
    );
    formData.append("metadata", metadataBlob);
    
    for (let pair of formData.entries()) {
      console.log('[FormData]', pair[0], pair[1]);
    }
    console.log('Sending request to:', `/user/update_user_by_admin`);
    const response = await api.put(`/user/update_user_by_admin`, formData);
    console.log('Update response:', response);
    return response;
  },

  // Update current user
  updateCurrentUser: async (data: UpdateUserRequest, avatar?: File) => {
    const formData = new FormData();
    const { id, ...dataWithoutId } = data;
    const metadataBlob = new Blob([
      JSON.stringify(dataWithoutId)
    ], { type: 'application/json' });
    formData.append('metadata', metadataBlob);
    if (avatar) {
      formData.append('file', avatar);
    }
    return await api.put(`/user/update_user_current`, formData);
  },
  // Update user password
  updatePassword: async (data: UpdatePasswordDTO) => {
    try {
      console.log('Updating password with data:', JSON.stringify(data));
      return await api.put('/user/update_password', data);
    } catch (error) {
      console.error('Error updating password:', error);
      throw error;
    }
  },
  // Delete user
  deleteUser: async (id: number) => {
    // Using the correct endpoint format: /user/delete_user/{id}
    const response = await api.put(`/user/delete_user/${id}`);
    // Check isDelete status in the response
    return response;
  },

  // Update user role
  updateRole: async (data: UpdateRoleDTO) => {
    return await api.put(`/user/update_role`, data);
  },
};

export default userService;