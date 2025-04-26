import axios from 'axios';
import { getAuthToken } from './auth';
import { store } from '../store';
import { clearCredentials } from '../store/authSlice';

// Check if code is running in a browser environment
const isBrowser = typeof window !== 'undefined';

// Get the current origin for CORS requests
const origin = isBrowser ? window.location.origin : 'http://localhost:5173';

// Create axios instance with direct connection to backend
const api = axios.create({
  baseURL: 'http://localhost:8080',
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
    'Origin': origin
  },
  withCredentials: false, // Changed to false until backend CORS is properly configured
  timeout: 10000, // 10 seconds timeout
});

// Request interceptor
api.interceptors.request.use(
  (config) => {
    // Automatically add token to header if available
    const token = getAuthToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor
api.interceptors.response.use(
  (response) => {
    // Return data from response
    return response.data;
  },
  (error) => {
    // Error handling
    if (error.response) {
      // Server error (status code not in 2xx range)
      console.error('API Error:', error.response.data);

      // Handle 401 (Unauthorized) - token expired
      if (error.response.status === 401 && isBrowser) {
        // Sử dụng redux thay vì localStorage
        store.dispatch(clearCredentials());
        // Redirect to login page
        window.location.href = '/';
      }
    } else if (error.request) {
      // No response received
      console.error('No response received:', error.request);
    } else {
      // Error setting up request
      console.error('Request error:', error.message);
    }

    return Promise.reject(error);
  }
);

export default api;

// Helper functions for HTTP methods
export const apiService = {
  get: (url: string, params?: any) => api.get(url, { params }),
  post: (url: string, data: any) => api.post(url, data),
  put: (url: string, data: any) => api.put(url, data),
  patch: (url: string, data: any) => api.patch(url, data),
  delete: (url: string) => api.delete(url),

  // Thêm hỗ trợ form-data:
  postFormData: (url: string, formData: FormData, params?: any) =>
    api.post(url, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
      params
    }),

  putFormData: (url: string, formData: FormData, params?: any) =>
    api.put(url, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
      params
    }),

  // ví dụ cho việc upload file
//   const formData = new FormData();
// formData.append('file', selectedFile);
// formData.append('description', 'Tệp nộp bài');

// await apiService.postFormData('/upload', formData, { userId: 123 });

};