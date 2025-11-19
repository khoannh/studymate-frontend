import axios from 'axios';

const API_BASE = (typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.VITE_API_BASE_URL)
  ? import.meta.env.VITE_API_BASE_URL
  : '/api'; // fallback proxy

export const getRooms = async ({ page = 0, size = 9 } = {}) => {
  try {
    const res = await axios.get(`${API_BASE}/room-management/rooms`, { params: { page, size }, headers: buildAuthHeader() });
    return res.data;
  } catch (err) {
    if (err.response && err.response.data) return err.response.data;
    if (err.request) return { code: -1, message: 'No response from server', result: null };
    return { code: -2, message: err.message, result: null };
  }
};

// --- added functions ---
export const getRoomById = async (roomId) => {
  try {
    const res = await axios.get(`${API_BASE}/room-management/rooms/${roomId}`, { headers: buildAuthHeader() });
    return res.data;
  } catch (err) {
    if (err.response && err.response.data) return err.response.data;
    if (err.request) return { code: -1, message: 'No response from server', result: null };
    return { code: -2, message: err.message, result: null };
  }
};

export const joinRoom = async (roomId, roomPassword = null) => {
  try {
    const res = await axios.post(`${API_BASE}/room-management/room/${roomId}/join`, roomPassword  ? { roomPassword  } : {}, { headers: buildAuthHeader() });
    return res.data;
  } catch (err) {
    if (err.response && err.response.data) return err.response.data;
    if (err.request) return { code: -1, message: 'No response from server', result: null };
    return { code: -2, message: err.message, result: null };
  }
};

export const getMyRooms = async ({ page = 0, size = 9 } = {}) => {
  try {
    const res = await axios.get(`${API_BASE}/room-management/my-rooms`, {
      params: { page, size },
      headers: buildAuthHeader(),
    });
    return res.data;
  } catch (err) {
    if (err.response && err.response.data) return err.response.data;
    if (err.request) return { code: -1, message: 'No response from server', result: null };
    return { code: -2, message: err.message, result: null };
  }
};

export const leaveRoom = async (roomId) => {
  try {
    const res = await axios.post(`${API_BASE}/room-management/room/${roomId}/leave`, {}, {
      headers: buildAuthHeader(),
    });
    return res.data;
  } catch (err) {
    if (err.response && err.response.data) return err.response.data;
    if (err.request) return { code: -1, message: 'No response from server', result: null };
    return { code: -2, message: err.message, result: null };
  }
};

export const createRoom = async (roomData) => {
  try {
    const res = await axios.post(
      `${API_BASE}/room-management/room`,
      roomData,
      { headers: buildAuthHeader() }
    );
    return res.data;
  } catch (err) {
    if (err.response && err.response.data) return err.response.data;
    if (err.request) return { code: -1, message: 'No response from server', result: null };
    return { code: -2, message: err.message, result: null };
  }
};
// ✅ Lấy danh sách thành viên trong phòng (phân trang)
export const getMembersByRoom = async (roomId, { pageNumber = 0, pageSize = 5 } = {}) => {
  try {
    const res = await axios.get(`${API_BASE}/room-management/room/${roomId}/members`, {
      params: { pageNumber, pageSize },
      headers: buildAuthHeader(),
    });
    return res.data;
  } catch (err) {
    if (err.response && err.response.data) return err.response.data;
    if (err.request) return { code: -1, message: 'No response from server', result: null };
    return { code: -2, message: err.message, result: null };
  }
};

// ✅ Kick thành viên ra khỏi phòng
export const kickMember = async (roomId, memberId) => {
  try {
    const res = await axios.post(
      `${API_BASE}/room-management/room/${roomId}/kick`,
      { memberID: memberId },
      { headers: buildAuthHeader() }
    );
    return res.data;
  } catch (err) {
    if (err.response && err.response.data) return err.response.data;
    if (err.request)
      return { code: -1, message: "No response from server", result: null };
    return { code: -2, message: err.message, result: null };
  }
};

// ✅ Cập nhật trạng thái phòng (vô hiệu hóa/kích hoạt)
export const updateRoomStatus = async (roomId, isActive) => {
  try {
    const res = await axios.put(
      `${API_BASE}/room-management/room/${roomId}/status`,
      null,
      { 
        params: { isActive },
        headers: buildAuthHeader() 
      }
    );
    return res.data;
  } catch (err) {
    if (err.response && err.response.data) return err.response.data;
    if (err.request)
      return { code: -1, message: "No response from server", result: null };
    return { code: -2, message: err.message, result: null };
  }
};





// helper to attach token if present in localStorage
function buildAuthHeader() {
  try {
    const token = localStorage.getItem('token') || (() => {
      const u = localStorage.getItem('studymate_user');
      if (!u) return null;
      try { return JSON.parse(u).token || JSON.parse(u).accessToken || null; } catch { return null; }
    })();
    return token ? { Authorization: `Bearer ${token}` } : {};
  } catch {
    return {};
  }
}

