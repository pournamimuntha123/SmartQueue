import axios from 'axios';

// Requests to /api are proxied to http://localhost:8081 by Vite
const api = axios.create({
  baseURL: '',
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000,
});

// Automatically attach Bearer token if logged in
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('smartqueue_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Clear expired/invalid sessions automatically on 401
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const url = error.config?.url || '';
    if (status === 401 && !url.includes('/api/auth/login') && !url.includes('/api/auth/register')) {
      localStorage.removeItem('smartqueue_token');
      localStorage.removeItem('smartqueue_user');
      localStorage.removeItem('smartqueue_current_token');
      window.dispatchEvent(new Event('smartqueue:unauthorized'));
    }
    return Promise.reject(error);
  }
);

// Auth API
export const loginUser = (email, password) =>
  api.post('/api/auth/login', { email, password });

export const registerUser = (userData) =>
  api.post('/api/auth/register', userData);

export const getCurrentUser = () =>
  api.get('/api/auth/me');

export const logoutUser = () =>
  api.post('/api/auth/logout');

// Users API
export const getUserById = (id) =>
  api.get(`/api/users/${id}`);

// Services API
export const getActiveServices = () =>
  api.get('/api/services');

export const getAllServicesAdmin = () =>
  api.get('/api/services/all');

export const getServiceById = (id) =>
  api.get(`/api/services/${id}`);

export const createService = (serviceData) =>
  api.post('/api/services', serviceData);

export const updateService = (id, serviceData) =>
  api.put(`/api/services/${id}`, serviceData);

export const toggleServiceStatus = (id) =>
  api.patch(`/api/services/${id}/toggle`);

// Tokens API
export const generateToken = (serviceId, userId) =>
  api.post('/api/tokens', userId ? { serviceId, userId } : { serviceId });

export const getMyTokens = () =>
  api.get('/api/tokens/my');

export const getWaitingTokens = (serviceId) =>
  api.get(`/api/tokens/waiting/${serviceId}`);

export const getCurrentlyServing = (serviceId) =>
  api.get(`/api/tokens/serving/${serviceId}`);

export const getTokenPosition = (tokenId) =>
  api.get(`/api/tokens/${tokenId}/position`);

export const getTokenDetails = (tokenId) =>
  api.get(`/api/tokens/${tokenId}`);

export const callNextCustomer = (serviceId) =>
  api.post(`/api/tokens/call/${serviceId}`);

export const markTokenServed = (tokenId) =>
  api.put(`/api/tokens/${tokenId}/serve`);

export const cancelToken = (tokenId) =>
  api.put(`/api/tokens/${tokenId}/cancel`);

// Admin API
export const getAdminStats = () =>
  api.get('/api/admin/stats');

export const getAdminUsers = () =>
  api.get('/api/admin/users');

export const createAdminUser = (userData) =>
  api.post('/api/admin/users', userData);

export default api;
