// login.js
// Import cái instance 'api' đã cấu hình sẵn ở file api.js
// (Giả sử api.js nằm cùng thư mục hoặc bạn sửa đường dẫn import cho đúng)
import api from './api'; 

/**
 * login - call backend /login endpoint
 * @param {{username: string, password: string}} credentials
 * @returns {Promise<object>} result from backend
 */
export async function login({ username, password }) {
  if (!username || !password) throw new Error('Missing credentials');

  try {
    // SỬA LỖI: Dùng api.post thay vì axios.post
    // URL chỉ cần truyền '/login'.
    // Vì api.js đã có baseURL='/api', nên nó tự ghép thành '/api/login'
    // Vercel Proxy sẽ tự chuyển tiếp sang: http://VPS:8080/api/login
    const res = await api.post('/login', { username, password });

    // Trả về data (đã được axios xử lý JSON)
    return res.data;
    
  } catch (err) {
    // Xử lý lỗi chuẩn xác hơn
    if (err.response && err.response.data) {
      return err.response.data;
    }

    if (err.request) {
      return { code: -1, message: 'Server không phản hồi', result: null };
    }

    return { code: -2, message: err.message || 'Login failed', result: null };
  }
}

export default { login };