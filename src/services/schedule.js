// src/services/schedule.js
import axios from "axios";

const API_BASE = (typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.VITE_API_BASE_URL)
  ? import.meta.env.VITE_API_BASE_URL
  : '/api'; // fallback proxy

function buildAuthHeader() {
  try {
    const token =
      localStorage.getItem("token") ||
      (() => {
        const u = localStorage.getItem("studymate_user");
        if (!u) return null;
        try {
          return (
            JSON.parse(u).token || JSON.parse(u).accessToken || null
          );
        } catch {
          return null;
        }
      })();
    return token ? { Authorization: `Bearer ${token}` } : {};
  } catch {
    return {};
  }
}

// 🟢 Lấy danh sách lịch học của phòng
export const getSchedulesByRoom = async (roomId, { pageNumber = 0, pageSize = 4 } = {}) => {
  try {
    const res = await axios.get(
      `${API_BASE}/schedule-management/schedule/${roomId}`,
      {
        params: { pageNumber, pageSize },
        headers: buildAuthHeader(),
      }
    );
    return res.data;
  } catch (err) {
    if (err.response?.data) return err.response.data;
    if (err.request)
      return { code: -1, message: "No response from server", result: null };
    return { code: -2, message: err.message, result: null };
  }
};

// 🟢 Tạo mới lịch học
export const createSchedule = async (roomId, scheduleData) => {
  try {
    const res = await axios.post(
      `${API_BASE}/schedule-management/schedule/${roomId}`,
      scheduleData,
      { headers: buildAuthHeader() }
    );
    return res.data;
  } catch (err) {
    if (err.response?.data) return err.response.data;
    if (err.request)
      return { code: -1, message: "No response from server", result: null };
    return { code: -2, message: err.message, result: null };
  }
};
