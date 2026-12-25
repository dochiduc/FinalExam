import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Thay bằng IPv4 LAN máy tính (VD: http://192.168.1.25:5000/api) hoặc URL HTTPS backend (VD: https://ten-app.onrender.com/api)
export const API_BASE_URL = 'https://waste-collect-web.onrender.com/api';

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 12000,
  headers: {
    'Content-Type': 'application/json',
  },
});

apiClient.interceptors.request.use(
  async (config) => {
    const token = await AsyncStorage.getItem('wc_mobile_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (!error.response) {
      return Promise.reject(
        new Error('Mất kết nối mạng hoặc không thể kết nối tới máy chủ Backend. Vui lòng kiểm tra lại.')
      );
    }
    const message = error.response.data?.message || `Lỗi máy chủ (${error.response.status})`;
    return Promise.reject(new Error(message));
  }
);

export const authService = {
  login: (email, password) => apiClient.post('/auth/login', { email, password }),
  register: (payload) => apiClient.post('/auth/register', payload),
  getProfile: () => apiClient.get('/auth/profile'),
};

export const pointService = {
  getAll: (params = {}) => apiClient.get('/points', { params }),
};

export const requestService = {
  getAll: (params = {}) => apiClient.get('/requests', { params }),
  create: (payload) => apiClient.post('/requests', payload),
  update: (id, payload) => apiClient.put(`/requests/${id}`, payload),
  remove: (id) => apiClient.delete(`/requests/${id}`),
};

export const recordService = {
  confirmCollect: (payload) => apiClient.post('/records', payload),
  getAll: () => apiClient.get('/records'),
};

export default apiClient;
