import axios from 'axios';

const api = axios.create({ baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8080/api' });
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('civictrack_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});
api.interceptors.response.use((response) => response, (error) => {
  if (error.response?.status === 401 && !error.config?.url?.includes('/auth/login') && !error.config?.url?.includes('/auth/register')) {
    localStorage.removeItem('civictrack_token');
    localStorage.removeItem('civictrack_user');
  }
  return Promise.reject(error);
});
export default api;
