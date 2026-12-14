import { createContext, useContext, useState } from 'react';
import api from '../services/api';

const AuthContext = createContext(null);
export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => JSON.parse(localStorage.getItem('civictrack_user') || 'null'));
  const [loading, setLoading] = useState(false);
  const login = async (credentials) => {
    setLoading(true);
    try {
      const { data } = await api.post('/auth/login', credentials);
      localStorage.setItem('civictrack_token', data.token);
      localStorage.setItem('civictrack_user', JSON.stringify(data.user));
      setUser(data.user);
      return data.user;
    } finally { setLoading(false); }
  };
  const register = async (payload) => {
    setLoading(true);
    try {
      const registration = { name: payload.name, email: payload.email, phoneNumber: payload.phoneNumber, password: payload.password };
      const { data } = await api.post('/auth/register', registration);
      localStorage.setItem('civictrack_token', data.token);
      localStorage.setItem('civictrack_user', JSON.stringify(data.user));
      setUser(data.user);
      return data.user;
    } finally { setLoading(false); }
  };
  const logout = async () => {
    try { await api.post('/auth/logout'); } catch {}
    localStorage.removeItem('civictrack_token');
    localStorage.removeItem('civictrack_user');
    setUser(null);
  };
  return <AuthContext.Provider value={{ user, loading, login, register, logout }}>{children}</AuthContext.Provider>;
}
export const useAuth = () => useContext(AuthContext);
