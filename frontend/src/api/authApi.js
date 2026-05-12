import axiosInstance from './axiosInstance';
import logger from '../utils/logger';

export const authApi = {
  register: async (data) => {
    try {
      logger.info({ email: data.email }, 'Register attempt');
      const res = await axiosInstance.post('/auth/register', data);
      logger.info({ email: data.email }, 'Register success');
      return res;
    } catch (err) {
      logger.error({ 
        error: err.response?.data?.message,
        status: err.response?.status 
      }, 'Register failed');
      throw err;
    }
  },

  login: async (data) => {
    try {
      logger.info({ identifier: data.email || data.username }, 'Login attempt');
      const res = await axiosInstance.post('/auth/login', data);
      logger.info({ userId: res.data?.data?.user?.id }, 'Login success');
      return res;
    } catch (err) {
      logger.error({
        error: err.response?.data?.message,
        status: err.response?.status
      }, 'Login failed');
      throw err;
    }
  },

  getProfile: async () => {
    try {
      logger.info('Profile fetch attempt');
      const res = await axiosInstance.get('/auth/profile');
      logger.info({ userId: res.data?.data?.id }, 'Profile fetch success');
      return res;
    } catch (err) {
      logger.error({
        error: err.response?.data?.message,
        status: err.response?.status
      }, 'Profile fetch failed');
      throw err;
    }
  },

  logout: async () => {
    try {
      logger.info('Logout attempt');
      const res = await axiosInstance.post('/auth/logout');
      logger.info('Logout success');
      return res;
    } catch (err) {
      logger.error({
        error: err.response?.data?.message
      }, 'Logout failed');
      throw err;
    }
  },

  updateProfile: async (data) => {
    try {
      logger.info('Profile update attempt');
      const res = await axiosInstance.put('/auth/profile', data);
      logger.info('Profile updated successfully');
      return res;
    } catch (err) {
      logger.error({ error: err.response?.data?.message }, 'Profile update failed');
      throw err;
    }
  },

  deleteAccount: async () => {
    try {
      logger.info('Delete account attempt');
      const res = await axiosInstance.delete('/auth/profile');
      logger.info('Account deleted successfully');
      return res;
    } catch (err) {
      logger.error({ error: err.response?.data?.message }, 'Delete account failed');
      throw err;
    }
  },
};