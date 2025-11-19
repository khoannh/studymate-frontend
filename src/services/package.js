import axios from "axios";

const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080';

export async function getAllPackages() {
    try {
        const res = await axios.get(`${API_BASE}/api/packages`);
        return res.data;
    } catch (err) {
        console.error("❌ Error fetching packages:", err);
        throw err;
    }
}

export async function createPackage(data) {
    try {
        const res = await axios.post(BASE_URL, data);
        return res.data;
    } catch (err) {
        console.error("❌ Error creating package:", err);
        throw err;
    }
}

export async function updatePackage(id, data) {
    try {
        const res = await axios.put(`${BASE_URL}/${id}`, data);
        return res.data;
    } catch (err) {
        console.error("❌ Error updating package:", err);
        throw err;
    }
}

export async function deletePackage(id) {
    try {
        const res = await axios.delete(`${BASE_URL}/${id}`);
        return res.data;
    } catch (err) {
        console.error("❌ Error deleting package:", err);
        throw err;
    }
}
