import axios from 'axios';
import { getAuthToken } from './auth';
import { store } from '../store';
import { clearCredentials } from '../store/authSlice';

// Create axios instance with direct connection to backend
const api = axios.create({
  baseURL: 'http://localhost:8080',
  headers: {
    'Accept': 'application/json'
  },
  withCredentials: true, // Bật để hỗ trợ cookie và session
  timeout: 10000, // 10 seconds timeout
});

// Request interceptor
api.interceptors.request.use(
  (config) => {
    // Automatically add token to header if available
    const token = getAuthToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
      console.log('[API] Sending Authorization:', config.headers.Authorization);
    } else {
      console.warn('[API] No token found in getAuthToken()!');
    }
    
    // Chỉ thêm Content-Type nếu không phải là FormData
    if (!config.headers['Content-Type'] && !(config.data instanceof FormData)) {
      config.headers['Content-Type'] = 'application/json';
    }
    
    // Nếu là FormData, để axios tự động thiết lập boundary
    if (config.data instanceof FormData) {
      // Xóa Content-Type để axios tự thiết lập đúng boundary
      delete config.headers['Content-Type'];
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
      console.error('Status code:', error.response.status);

      // Handle 401 (Unauthorized) - token expired
      if (error.response.status === 401) {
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
  postFileWithJsonMetadata: (
    url: string,
    file: File | null,
    metadata: Record<string, any>
  ) => {
    const formData = new FormData();

    if (file) {
      formData.append('file', file);
    }

    const metadataBlob = new Blob(
      [JSON.stringify(metadata)],
      { type: 'application/json' }
    );
    formData.append('metadata', metadataBlob);

    return api.post(url, formData);
  },

  putFormData: (url: string, formData: FormData, params?: any) =>
    api.put(url, formData, { params }),
};