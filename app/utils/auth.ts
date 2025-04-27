// Authentication utility functions
import axios from 'axios';
import { store } from '../store';
import { setCredentials, clearCredentials } from '../store/authSlice';
import { selectAuthToken, selectCurrentUser, selectIsAuthenticated } from '../store/authSlice';
import { apiService } from './api';

// Base URL for API calls - direct connection to backend
const API_BASE_URL = 'http://localhost:8080';

// Check if code is running in a browser environment
const isBrowser = typeof window !== 'undefined';

// Get the current origin for CORS requests
const origin = isBrowser ? window.location.origin : 'http://localhost:5173';

// Create an axios instance for authentication
const authAxios = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
    'Origin': origin
  },
  withCredentials: false, // Changed to false to match api.ts configuration
  timeout: 10000 // 10 second timeout - helps fail faster if server is unreachable
});

/**
 * Login user
 * @param username Username or email
 * @param password User password
 * @returns Promise with authentication result
 */
export async function login(username: string, password: string) {
  try {
    const response = await authAxios.post('/user/login', { 
      username, 
      password 
    });
    
    // Kiểm tra và xử lý token
    if (response.data && response.data.token) {
      authAxios.defaults.headers.common['Authorization'] = `Bearer ${response.data.token}`;
      const currentUser = await authAxios.get('user/display/info_current_user');
      console.log('Current user:', currentUser.data);
      // Lưu vào Redux store thay vì localStorage
      store.dispatch(setCredentials({
        user: currentUser.data,
        token: response.data.token
      }));
      
      // Trả về kết quả cho người gọi
      return {
        token: response.data.token,
        user: currentUser.data
      };
    } else {
      throw new Error('Token không được tìm thấy trong phản hồi');
    }
  } catch (error) {
    console.error('Login error:', error);
    
    // Handle Axios errors properly
    if (axios.isAxiosError(error)) {
      if (error.response) {
        // The request was made and the server responded with a status code
        // that falls out of the range of 2xx
        throw new Error(error.response.data?.message || `Đăng nhập thất bại: ${error.response.status}`);
      } else if (error.request) {
        // The request was made but no response was received
        throw new Error('Không nhận được phản hồi từ máy chủ. Vui lòng kiểm tra kết nối mạng của bạn.');
      } else {
        // Something happened in setting up the request that triggered an Error
        throw new Error(`Lỗi khi thiết lập yêu cầu: ${error.message}`);
      }
    }
    
    // For non-axios errors, just rethrow
    throw error;
  }
}

/**
 * Extract user data from JWT token
 * @param token JWT token
 * @returns User object
 */
function extractUserFromJWT(token: string): any {
  try {
    // JWT token is split by dots into three parts
    const base64Url = token.split('.')[1]; // Get the payload part
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const jsonPayload = decodeURIComponent(
      atob(base64).split('').map(c => {
        return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
      }).join('')
    );
    
    // Parse the payload to get user data
    const payload = JSON.parse(jsonPayload);
    
    // Extract user information based on your JWT structure
    // This might need to be adjusted based on your actual JWT payload structure
    return {
      id: payload.id || payload.sub,
      username: payload.username || payload.preferred_username,
      fullName: payload.name || payload.fullName,
      email: payload.email,
      role: payload.role || payload.roles?.[0]
    };
  } catch (e) {
    console.error('Error parsing JWT:', e);
    return {};
  }
}

/**
 * Check if user is authenticated
 * @returns Boolean indicating authentication status
 */
export function isAuthenticated(): boolean {
  // Sử dụng Redux store thay vì localStorage
  return selectIsAuthenticated(store.getState());
}

/**
 * Get current user information
 * @returns The user object or null
 */
export function getCurrentUser(): any {
  // Lấy từ Redux store thay vì localStorage
  return selectCurrentUser(store.getState());
}

/**
 * Logout user
 */
export function logout(): void {
  // Xóa thông tin trong Redux store
  store.dispatch(clearCredentials());
}

/**
 * Get authentication token
 * @returns The authentication token or null
 */
export function getAuthToken(): string | null {
  // Lấy từ Redux store thay vì localStorage
  return selectAuthToken(store.getState());
}