import React, { createContext, useContext, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { login as apiLogin } from "../services/login";
const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const navigate = useNavigate && undefined; // avoid hook usage here for safety in non-router env

  useEffect(() => {
    try {
      const raw = localStorage.getItem('studymate_user');
      if (raw) setUser(JSON.parse(raw));
    } catch (e) {
      // ignore
    }
  }, []);

  // const login = async ({ username, password }) => {
  //   // Simple mock: accept any non-empty username/password
  //   if (!username || !password) throw new Error('Missing credentials');
  //
  //   // Simulate API call
  //   await new Promise((r) => setTimeout(r, 700));
  //
  //   const mockUser = {
  //     username,
  //     avatarUrl: `https://ui-avatars.com/api/?name=${encodeURIComponent(username)}&background=0ea5e9&color=fff&size=64`,
  //     tokens: Math.floor(Math.random() * 500) + 10,
  //   };
  //
  //   setUser(mockUser);
  //   try { localStorage.setItem('studymate_user', JSON.stringify(mockUser)); } catch (e) {}
  //   return mockUser;
  // };
    const login = async ({ username, password }) => {
        const result = await apiLogin({ username, password });
        // result = { username, token, role }

        const userData = {
            username: result.username,
            token: result.token,
            role: result.role,
        };

        setUser(userData);
        localStorage.setItem("studymate_user", JSON.stringify(userData));
        localStorage.setItem("token", result.token); // lưu token riêng
        return userData;
    };

  const logout = () => {
    setUser(null);
    try { localStorage.removeItem('studymate_user'); } catch (e) {}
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
