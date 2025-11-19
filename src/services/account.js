import axios from "axios";

const API_BASE = (typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.VITE_API_BASE_URL)
  ? import.meta.env.VITE_API_BASE_URL
  : '/api'; // fallback proxy
console.log("Link API hien tai la:", API_BASE);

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

/** 👤 Lấy thông tin tài khoản hiện tại */
export async function getAccountInfo(bearerToken) {
    try {
        const headers = buildHeaders(bearerToken);
        const res = await axios.get(`${API_BASE}/account-management/accounts/current`, { headers });
        return res.data;
    } catch (err) {
        if (err.response?.data) return err.response.data;
        return { code: -1, message: err.message, result: null };
    }
}

/** 🖼️ Upload avatar mới (POST) */
export async function uploadAvatar(file) {
    try {
        const headers = buildHeaders();
        const formData = new FormData();
        formData.append("file", file);
        const res = await axios.post(`${API_BASE}/account-management/accounts/current/avatar`, formData, {
            headers: { ...headers, "Content-Type": "multipart/form-data" },
        });
        return res.data;
    } catch (err) {
        if (err.response?.data) return err.response.data;
        return { code: -1, message: "Upload avatar failed", result: null };
    }
}

/** ✏️ Update avatar (PUT) */
export async function updateAvatar(file) {
    try {
        const headers = buildHeaders();
        const formData = new FormData();
        formData.append("file", file);
        const res = await axios.put(`${API_BASE}/account-management/accounts/current/avatar`, formData, {
            headers: { ...headers, "Content-Type": "multipart/form-data" },
        });
        return res.data;
    } catch (err) {
        if (err.response?.data) return err.response.data;
        return { code: -1, message: "Update avatar failed", result: null };
    }
}

/** 📥 Lấy avatar hiện tại */
export async function getAvatarBlob() {
    try {
        const headers = buildHeaders();
        const res = await axios.get(`${API_BASE}/account-management/accounts/current/avatar`, {
            headers,
            responseType: "blob",
        });
        return res.data;
    } catch (err) {
        console.warn("Không có avatar:", err);
        return null;
    }
}

/** 💰 Lấy số coin hiện tại của user */
export async function getCoin(bearerToken) {
    try {
        const headers = buildHeaders(bearerToken);
        const res = await axios.get(`${API_BASE}/account-management/accounts/current/coin`, { headers });
        return res.data; // backend trả ApiResponse<GetCoinResponse>
    } catch (err) {
        if (err.response?.data) return err.response.data;
        return { code: -1, message: "Get coin failed", result: { coin: 0 } };
    }
}

/** 📝 Cập nhật thông tin tài khoản hiện tại */
export async function updateCurrentAccount(payload, bearerToken) {
    try {
        const headers = buildHeaders(bearerToken);
        const res = await axios.put(`${API_BASE}/account-management/accounts/current`, payload, { headers });
        return res.data; // ApiResponse<UpdateAccountResponse>
    } catch (err) {
        if (err.response?.data) return err.response.data;
        return { code: -1, message: "Update account failed", result: null };
    }
}

/** 🔑 Đổi mật khẩu tài khoản hiện tại */
export async function renewPassword(payload, bearerToken) {
    try {
        const headers = buildHeaders(bearerToken);
        const res = await axios.put(`${API_BASE}/account-management/accounts/current/renew-password`, payload, { headers });
        return res.data; // ApiResponse<Void>
    } catch (err) {
        if (err.response?.data) return err.response.data;
        return { code: -1, message: "Renew password failed", result: null };
    }
}

/** 🚫 Ban tài khoản (chỉ admin, dùng username thay vì id) */
export async function banAccount(username, bearerToken) {
    try {
        const headers = buildHeaders(bearerToken);
        const res = await axios.put(`${API_BASE}/account-management/accounts/${username}/ban`, {}, { headers });
        return res.data; // ApiResponse<Void>
    } catch (err) {
        if (err.response?.data) return err.response.data;
        return { code: -1, message: "Ban account failed", result: null };
    }
}

export async function getAllAccounts(page = 0, size = 10, bearerToken) {
    try {
        const headers = buildHeaders(bearerToken);
        const res = await axios.get(`${API_BASE}/account-management/account`, {
            headers,
            params: { page, size },
        });
        return res.data; // ApiResponse<GetAccountPageResponse>
    } catch (err) {
        console.error("Error in getAllAccounts:", err);
        if (err.response?.data) return err.response.data;
        return {
            code: -1,
            message: "Get all accounts failed",
            result: { content: [] },
        };
    }
}
export async function unbanAccount(username, bearerToken) {
    try {
        const headers = buildHeaders(bearerToken);
        const res = await axios.put(`${API_BASE}/account-management/accounts/${username}/unban`, {}, { headers });
        return res.data; // ApiResponse<Void>
    } catch (err) {
        if (err.response?.data) return err.response.data;
        return { code: -1, message: "Unban account failed", result: null };
    }
}
export async function searchAccountsByUsername(keyword, page = 0, size = 50, bearerToken) {
    if (!keyword?.trim()) {
        return [];
    }
    try {
        const headers = buildHeaders(bearerToken);
        const res = await axios.get(`${API_BASE}/account-management/account`, {
            headers,
            params: { page, size },
        });

        const data = res.data;
        const accounts = data?.result?.content || [];

        const lower = keyword.toLowerCase();
        return accounts.filter(acc =>
            acc.username?.toLowerCase().includes(lower)
        );
    } catch (err) {
        console.error("Error in searchAccountsByUsername:", err);
        return [];
    }
}
export async function getPublicProfile(username, bearerToken) {
    try {
        const headers = buildHeaders(bearerToken);
        const res = await axios.get(
            `${API_BASE}/account-management/accounts/profile/${username}`,
            { headers }
        );
        return res.data;
    } catch (err) {
        console.error("Error getPublicProfile:", err);
        return err.response?.data || null;
    }
}

export async function getUserAvatarBlob(username, bearerToken) {
    try {
        const headers = buildHeaders(bearerToken);
        const res = await axios.get(
            `${API_BASE}/account-management/accounts/${username}/avatar`,
            { headers, responseType: "blob" }
        );
        return res.data;
    } catch (err) {
        console.warn("Không có avatar:", err);
        return null;
    }
}
// ⭐ Lấy điểm tin cậy (trustScore) hiện tại của user
export async function getCurrentTrustScore(bearerToken) {
    try {
        const headers = buildHeaders(bearerToken);

        // ✅ Dùng đúng path giống Swagger: /api/v1/accounts/current/trust-score
        const res = await axios.get(
            `${API_BASE}/api/v1/accounts/current/trust-score`,
            { headers }
        );

        return res.data; // { code, message, result: { accountId, trustScore } }
    } catch (err) {
        console.error("Error getCurrentTrustScore:", err);
        if (err.response?.data) return err.response.data;
        return { code: -1, message: "Get trust score failed", result: null };
    }
}

// ⭐ Tăng điểm tin cậy (Like)
export async function incrementTrustScore(accountId, by = 5, reason = "like_rating", bearerToken) {
    try {
        const headers = buildHeaders(bearerToken);
        headers['Content-Type'] = 'application/json';
        
        const url = `${API_BASE}/api/v1/accounts/${accountId}/trust-score/increment`;
        const res = await axios.patch(url, { by, reason }, { headers });
        return res.data;
    } catch (err) {
        if (err.response?.data) return err.response.data;
        return { code: -1, message: "Increment trust score failed", result: null };
    }
}

// ⭐ Giảm điểm tin cậy (Dislike)
export async function decrementTrustScore(accountId, by = 5, reason = "dislike_rating", bearerToken) {
    try {
        const headers = buildHeaders(bearerToken);
        headers['Content-Type'] = 'application/json';
        
        const url = `${API_BASE}/api/v1/accounts/${accountId}/trust-score/decrement`;
        const res = await axios.patch(url, { by, reason }, { headers });
        return res.data;
    } catch (err) {
        if (err.response?.data) return err.response.data;
        return { code: -1, message: "Decrement trust score failed", result: null };
    }
}