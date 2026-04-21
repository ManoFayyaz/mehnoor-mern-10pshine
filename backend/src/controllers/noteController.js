const noteService = require('../services/noteService');
const logger = require('../config/logger');

const noteController = {
  async getAllNotes(req, res, next) {
    try {
      const { search, page, limit } = req.query;
      const result = await noteService.getAllNotes(req.user.id, {
        search,
        page,
        limit,
      });
      res.status(200).json({
        success: true,
        message: 'Notes fetched successfully',
        data: result.notes,
        pagination: result.pagination,
      });
    } catch (err) {
      next(err);
    }
  },

  async getNoteById(req, res, next) {
    try {
      const note = await noteService.getNoteById(req.params.id, req.user.id);
      res.status(200).json({
        success: true,
        message: 'Note fetched successfully',
        data: note,
      });
    } catch (err) {
      next(err);
    }
  },

  async createNote(req, res, next) {
    try {
      const note = await noteService.createNote(req.body, req.user.id);
      logger.info({ userId: req.user.id, noteId: note._id }, 'Create note controller success');
      res.status(201).json({
        success: true,
        message: 'Note created successfully',
        data: note,
      });
    } catch (err) {
      next(err);
    }
  },

  async updateNote(req, res, next) {
    try {
      const note = await noteService.updateNote(
        req.params.id,
        req.user.id,
        req.body
      );
      logger.info({ userId: req.user.id, noteId: note._id }, 'Update note controller success');
      res.status(200).json({
        success: true,
        message: 'Note updated successfully',
        data: note,
      });
    } catch (err) {
      next(err);
    }
  },

  async deleteNote(req, res, next) {
    try {
      await noteService.deleteNote(req.params.id, req.user.id);
      logger.info({ userId: req.user.id, noteId: req.params.id }, 'Delete note controller success');
      res.status(200).json({
        success: true,
        message: 'Note deleted successfully',
      });
    } catch (err) {
      next(err);
    }
  },

  async togglePin(req, res, next) {
    try {
      const note = await noteService.togglePin(req.params.id, req.user.id);
      res.status(200).json({
        success: true,
        message: `Note ${note.isPinned ? 'pinned' : 'unpinned'} successfully`,
        data: note,
      });
    } catch (err) {
      next(err);
    }
  },
};

module.exports = noteController;