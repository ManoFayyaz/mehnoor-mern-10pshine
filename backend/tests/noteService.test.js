const { expect } = require('chai');
const sinon = require('sinon');
const noteService = require('../src/services/noteService');
const Note = require('../src/models/Note');

describe('NoteService', () => {
  afterEach(() => sinon.restore());

  describe('createNote', () => {
    it('should create a note successfully', async () => {
      const mockNote = {
        _id: 'note123',
        title: 'Test Note',
        content: 'Test content',
        user: 'user123',
        tags: [],
        isPinned: false,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      sinon.stub(Note, 'create').resolves(mockNote);

      const note = await noteService.createNote(
        { title: 'Test Note', content: 'Test content' },
        'user123'
      );

      expect(note).to.have.property('_id');
      expect(note.title).to.equal('Test Note');
      expect(note.user).to.equal('user123');
    });
  });

  describe('getAllNotes', () => {
    it('should return all notes for a user', async () => {
      const mockNotes = [
        { _id: 'note1', title: 'Note 1', user: 'user123' },
        { _id: 'note2', title: 'Note 2', user: 'user123' },
      ];

      sinon.stub(Note, 'countDocuments').resolves(2);
      sinon.stub(Note, 'find').returns({
        sort: sinon.stub().returnsThis(),
        skip: sinon.stub().returnsThis(),
        limit: sinon.stub().resolves(mockNotes),
      });

      const result = await noteService.getAllNotes('user123', {});

      expect(result.notes).to.have.lengthOf(2);
      expect(result.pagination.total).to.equal(2);
    });

    it('should search notes by title', async () => {
      const mockNotes = [
        { _id: 'note1', title: 'Lasagna Recipe', user: 'user123' },
      ];

      sinon.stub(Note, 'countDocuments').resolves(1);
      sinon.stub(Note, 'find').returns({
        sort: sinon.stub().returnsThis(),
        skip: sinon.stub().returnsThis(),
        limit: sinon.stub().resolves(mockNotes),
      });

      const result = await noteService.getAllNotes('user123', {
        search: 'Lasagna',
      });

      expect(result.notes).to.have.lengthOf(1);
      expect(result.notes[0].title).to.equal('Lasagna Recipe');
    });
  });

  describe('getNoteById', () => {
    it('should return a note by id', async () => {
      sinon.stub(Note, 'findOne').resolves({
        _id: 'note123',
        title: 'Test Note',
        user: 'user123',
      });

      const note = await noteService.getNoteById('note123', 'user123');
      expect(note).to.have.property('_id');
      expect(note.title).to.equal('Test Note');
    });

    it('should throw 404 if note not found', async () => {
      sinon.stub(Note, 'findOne').resolves(null);

      try {
        await noteService.getNoteById('nonexistent', 'user123');
        expect.fail('Should have thrown an error');
      } catch (err) {
        expect(err.statusCode).to.equal(404);
        expect(err.message).to.equal('Note not found');
      }
    });
  });

  describe('updateNote', () => {
    it('should update a note successfully', async () => {
      sinon.stub(Note, 'findOneAndUpdate').resolves({
        _id: 'note123',
        title: 'Updated Note',
        user: 'user123',
      });

      const note = await noteService.updateNote('note123', 'user123', {
        title: 'Updated Note',
      });

      expect(note.title).to.equal('Updated Note');
    });

    it('should throw 404 if note not found for update', async () => {
      sinon.stub(Note, 'findOneAndUpdate').resolves(null);

      try {
        await noteService.updateNote('nonexistent', 'user123', {
          title: 'Updated',
        });
        expect.fail('Should have thrown an error');
      } catch (err) {
        expect(err.statusCode).to.equal(404);
      }
    });
  });

  describe('deleteNote', () => {
    it('should delete a note successfully', async () => {
      sinon.stub(Note, 'findOneAndDelete').resolves({
        _id: 'note123',
        title: 'Test Note',
      });

      const note = await noteService.deleteNote('note123', 'user123');
      expect(note).to.have.property('_id');
    });

    it('should throw 404 if note not found for delete', async () => {
      sinon.stub(Note, 'findOneAndDelete').resolves(null);

      try {
        await noteService.deleteNote('nonexistent', 'user123');
        expect.fail('Should have thrown an error');
      } catch (err) {
        expect(err.statusCode).to.equal(404);
      }
    });
  });

  describe('togglePin', () => {
    it('should toggle pin status of a note', async () => {
      const mockNote = {
        _id: 'note123',
        isPinned: false,
        save: sinon.stub().resolves(),
      };

      sinon.stub(Note, 'findOne').resolves(mockNote);

      const note = await noteService.togglePin('note123', 'user123');
      expect(note.isPinned).to.equal(true);
    });
  });
});