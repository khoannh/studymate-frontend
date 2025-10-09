import axios from "axios";
const BASE_URL = "http://localhost:8080/api/packages"; // sửa lại nếu backend khác port

export async function getAllPackages() {
    try {
        const res = await axios.get(BASE_URL);
        return res.data;
    } catch (err) {
        console.error("Error fetching packages:", err);
        throw err;
    }
}
