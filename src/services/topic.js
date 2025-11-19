import axios from "axios";

const API_BASE = (typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.VITE_API_BASE_URL)
  ? import.meta.env.VITE_API_BASE_URL
  : '/api'; // fallback proxy

function getToken() {
    return (
        localStorage.getItem("accessToken") ||
        localStorage.getItem("token") ||
        sessionStorage.getItem("accessToken") ||
        ""
    );
}

function buildHeaders(bearerToken) {
    const headers = { Accept: "application/json" };
    const token = bearerToken || getToken();
    if (token) headers["Authorization"] = `Bearer ${token}`;
    return headers;
}

/** 📚 Lấy danh sách tất cả topic */
export async function getAllTopics(bearerToken) {
    try {
        const headers = buildHeaders(bearerToken);
        const res = await axios.get(`${API_BASE}/topic-management/topics`, { headers });
        return res.data; // ApiResponse<List<Topic>>
    } catch (err) {
        if (err.response?.data) return err.response.data;
        return { code: -1, message: "Get topics failed", result: [] };
    }
}

/** 🔍 Lấy topic theo ID */
export async function getTopicById(id, bearerToken) {
    try {
        const headers = buildHeaders(bearerToken);
        const res = await axios.get(`${API_BASE}/topic-management/topics/${id}`, { headers });
        return res.data; // ApiResponse<Topic>
    } catch (err) {
        if (err.response?.data) return err.response.data;
        return { code: -1, message: "Get topic failed", result: null };
    }
}

/** ➕ Tạo mới topic */
export async function createTopic(payload, bearerToken) {
    try {
        const headers = buildHeaders(bearerToken);
        const res = await axios.post(`${API_BASE}/topic-management/topics`, payload, { headers });
        return res.data; // ApiResponse<Topic>
    } catch (err) {
        if (err.response?.data) return err.response.data;
        return { code: -1, message: "Create topic failed", result: null };
    }
}

/** ✏️ Cập nhật topic */
export async function updateTopic(id, payload, bearerToken) {
    try {
        const headers = buildHeaders(bearerToken);
        const res = await axios.put(`${API_BASE}/topic-management/topics/${id}`, payload, { headers });
        return res.data; // ApiResponse<Topic>
    } catch (err) {
        if (err.response?.data) return err.response.data;
        return { code: -1, message: "Update topic failed", result: null };
    }
}

/** 🗑️ Xoá topic */
export async function deleteTopic(id, bearerToken) {
    try {
        const headers = buildHeaders(bearerToken);
        const res = await axios.delete(`${API_BASE}/topic-management/topics/${id}`, { headers });
        return res.data; // ApiResponse<String>
    } catch (err) {
        if (err.response?.data) return err.response.data;
        return { code: -1, message: "Delete topic failed", result: null };
    }
}
