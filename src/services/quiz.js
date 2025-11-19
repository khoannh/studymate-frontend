import axios from "axios";

const API_BASE = (typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.VITE_API_BASE_URL)
  ? import.meta.env.VITE_API_BASE_URL
  : '/api'; // fallback proxy

// ✅ Helper lấy token
function buildAuthHeader() {
  try {
    const token = localStorage.getItem("token") || (() => {
      const u = localStorage.getItem("studymate_user");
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

// ✅ Lấy tất cả quiz set theo room ID
export const getQuizSetsByRoom = async (roomId) => {
  try {
    const res = await axios.get(`${API_BASE}/quiz-management/${roomId}/quizset`, {
      headers: buildAuthHeader(),
    });
    return res.data;
  } catch (err) {
    if (err.response && err.response.data) return err.response.data;
    if (err.request) return { code: -1, message: "No response from server", result: null };
    return { code: -2, message: err.message, result: null };
  }
};

// ✅ Tạo quiz set mới theo room ID
export const createQuizSet = async (roomId, data) => {
  try {
    const res = await axios.post(`${API_BASE}/quiz-management/${roomId}`, data, {
      headers: buildAuthHeader(),
    });
    return res.data;
  } catch (err) {
    if (err.response && err.response.data) return err.response.data;
    if (err.request) return { code: -1, message: "No response from server", result: null };
    return { code: -2, message: err.message, result: null };
  }
};

export const getQuestionsByQuizSet = async (quizSetId) => {
  try {
    const res = await axios.get(`${API_BASE}/quiz-management/${quizSetId}/question`, {
      headers: buildAuthHeader(),
    });
    return res.data;
  } catch (err) {
    if (err.response && err.response.data) return err.response.data;
    if (err.request) return { code: -1, message: "No response from server", result: null };
    return { code: -2, message: err.message, result: null };
  }
};
