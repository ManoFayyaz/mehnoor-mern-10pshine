import axiosInstance from './axiosInstance';
import logger from '../utils/logger';

export const notesApi = {
  getAllNotes: async (search = '') => {
    try {
      logger.info({ search }, 'Fetching notes');
      const res = await axiosInstance.get(`/notes${search ? `?search=${search}` : ''}`);
      logger.info({ count: res.data?.data?.length }, 'Notes fetched successfully');
      return res;
    } catch (err) {
      logger.error({ error: err.response?.data?.message }, 'Failed to fetch notes');
      throw err;
    }
  },

  getNoteById: async (id) => {
    try {
      logger.info({ noteId: id }, 'Fetching note by id');
      const res = await axiosInstance.get(`/notes/${id}`);
      logger.info({ noteId: id }, 'Note fetched successfully');
      return res;
    } catch (err) {
      logger.error({ noteId: id, error: err.response?.data?.message }, 'Failed to fetch note');
      throw err;
    }
  },

  createNote: async (data) => {
    try {
      logger.info({ title: data.title }, 'Creating note');
      const res = await axiosInstance.post('/notes', data);
      logger.info({ noteId: res.data?.data?._id }, 'Note created successfully');
      return res;
    } catch (err) {
      logger.error({ error: err.response?.data?.message }, 'Failed to create note');
      throw err;
    }
  },

  updateNote: async (id, data) => {
    try {
      logger.info({ noteId: id }, 'Updating note');
      const res = await axiosInstance.put(`/notes/${id}`, data);
      logger.info({ noteId: id }, 'Note updated successfully');
      return res;
    } catch (err) {
      logger.error({ noteId: id, error: err.response?.data?.message }, 'Failed to update note');
      throw err;
    }
  },

  deleteNote: async (id) => {
    try {
      logger.info({ noteId: id }, 'Deleting note');
      const res = await axiosInstance.delete(`/notes/${id}`);
      logger.info({ noteId: id }, 'Note deleted successfully');
      return res;
    } catch (err) {
      logger.error({ noteId: id, error: err.response?.data?.message }, 'Failed to delete note');
      throw err;
    }
  },

  togglePin: async (id) => {
    try {
      logger.info({ noteId: id }, 'Toggling pin');
      const res = await axiosInstance.patch(`/notes/${id}/pin`);
      logger.info({ noteId: id }, 'Pin toggled successfully');
      return res;
    } catch (err) {
      logger.error({ noteId: id, error: err.response?.data?.message }, 'Failed to toggle pin');
      throw err;
    }
  },
};