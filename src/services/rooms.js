import axios from 'axios';

// Read base URL from Vite env
const API_BASE = (typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.VITE_API_BASE_URL) ? import.meta.env.VITE_API_BASE_URL : '';

export async function getRooms(params = { page: 0, size: 9 }) {
	if (!API_BASE) {
		return { code: -3, message: 'VITE_API_BASE_URL is not set. Please define it in .env.local', result: null };
	}

	try {
			// attach Authorization header if token is available in localStorage
			let headers = { Accept: 'application/json' };
			try {
				const token = localStorage.getItem('token');
				if (token) headers.Authorization = `Bearer ${token}`;
				else {
					const raw = localStorage.getItem('studymate_user');
					if (raw) {
						const user = JSON.parse(raw);
						const t = user && (user.token || user.accessToken || user.authToken);
						if (t) headers.Authorization = `Bearer ${t}`;
					}
				}
			} catch (e) {
				// ignore localStorage parse errors
			}

			const res = await axios.get(`${API_BASE}/room-management/rooms`, { params, timeout: 10000, headers });
		return res.data;
	} catch (err) {
			if (err.response) {
				if (err.response.data) return err.response.data;
				return { code: err.response.status, message: err.response.statusText || 'Request failed', result: null };
			}
		if (err.request) return { code: -1, message: 'No response from server', result: null };
		return { code: -2, message: err.message || 'Request failed', result: null };
	}
}

export default { getRooms };
