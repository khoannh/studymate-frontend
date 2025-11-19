import axios from "axios";

const BASE_URL = "http://localhost:8080/api/packages"; // backend URL cố định

export async function getAllPackages() {
    try {
        const res = await axios.get(BASE_URL);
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
