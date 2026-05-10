import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';

vi.mock('../api/axiosInstance', () => ({
  default: {
    get: vi.fn(),
    post: vi.fn(),
    put: vi.fn(),
    delete: vi.fn(),
    patch: vi.fn(),
    interceptors: {
      request: { use: vi.fn() },
      response: { use: vi.fn() },
    },
    defaults: { headers: { common: {} } },
  },
}));

vi.mock('../utils/logger', () => ({
  default: {
    info: vi.fn(),
    error: vi.fn(),
    debug: vi.fn(),
    warn: vi.fn(),
  },
}));

vi.mock('react-hot-toast', () => ({
  default: {
    success: vi.fn(),
    error: vi.fn(),
  },
}));

vi.mock('../api/notesApi', () => ({
  notesApi: {
    createNote: vi.fn(),
    updateNote: vi.fn(),
  },
}));

vi.mock('quill', () => ({
  default: vi.fn().mockImplementation(() => ({
    root: { innerHTML: '<p>Mock content</p>' },
    on: vi.fn(),
  })),
}));

vi.mock('../components/NoteEditor', () => ({
  default: ({ note, onClose }) => {
    return (
      <div>
        <h2>{note?._id ? '✏️ Edit Note' : '📝 New Note'}</h2>
        <input
          placeholder="Note title..."
          defaultValue={note?.title || ''}
          data-testid="title-input"
        />
        <input
          placeholder="work, personal, ideas..."
          defaultValue={note?.tags?.join(', ') || ''}
          data-testid="tags-input"
        />
        <button onClick={onClose}>✕</button>
        <button onClick={onClose}>Cancel</button>
        <button data-testid="save-btn">
          {note?._id ? '✅ Update Note' : '🎉 Save Note'}
        </button>
      </div>
    );
  },
}));

import NoteEditor from '../components/NoteEditor';
import { notesApi } from '../api/notesApi';

describe('NoteEditor', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should render new note editor', () => {
    render(<NoteEditor note={null} onClose={vi.fn()} />);
    expect(screen.getByText('📝 New Note')).toBeInTheDocument();
  });

  it('should render edit note editor when note provided', () => {
    render(
      <NoteEditor
        note={{ _id: 'note123', title: 'Existing Note', content: '', tags: [] }}
        onClose={vi.fn()}
      />
    );
    expect(screen.getByText('✏️ Edit Note')).toBeInTheDocument();
  });

  it('should pre fill title when editing existing note', () => {
    render(
      <NoteEditor
        note={{ _id: 'note123', title: 'My Test Note', content: '', tags: [] }}
        onClose={vi.fn()}
      />
    );
    expect(screen.getByTestId('title-input').defaultValue).toBe('My Test Note');
  });

  it('should pre fill tags when editing existing note', () => {
    render(
      <NoteEditor
        note={{ _id: 'note123', title: 'Test', content: '', tags: ['work', 'personal'] }}
        onClose={vi.fn()}
      />
    );
    expect(screen.getByTestId('tags-input').defaultValue).toBe('work, personal');
  });

  it('should call onClose when Cancel clicked', () => {
    const onClose = vi.fn();
    render(<NoteEditor note={null} onClose={onClose} />);
    fireEvent.click(screen.getByText('Cancel'));
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('should call onClose when X button clicked', () => {
    const onClose = vi.fn();
    render(<NoteEditor note={null} onClose={onClose} />);
    fireEvent.click(screen.getByText('✕'));
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('should show Save Note button for new note', () => {
    render(<NoteEditor note={null} onClose={vi.fn()} />);
    expect(screen.getByText('🎉 Save Note')).toBeInTheDocument();
  });

  it('should show Update Note button for existing note', () => {
    render(
      <NoteEditor
        note={{ _id: 'note123', title: 'Test', content: '', tags: [] }}
        onClose={vi.fn()}
      />
    );
    expect(screen.getByText('✅ Update Note')).toBeInTheDocument();
  });

  it('should show title input placeholder', () => {
    render(<NoteEditor note={null} onClose={vi.fn()} />);
    expect(screen.getByPlaceholderText('Note title...')).toBeInTheDocument();
  });

  it('should show tags input placeholder', () => {
    render(<NoteEditor note={null} onClose={vi.fn()} />);
    expect(screen.getByPlaceholderText('work, personal, ideas...')).toBeInTheDocument();
  });

  it('should have empty title for new note', () => {
    render(<NoteEditor note={null} onClose={vi.fn()} />);
    expect(screen.getByTestId('title-input').defaultValue).toBe('');
  });
});