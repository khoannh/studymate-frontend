import axios from 'axios';

// Use Vite env variable if provided, otherwise default to /api proxy
const API_BASE = (typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.VITE_API_BASE_URL)
  ? import.meta.env.VITE_API_BASE_URL
  : '/api'; // fallback proxy

/**
 * register - call backend /register endpoint
 * @param {{username:string,password:string,confirmPassword?:string,email?:string}} payload
 * @returns {Promise<object>} API-shaped response { code, message, result }
 */
export async function register(payload) {
  if (!payload || !payload.username || !payload.password) {
    return { code: -4, message: 'Missing required fields', result: null };
  }

  try {
    const res = await axios.post(`${API_BASE}/register`, payload, {
      headers: { 'Content-Type': 'application/json' },
      timeout: 10000,
    });

    return res.data;
  } catch (err) {
    if (err.response && err.response.data) return err.response.data;
    if (err.request) return { code: -1, message: 'No response from server', result: null };
    return { code: -2, message: err.message || 'Request failed', result: null };
  }
}

export default { register };
