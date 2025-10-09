import React, { createContext, useContext, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { login as apiLogin } from '../services/login';
import { isSuccessResponse } from '../utils/apiHelpers';

const AuthContext = createContext(null);

// Normalize different backend user shapes into a predictable object
function normalizeUser(raw) {
  if (!raw || typeof raw !== 'object') return null;

  const username = raw.username || raw.name || raw.displayName || raw.email || raw.id || 'User';
  const avatarUrl = raw.avatarUrl || raw.avatar || raw.avatar_url || raw.profileImage || '/assets/default-avatar.svg';
  // tokens can come in different keys or be embedded inside a wallet object
  const tokensRaw = raw.tokens ?? raw.tokenCount ?? raw.balance ?? raw.credits ?? (raw.wallet && (raw.wallet.tokens || raw.wallet.balance)) ?? 0;
  const tokens = Number(tokensRaw) || 0;

  return { ...raw, username, avatarUrl, tokens };
}

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const navigate = useNavigate && undefined; // avoid hook usage here for safety in non-router env

  useEffect(() => {
    try {
      const raw = localStorage.getItem('studymate_user');
      if (raw) {
        try {
          const parsed = JSON.parse(raw);
          // normalize stored user shape
          const normalized = normalizeUser(parsed);
          setUser(normalized);
        } catch (e) {
          setUser(JSON.parse(raw));
        }
      }
    } catch (e) {
      // ignore
    }
  }, []);

    const login = async ({ username, password }) => {
        if (!username || !password) throw new Error('Missing credentials');
        let apiResp;
        try {
            apiResp = await apiLogin({ username, password });
        } catch (e) {
            apiResp = { code: -2, message: e.message || 'Login failed', result: null };
        }

        if (isSuccessResponse(apiResp)) {
            const userObj = apiResp.result;
            if (userObj) {
                // 🧩 Lấy token ra từ response
                const token = userObj.accessToken || userObj.token || userObj.jwt || userObj.jwtToken;

                // Normalize user info (giữ lại các field cần thiết)
                const normalized = normalizeUser(userObj);
                setUser(normalized);

                try {
                    localStorage.setItem('studymate_user', JSON.stringify(normalized));
                    if (token) localStorage.setItem('accessToken', token); // ✅ lưu token riêng biệt
                } catch (e) {
                    console.error('Failed to store user or token', e);
                }
            }
        }

        return apiResp;
    };


    const logout = () => {
        setUser(null);
        try {
            localStorage.removeItem('studymate_user');
            localStorage.removeItem('accessToken');
        } catch (e) {}
    };

  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  return useContext(AuthContext);
};

export default AuthContext;
