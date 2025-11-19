import axios from 'axios';

const API_BASE = (typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.VITE_API_BASE_URL)
  ? import.meta.env.VITE_API_BASE_URL
  : '/api'; // fallback proxy


const api = axios.create({
  baseURL: API_BASE,
  headers: { 'Content-Type': 'application/json'
   },
  timeout: 15000,
});

// Request interceptor to attach Authorization header when token exists
api.interceptors.request.use(
  (config) => {
    try {
      const token = localStorage.getItem('token') || localStorage.getItem('accessToken');
      
      // LOGIC SỬA LỖI:
      // Chỉ gắn token nếu có token VÀ đường dẫn KHÔNG PHẢI là login/register
      // (Tránh trường hợp gửi token rác khi đang cố đăng nhập lại)
      const isPublicEndpoint = config.url?.includes('/login') || config.url?.includes('/register');
      
      if (token && !isPublicEndpoint) {
        config.headers = config.headers || {};
        config.headers.Authorization = `Bearer ${token}`;
      }
    } catch (e) {
      // ignore
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Also install the same interceptor on the global axios instance so files that import axios directly work
axios.interceptors.request.use(
  (config) => {
    try {
      const token = localStorage.getItem('token') || localStorage.getItem('accessToken') || sessionStorage.getItem('accessToken');
      if (token) {
        config.headers = config.headers || {};
        config.headers.Authorization = `Bearer ${token}`;
      }
    } catch (e) {
      // ignore
    }
    return config;
  },
  (error) => Promise.reject(error)
);

export default api;
