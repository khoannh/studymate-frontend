// account.js
// Wrapper around backend /account-management endpoints.
// Uses Vite env variable VITE_API_BASE_URL if provided, otherwise defaults to localhost:8080

const API_BASE = (typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.VITE_API_BASE_URL)
    ? import.meta.env.VITE_API_BASE_URL
    : 'http://localhost:8080';

const API_URL = `${API_BASE}/account-management`;

async function handleResponse(res) {
    let json;
    try {
        json = await res.json();
    } catch (e) {
        throw new Error('Invalid JSON response from server');
    }

    if (!res.ok) {
        const msg = (json && json.message) || res.statusText || 'Request failed';
        throw new Error(msg);
    }

    // backend returns ApiResponse { code, message, result }
    return json?.result ?? json;
}

// Get all accounts
export async function getAllAccounts() {
    const res = await fetch(`${API_URL}/accounts`);
    return handleResponse(res);
}

// Get one account by ID
export async function getAccountById(id) {
    if (!id) throw new Error('Missing account id');
    const res = await fetch(`${API_URL}/accounts/${id}`);
    return handleResponse(res);
}

export async function updateCurrentAccount(payload) {
    if (!payload) throw new Error('Missing update payload');
    const token = localStorage.getItem("token");
    const res = await fetch(`${API_URL}/accounts/current`, {
        method: 'PUT',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(payload),
    });
    return handleResponse(res);
}

// Ban account
export async function banAccount(id) {
    if (!id) throw new Error('Missing account id');
    const res = await fetch(`${API_URL}/accounts/${id}/ban`, {
        method: 'PUT',
    });
    return handleResponse(res);
}

// View current account
export async function viewCurrentAccount() {
    const token = localStorage.getItem("token"); // hoặc sessionStorage
    const res = await fetch(`${API_URL}/accounts/current`, {
        headers: {
            'Authorization': `Bearer ${token}`
        }
    });
    return handleResponse(res);
}
// renew pass
export async function renewPassword(payload) {
    if (!payload || !payload.newPassword) throw new Error('Missing new password');
    const token = localStorage.getItem("token");
    const res = await fetch(`${API_URL}/accounts/current/renew-password`, {
        method: 'PUT',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(payload), // { newPassword }
    });
    return handleResponse(res);
}

// Upload avatar
export async function uploadAvatar(file) {
    if (!file) throw new Error('Missing file');
    const formData = new FormData();
    formData.append('file', file);

    const res = await fetch(`${API_URL}/accounts/current/avatar`, {
        method: 'POST',
        body: formData,
    });
    return handleResponse(res);
}

// Get avatar (returns Blob)
export async function getCurrentAvatar() {
    const res = await fetch(`${API_URL}/accounts/current/avatar`);
    if (!res.ok) throw new Error('Failed to fetch avatar');
    return await res.blob();
}

// Update current account

export default {
    getAllAccounts,
    getAccountById,
    updateCurrentAccount,
    banAccount,
    viewCurrentAccount,
    renewPassword,
    uploadAvatar,
    getCurrentAvatar,
};