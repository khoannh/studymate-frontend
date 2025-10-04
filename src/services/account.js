import axios from 'axios';

if (typeof import.meta === 'undefined' || !import.meta.env || !import.meta.env.VITE_API_BASE_URL) {
  throw new Error('VITE_API_BASE_URL is not defined. Please set it in your .env.local or environment.');
}

const API_BASE = import.meta.env.VITE_API_BASE_URL;

function buildHeaders(bearerToken) {
  const headers = { Accept: 'application/json' };
  if (bearerToken) headers['Authorization'] = `Bearer ${bearerToken}`;
  return headers;
}

/**
 * getCoin - fetch the current logged-in user's coin/token count
 * @param {string} bearerToken optional Bearer token for Authorization header
 * @returns {Promise<object>} normalized API response
 */
export async function getCoin(bearerToken) {
  try {
    const headers = buildHeaders(bearerToken);
    const res = await axios.get(`${API_BASE}/account-management/accounts/current/coin`, { headers, timeout: 8000 });
    return res.data;
  } catch (err) {
    if (err.response && err.response.data) return err.response.data;
    if (err.request) return { code: -1, message: 'No response from server', result: null };
    return { code: -2, message: err.message || 'Request failed', result: null };
  }
}

/**
 * getAccountInfo - fetch the current logged-in user's account info
 * Expects backend endpoint: GET ${API_BASE}/account-management/accounts/current
 * Returns full account object in result
 */
export async function getAccountInfo(bearerToken) {
  try {
    const headers = buildHeaders(bearerToken);
    const res = await axios.get(`${API_BASE}/account-management/accounts/current`, { headers, timeout: 8000 });
    return res.data;
  } catch (err) {
    if (err.response && err.response.data) return err.response.data;
    if (err.request) return { code: -1, message: 'No response from server', result: null };
    return { code: -2, message: err.message || 'Request failed', result: null };
  }
}

// Future account-related APIs (updateProfile, transactions, etc.) can be added here.

export default { getCoin, getAccountInfo };
