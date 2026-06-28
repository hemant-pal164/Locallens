import axios from 'axios';

// In production (Vercel), VITE_API_URL points to the Render backend.
// In local dev, Vite proxy forwards /api → localhost:5000.
const BASE_URL = import.meta.env.VITE_API_URL
  ? `${import.meta.env.VITE_API_URL}/api`
  : '/api';

const api = axios.create({
  baseURL: BASE_URL,
  headers: { 'Content-Type': 'application/json' },
});

// ─── Request interceptor: attach JWT ─────────────────────────────────────────
api.interceptors.request.use((config) => {
  // Admin routes use admin token
  const isAdmin = config.url?.startsWith('/admin');
  const token = isAdmin
    ? localStorage.getItem('adminToken')
    : localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// ─── Response interceptor: handle 401 ────────────────────────────────────────
api.interceptors.response.use(
  (res) => res,
  async (err) => {
    const original = err.config;
    if (err.response?.status === 401 && !original._retry) {
      original._retry = true;
      const isAdmin = original.url?.startsWith('/admin');
      if (!isAdmin) {
        const refreshToken = localStorage.getItem('refreshToken');
        if (refreshToken) {
          try {
            const { data } = await axios.post('/api/auth/refresh', { refreshToken });
            localStorage.setItem('token', data.token);
            original.headers.Authorization = `Bearer ${data.token}`;
            return api(original);
          } catch (_) {
            localStorage.removeItem('token');
            localStorage.removeItem('refreshToken');
            window.location.href = '/login';
          }
        } else {
          window.location.href = '/login';
        }
      }
    }
    return Promise.reject(err);
  }
);

// ─── Auth ──────────────────────────────────────────────────────────────────────
export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  getMe: () => api.get('/auth/me'),
  forgotPassword: (email) => api.post('/auth/forgot-password', { email }),
  resetPassword: (token, password) => api.post('/auth/reset-password', { token, password }),
};

// ─── Users ────────────────────────────────────────────────────────────────────
export const userAPI = {
  getProfile: () => api.get('/users/me'),
  updateProfile: (formData) => api.put('/users/me', formData, { headers: { 'Content-Type': 'multipart/form-data' } }),
  getPreferences: () => api.get('/users/me/preferences'),
  updatePreferences: (data) => api.put('/users/me/preferences', data),
  getFavorites: (params) => api.get('/users/me/favorites', { params }),
};

// ─── Listings ─────────────────────────────────────────────────────────────────
export const listingAPI = {
  getAll: (params) => api.get('/listings', { params }),
  getOne: (id, params) => api.get(`/listings/${id}`, { params }),
};

// ─── Search ───────────────────────────────────────────────────────────────────
export const searchAPI = {
  search: (params) => api.get('/search', { params }),
  recommendations: (params) => api.get('/search/recommendations', { params }),
};

// ─── Reviews ──────────────────────────────────────────────────────────────────
export const reviewAPI = {
  getForListing: (listingId, params) => api.get(`/listings/${listingId}/reviews`, { params }),
  create: (listingId, data) => api.post(`/listings/${listingId}/reviews`, data),
  update: (id, data) => api.put(`/reviews/${id}`, data),
  delete: (id) => api.delete(`/reviews/${id}`),
};

// ─── Favorites ────────────────────────────────────────────────────────────────
export const favoriteAPI = {
  toggle: (listingId) => api.post('/favorites', { listingId }),
  check: (listingId) => api.get(`/favorites/check/${listingId}`),
};

// ─── Admin ────────────────────────────────────────────────────────────────────
export const adminAPI = {
  login: (data) => api.post('/admin/auth/login', data),
  getMe: () => api.get('/admin/auth/me'),
  getStats: () => api.get('/admin/stats'),
  // Users
  getUsers: (params) => api.get('/admin/users', { params }),
  deleteUser: (id) => api.delete(`/admin/users/${id}`),
  // Listings
  getListings: (params) => api.get('/admin/listings', { params }),
  createListing: (data) => api.post('/admin/listings', data),
  updateListing: (id, data) => api.put(`/admin/listings/${id}`, data),
  deleteListing: (id) => api.delete(`/admin/listings/${id}`),
  uploadListingImage: (id, formData) => api.post(`/admin/listings/${id}/images`, formData, { headers: { 'Content-Type': 'multipart/form-data' } }),
  // Reviews
  getReviews: (params) => api.get('/admin/reviews', { params }),
  deleteReview: (id) => api.delete(`/admin/reviews/${id}`),
  // Categories
  getCategories: () => api.get('/admin/categories'),
  createCategory: (data) => api.post('/admin/categories', data),
  updateCategory: (id, data) => api.put(`/admin/categories/${id}`, data),
  deleteCategory: (id) => api.delete(`/admin/categories/${id}`),
};

export default api;
