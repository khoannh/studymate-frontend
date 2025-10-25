import axios from "axios";

const API_BASE = import.meta.env.VITE_API_BASE_URL;

function getToken() {
    return (
        localStorage.getItem("accessToken") ||
        localStorage.getItem("token") ||
        sessionStorage.getItem("accessToken") ||
        ""
    );
}

function buildHeaders(bearerToken, isMultipart = false) {
    const headers = { Accept: "application/json" };
    if (isMultipart) headers["Content-Type"] = "multipart/form-data";

    const token = bearerToken || getToken();
    if (token) headers["Authorization"] = `Bearer ${token}`;
    return headers;
}

/** 📋 Lấy danh sách report */
export async function getAllReports(bearerToken) {
    try {
        const headers = buildHeaders(bearerToken);
        const res = await axios.get(`${API_BASE}/report-management/reports`, { headers });
        console.log("📩 [getAllReports] Response:", res.data);
        return res.data;
    } catch (err) {
        console.error("❌ [getAllReports] Error:", err);
        if (err.response?.data) return err.response.data;
        return { code: -1, message: "Get reports failed", result: [] };
    }
}

/** 🔍 Lấy report theo ID */
export async function getReportById(id, bearerToken) {
    try {
        const headers = buildHeaders(bearerToken);
        const res = await axios.get(`${API_BASE}/report-management/reports/${id}`, { headers });
        return res.data;
    } catch (err) {
        if (err.response?.data) return err.response.data;
        return { code: -1, message: "Get report failed", result: null };
    }
}

/** 📝 Tạo report mới */
export async function createReport(reportedUsername, content, evidenceFile, bearerToken) {
    try {
        const headers = buildHeaders(bearerToken, true);
        const formData = new FormData();
        formData.append("reportedUsername", reportedUsername);
        formData.append("content", content);
        if (evidenceFile) formData.append("evidence", evidenceFile);

        const res = await axios.post(`${API_BASE}/report-management/reports`, formData, { headers });
        return res.data;
    } catch (err) {
        if (err.response?.data) return err.response.data;
        return { code: -1, message: "Create report failed", result: null };
    }
}

/** 🗑️ Xóa report */
export async function deleteReport(id, bearerToken) {
    try {
        const headers = buildHeaders(bearerToken);
        const res = await axios.delete(`${API_BASE}/report-management/reports/${id}`, { headers });
        return res.data;
    } catch (err) {
        if (err.response?.data) return err.response.data;
        return { code: -1, message: "Delete report failed", result: null };
    }
}

/** ⚙️ Cập nhật report */
export async function updateReport(id, updateData, bearerToken) {
    try {
        const headers = buildHeaders(bearerToken);
        const body = {};

        if (updateData.content) body.content = updateData.content;
        if (updateData.status) body.status = updateData.status;

        const res = await axios.put(`${API_BASE}/report-management/reports/${id}`, body, { headers });
        return res.data;
    } catch (err) {
        if (err.response?.data) return err.response.data;
        return { code: -1, message: "Update report failed", result: null };
    }
}
