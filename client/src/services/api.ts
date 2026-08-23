import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  timeout: 15000,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('weathersphere_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Optional: Clear token if invalid
      if (localStorage.getItem('weathersphere_token')) {
        localStorage.removeItem('weathersphere_token');
        localStorage.removeItem('weathersphere_user');
      }
    }
    return Promise.reject(error);
  }
);

export default api;
