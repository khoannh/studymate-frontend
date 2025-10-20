// login.js
// Small wrapper around the backend /login endpoint.
// Uses Vite env variable VITE_API_BASE_URL if provided, otherwise falls back to localhost:8080

import axios from 'axios';

// Use Vite env variable if provided, otherwise default to localhost:8080
const API_BASE = (typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.VITE_API_BASE_URL)
  ? import.meta.env.VITE_API_BASE_URL
  : 'http://localhost:8080';

/**
 * login - call backend /login endpoint using axios
 * @param {{username: string, password: string}} credentials
 * @returns {Promise<object>} result from backend
 */
export async function login({ username, password }) {
  if (!username || !password) throw new Error('Missing credentials');

  try {
    const res = await axios.post(`${API_BASE}/login`, { username, password }, {
      headers: { 'Content-Type': 'application/json' },
      timeout: 10000,
    });

    // Expect backend response shape: { code, message, result }
    const data = res.data;
    // Return the whole API response so callers can inspect code/message/result
    return data;
  } catch (err) {
    // Normalize axios errors into API-shaped objects so UI can read message/code
    if (err.response && err.response.data) {
      return err.response.data;
    }

    if (err.request) {
      return { code: -1, message: 'No response from server', result: null };
    }

    return { code: -2, message: err.message || 'Login failed', result: null };
  }
}

export default { login };
