import axios from 'axios';

const API_BASE = (typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.VITE_API_BASE_URL)
  ? import.meta.env.VITE_API_BASE_URL
  : '/api'; // fallback proxy

// 📨 Lấy danh sách tin nhắn của 1 room với phân trang
export const getMessagesByRoom = async (roomId, page = 0, size = 10) => {
  try {
    const res = await axios.get(`${API_BASE}/message-management/messages/${roomId}`, {
      headers: buildAuthHeader(),
      params: { page, size }
    });
    return res.data;
  } catch (err) {
    if (err.response && err.response.data) return err.response.data;
    if (err.request)
      return { code: -1, message: 'No response from server', result: null };
    return { code: -2, message: err.message, result: null };
  }
};

// helper — copy y chang trong room.js
function buildAuthHeader() {
  try {
    const token =
      localStorage.getItem('token') ||
      (() => {
        const u = localStorage.getItem('studymate_user');
        if (!u) return null;
        try {
          return JSON.parse(u).token || JSON.parse(u).accessToken || null;
        } catch {
          return null;
        }
      })();
    return token ? { Authorization: `Bearer ${token}` } : {};
  } catch {
    return {};
  }
}

