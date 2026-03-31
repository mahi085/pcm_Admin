import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
});

// If the hosting environment uses a different backend host/port or production URL, use .env in pcm_Admin:
// VITE_API_BASE_URL=http://localhost:5000/api


// Add token and content type to request headers
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('admin_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  if (config.data instanceof FormData) {
    config.headers['Content-Type'] = 'multipart/form-data';
  } else {
    config.headers['Content-Type'] = 'application/json';
  }
  return config;
});

// Handle response errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('admin_token');
      localStorage.removeItem('admin_user');
      window.location.href = '/';
    }
    return Promise.reject(error);
  }
);

export const authAPI = {
  login: (email, password) => api.post('/auth/login', { email, password }),
  signup: (name, email, password, confirmPassword) =>
    api.post('/auth/signup', { name, email, password, confirmPassword }),
  verifyToken: () => api.get('/auth/verify'),
};

export const adminAPI = {
  createProduct: (payload) => api.post('/admin/products', payload),
  getProducts: () => api.get('/admin/products'),
  updateProduct: (id, payload) => api.put(`/admin/products/${id}`, payload),
  deleteProduct: (id) => api.delete(`/admin/products/${id}`),

  createGallery: (payload) => api.post('/admin/gallery', payload),
  getGallery: () => api.get('/admin/gallery'),
  updateGallery: (id, payload) => api.put(`/admin/gallery/${id}`, payload),
  deleteGallery: (id) => api.delete(`/admin/gallery/${id}`),

  createTeam: (payload) => api.post('/admin/team', payload),
  getTeam: () => api.get('/admin/team'),
  updateTeam: (id, payload) => api.put(`/admin/team/${id}`, payload),
  deleteTeam: (id) => api.delete(`/admin/team/${id}`),

  // blog
  createBlog: (payload) => api.post('/admin/blogs', payload),
  getBlogs: () => api.get('/admin/blogs'),
  getBlogById: (id) => api.get(`/admin/blogs/${id}`),
  updateBlog: (id, payload) => api.put(`/admin/blogs/${id}`, payload),
  deleteBlog: (id) => api.delete(`/admin/blogs/${id}`),

  // hero
  getHero: () => api.get('/admin/hero'),
  saveHero: (payload) => api.post('/admin/hero', payload),

  // testimonials
  createTestimonial: (payload) => api.post('/admin/testimonials', payload),
  getTestimonials: () => api.get('/admin/testimonials'),
  deleteTestimonial: (id) => api.delete(`/admin/testimonials/${id}`),
};

export default api;
