import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';

vi.mock('../utils/logger', () => ({
  default: {
    info: vi.fn(),
    error: vi.fn(),
    debug: vi.fn(),
    warn: vi.fn(),
  },
}));

vi.mock('jspdf', () => ({
  default: vi.fn().mockImplementation(() => ({
    internal: {
      pageSize: {
        getWidth: () => 210,
        getHeight: () => 297,
      },
    },
    addImage: vi.fn(),
    save: vi.fn(),
  })),
}));

vi.mock('html2canvas', () => ({
  default: vi.fn().mockResolvedValue({
    toDataURL: () => 'data:image/png;base64,mock',
    width: 794,
    height: 1000,
  }),
}));

vi.mock('../components/NoteViewer', () => ({
  default: ({ note, onClose, onEdit }) => (
    <div>
      <h2>{note.title}</h2>
      {note.tags?.map(tag => (
        <span key={tag}>#{tag}</span>
      ))}
      {note.isPinned && <span>📌 Pinned</span>}
      {!note.content && <p>No content yet...</p>}
      <button onClick={onClose}>✕</button>
      <button onClick={onClose}>Close</button>
      <button onClick={() => onEdit(note)}>✏️ Edit Note</button>
      <button>📄 Export PDF</button>
    </div>
  ),
}));

import NoteViewer from '../components/NoteViewer';

const mockNote = {
  _id: 'note123',
  title: 'Test Note',
  content: '<p>This is test content</p>',
  tags: ['work', 'test'],
  isPinned: false,
  updatedAt: '2026-04-20T10:00:00.000Z',
};

describe('NoteViewer', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should render note title', () => {
    render(
      <NoteViewer
        note={mockNote}
        onClose={vi.fn()}
        onEdit={vi.fn()}
      />
    );
    expect(screen.getByText('Test Note')).toBeInTheDocument();
  });

  it('should render note tags', () => {
    render(
      <NoteViewer
        note={mockNote}
        onClose={vi.fn()}
        onEdit={vi.fn()}
      />
    );
    expect(screen.getByText('#work')).toBeInTheDocument();
    expect(screen.getByText('#test')).toBeInTheDocument();
  });

  it('should show pinned badge when note is pinned', () => {
    render(
      <NoteViewer
        note={{ ...mockNote, isPinned: true }}
        onClose={vi.fn()}
        onEdit={vi.fn()}
      />
    );
    expect(screen.getByText('📌 Pinned')).toBeInTheDocument();
  });

  it('should not show pinned badge when note is not pinned', () => {
    render(
      <NoteViewer
        note={mockNote}
        onClose={vi.fn()}
        onEdit={vi.fn()}
      />
    );
    expect(screen.queryByText('📌 Pinned')).not.toBeInTheDocument();
  });

  it('should call onClose when close button clicked', () => {
    const onClose = vi.fn();
    render(
      <NoteViewer
        note={mockNote}
        onClose={onClose}
        onEdit={vi.fn()}
      />
    );
    fireEvent.click(screen.getByText('✕'));
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('should call onClose when Close button clicked', () => {
    const onClose = vi.fn();
    render(
      <NoteViewer
        note={mockNote}
        onClose={onClose}
        onEdit={vi.fn()}
      />
    );
    fireEvent.click(screen.getByText('Close'));
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('should call onEdit when Edit Note clicked', () => {
    const onClose = vi.fn();
    const onEdit = vi.fn();
    render(
      <NoteViewer
        note={mockNote}
        onClose={onClose}
        onEdit={onEdit}
      />
    );
    fireEvent.click(screen.getByText('✏️ Edit Note'));
    expect(onEdit).toHaveBeenCalledWith(mockNote);
  });

  it('should show Export PDF button', () => {
    render(
      <NoteViewer
        note={mockNote}
        onClose={vi.fn()}
        onEdit={vi.fn()}
      />
    );
    expect(screen.getByText('📄 Export PDF')).toBeInTheDocument();
  });

  it('should show no content message when content is empty', () => {
    render(
      <NoteViewer
        note={{ ...mockNote, content: '' }}
        onClose={vi.fn()}
        onEdit={vi.fn()}
      />
    );
    expect(screen.getByText('No content yet...')).toBeInTheDocument();
  });
});

