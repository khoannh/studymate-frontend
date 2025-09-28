// login.js
// Small wrapper around the backend /login endpoint.
// Uses Vite env variable VITE_API_BASE_URL if provided, otherwise falls back to localhost:8080

const API_BASE = (typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.VITE_API_BASE_URL)
  ? import.meta.env.VITE_API_BASE_URL
  : 'http://localhost:8080';

export async function login({ username, password }) {
  if (!username || !password) throw new Error('Missing credentials');

  const res = await fetch(`${API_BASE}/login`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ username, password }),
  });

  let json;
  try {
    json = await res.json();
  } catch (e) {
    throw new Error('Invalid JSON response from server');
  }

  if (!res.ok) {
    // backend returns ApiResponse { code, message, result }
    const msg = (json && json.message) || res.statusText || 'Login failed';
    throw new Error(msg);
  }

  const result = json && (json.result || json);
  if (!result) throw new Error(json?.message || 'Empty login response');

  // expected result: { username, token, role: [...] }
  return result;
}

export default { login };
