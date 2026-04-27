import axiosInstance from './axiosInstance';

export const notesApi = {
  getAllNotes: (search = '') =>
    axiosInstance.get(`/notes${search ? `?search=${search}` : ''}`),
  getNoteById: (id) => axiosInstance.get(`/notes/${id}`),
  createNote: (data) => axiosInstance.post('/notes', data),
  updateNote: (id, data) => axiosInstance.put(`/notes/${id}`, data),
  deleteNote: (id) => axiosInstance.delete(`/notes/${id}`),
  togglePin: (id) => axiosInstance.patch(`/notes/${id}/pin`),
};