const Note = require('../models/Note');
const { AppError } = require('../middleware/errorHandler');
const logger = require('../config/logger');

const noteService = {
  async getAllNotes(userId, { search, page = 1, limit = 10 }) {
    const query = { user: userId };

    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { content: { $regex: search, $options: 'i' } },
      ];
    }

    const skip = (page - 1) * limit;
    const total = await Note.countDocuments(query);
    const notes = await Note.find(query)
      .sort({ isPinned: -1, updatedAt: -1 })
      .skip(skip)
      .limit(Number(limit));

    logger.info({ userId, count: notes.length }, 'Notes fetched');

    return {
      notes,
      pagination: {
        total,
        page: Number(page),
        limit: Number(limit),
        totalPages: Math.ceil(total / limit),
      },
    };
  },

  async getNoteById(noteId, userId) {
    const note = await Note.findOne({ _id: noteId, user: userId });
    if (!note) {
      throw new AppError('Note not found', 404);
    }
    logger.info({ noteId, userId }, 'Note fetched by id');
    return note;
  },

  async createNote({ title, content, tags, isPinned }, userId) {
    const note = await Note.create({
      title,
      content,
      tags,
      isPinned,
      user: userId,
    });
    logger.info({ noteId: note._id, userId }, 'Note created');
    return note;
  },

  async updateNote(noteId, userId, updates) {
    const note = await Note.findOneAndUpdate(
      { _id: noteId, user: userId },
      { ...updates, updatedAt: Date.now() },
      { new: true, runValidators: true }
    );
    if (!note) {
      throw new AppError('Note not found', 404);
    }
    logger.info({ noteId, userId }, 'Note updated');
    return note;
  },

  async deleteNote(noteId, userId) {
    const note = await Note.findOneAndDelete({ _id: noteId, user: userId });
    if (!note) {
      throw new AppError('Note not found', 404);
    }
    logger.info({ noteId, userId }, 'Note deleted');
    return note;
  },

  async togglePin(noteId, userId) {
    const note = await Note.findOne({ _id: noteId, user: userId });
    if (!note) {
      throw new AppError('Note not found', 404);
    }
    note.isPinned = !note.isPinned;
    await note.save();
    logger.info({ noteId, userId, isPinned: note.isPinned }, 'Note pin toggled');
    return note;
  },
};

module.exports = noteService;