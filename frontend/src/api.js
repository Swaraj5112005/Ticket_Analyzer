import axios from 'axios';

// Always use relative paths for the API - Vite dev server proxy will handle routing
// The proxy is configured in vite.config.js to forward /api/* to localhost:8000
const api = axios.create({
  baseURL: '/api',
  timeout: 30000,
});

// Add response interceptor for better error handling
api.interceptors.response.use(
  response => response,
  error => {
    console.error('API Error:', {
      message: error.message,
      status: error.response?.status,
      data: error.response?.data,
      url: error.config?.url,
      baseURL: error.config?.baseURL,
    });
    return Promise.reject(error);
  }
);

export default api;
