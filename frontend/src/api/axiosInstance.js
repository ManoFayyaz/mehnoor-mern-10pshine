import axios from 'axios';
import logger from '../utils/logger';

const axiosInstance = axios.create({
  baseURL: 'http://localhost:5000/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

axiosInstance.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    logger.debug({ 
      method: config.method?.toUpperCase(), 
      url: config.url 
    }, 'API Request');
    return config;
  },
  (error) => {
    logger.error({ error: error.message }, 'Request interceptor error');
    return Promise.reject(error);
  }
);

axiosInstance.interceptors.response.use(
  (response) => {
    logger.debug({ 
      status: response.status, 
      url: response.config.url 
    }, 'API Response');
    return response;
  },
  (error) => {
    logger.error({ 
      status: error.response?.status,
      url: error.config?.url,
      message: error.response?.data?.message 
    }, 'API Error');

    const isAuthRoute = error.config?.url?.includes('/auth/login') ||
                        error.config?.url?.includes('/auth/register');

    if (error.response?.status === 401 && !isAuthRoute) {
      // Only redirect if token expired (not on login/register)
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/';
    }

    // Always reject so catch block in authApi shows toast
    return Promise.reject(error);
  }
);

export default axiosInstance;