import { useState, useEffect, useRef } from 'react';
import toast from 'react-hot-toast';
import { notesApi } from '../api/notesApi';
import logger from '../utils/logger';
import Quill from 'quill';
import 'quill/dist/quill.snow.css';

export default function NoteEditor({ note, onClose }) {
  const [title, setTitle] = useState(note?.title || '');
  const [tags, setTags] = useState(note?.tags?.join(', ') || '');
  const [loading, setLoading] = useState(false);
  const quillRef = useRef(null);
  const editorRef = useRef(null);

  useEffect(() => {
    if (editorRef.current && !quillRef.current) {
      quillRef.current = new Quill(editorRef.current, {
        theme: 'snow',
        placeholder: 'Write your note here...',
        modules: {
          toolbar: [
            [{ header: [1, 2, 3, false] }],
            ['bold', 'italic', 'underline', 'strike'],
            [{ color: [] }, { background: [] }],
            [{ list: 'ordered' }, { list: 'bullet' }],
            [{ indent: '-1' }, { indent: '+1' }],
            ['blockquote', 'code-block'],
            ['link'],
            ['clean'],
          ],
        },
      });

      if (note?.content) {
        quillRef.current.root.innerHTML = note.content;
      }
    }
  }, []);

  const handleSave = async () => {
    if (!title.trim()) {
      toast.error('Title is required!');
      return;
    }

    const content = quillRef.current?.root.innerHTML || '';
    const tagsArray = tags
      .split(',')
      .map((t) => t.trim())
      .filter((t) => t !== '');

    setLoading(true);
    try {
      if (note?._id) {
        await notesApi.updateNote(note._id, { title, content, tags: tagsArray });
        toast.success('Note updated! ✅');
        logger.info({ noteId: note._id }, 'Note updated from editor');
      } else {
        await notesApi.createNote({ title, content, tags: tagsArray });
        toast.success('Note created! 🎉');
        logger.info('New note created from editor');
      }
      onClose();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save note');
      logger.error({ error: err.message }, 'Failed to save note');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {/* Quill dark theme override */}
      <style>{`
        .ql-toolbar {
          background: #242424 !important;
          border: 1px solid #2a2a2a !important;
          border-bottom: 1px solid #333 !important;
          border-radius: 10px 10px 0 0 !important;
        }
        .ql-container {
          background: #1a1a1a !important;
          border: 1px solid #2a2a2a !important;
          border-top: none !important;
          border-radius: 0 0 10px 10px !important;
          font-size: 1rem !important;
          color: #ffffff !important;
          min-height: 280px !important;
        }
        .ql-editor {
          min-height: 280px !important;
          color: #ffffff !important;
          font-size: 1rem !important;
          line-height: 1.7 !important;
        }
        .ql-editor.ql-blank::before {
          color: #444 !important;
          font-style: normal !important;
        }
        .ql-toolbar .ql-stroke {
          stroke: #888 !important;
        }
        .ql-toolbar .ql-fill {
          fill: #888 !important;
        }
        .ql-toolbar button:hover .ql-stroke {
          stroke: #39ff14 !important;
        }
        .ql-toolbar button:hover .ql-fill {
          fill: #39ff14 !important;
        }
        .ql-toolbar button.ql-active .ql-stroke {
          stroke: #39ff14 !important;
        }
        .ql-toolbar button.ql-active .ql-fill {
          fill: #39ff14 !important;
        }
        .ql-toolbar .ql-picker-label {
          color: #888 !important;
        }
        .ql-toolbar .ql-picker-label:hover {
          color: #39ff14 !important;
        }
        .ql-toolbar .ql-picker-options {
          background: #242424 !important;
          border: 1px solid #2a2a2a !important;
          border-radius: 8px !important;
        }
        .ql-toolbar .ql-picker-item {
          color: #888 !important;
        }
        .ql-toolbar .ql-picker-item:hover {
          color: #39ff14 !important;
        }
        .ql-editor h1, .ql-editor h2, .ql-editor h3 {
          color: #39ff14 !important;
        }
        .ql-editor a {
          color: #39ff14 !important;
        }
        .ql-editor blockquote {
          border-left: 4px solid #39ff14 !important;
          color: #888 !important;
        }
        .ql-editor code, .ql-editor pre {
          background: #242424 !important;
          color: #39ff14 !important;
          border-radius: 6px !important;
        }
      `}</style>

      {/* Overlay */}
      <div
        onClick={onClose}
        style={{
          position: 'fixed',
          inset: 0,
          background: 'rgba(0,0,0,0.85)',
          zIndex: 1000,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '1rem',
        }}
      >
        {/* Modal */}
        <div
          onClick={(e) => e.stopPropagation()}
          style={{
            background: '#1a1a1a',
            border: '1px solid #2a2a2a',
            borderRadius: '16px',
            padding: '2rem',
            width: '100%',
            maxWidth: '720px',
            maxHeight: '90vh',
            overflowY: 'auto',
            position: 'relative',
            boxShadow: '0 0 40px rgba(57,255,20,0.1)',
          }}
        >
          {/* Header */}
          <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: '1.5rem',
          }}>
            <h2 style={{
              color: '#39ff14',
              fontSize: '1.3rem',
              fontWeight: '700',
              textShadow: '0 0 10px #39ff14',
              margin: 0,
            }}>
              {note?._id ? '✏️ Edit Note' : '📝 New Note'}
            </h2>
            <button
              onClick={onClose}
              style={{
                background: 'transparent',
                border: '1px solid #2a2a2a',
                borderRadius: '8px',
                color: '#555',
                cursor: 'pointer',
                padding: '0.4rem 0.8rem',
                fontSize: '1rem',
                transition: 'all 0.2s ease',
              }}
              onMouseEnter={(e) => {
                e.target.style.borderColor = '#ff4444';
                e.target.style.color = '#ff4444';
              }}
              onMouseLeave={(e) => {
                e.target.style.borderColor = '#2a2a2a';
                e.target.style.color = '#555';
              }}
            >
              ✕
            </button>
          </div>

          {/* Title input */}
          <div style={{ marginBottom: '1rem' }}>
            <label style={{
              color: '#888',
              fontSize: '0.85rem',
              display: 'block',
              marginBottom: '0.5rem',
            }}>
              Title *
            </label>
            <input
              type="text"
              placeholder="Note title..."
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              style={{
                width: '100%',
                padding: '0.75rem 1rem',
                background: '#242424',
                border: '1px solid #2a2a2a',
                borderRadius: '8px',
                color: '#fff',
                fontSize: '1rem',
                outline: 'none',
                boxSizing: 'border-box',
                transition: 'border-color 0.3s ease',
              }}
              onFocus={(e) => e.target.style.borderColor = '#39ff14'}
              onBlur={(e) => e.target.style.borderColor = '#2a2a2a'}
            />
          </div>

          {/* Tags input */}
          <div style={{ marginBottom: '1rem' }}>
            <label style={{
              color: '#888',
              fontSize: '0.85rem',
              display: 'block',
              marginBottom: '0.5rem',
            }}>
              Tags (comma separated)
            </label>
            <input
              type="text"
              placeholder="work, personal, ideas..."
              value={tags}
              onChange={(e) => setTags(e.target.value)}
              style={{
                width: '100%',
                padding: '0.75rem 1rem',
                background: '#242424',
                border: '1px solid #2a2a2a',
                borderRadius: '8px',
                color: '#fff',
                fontSize: '1rem',
                outline: 'none',
                boxSizing: 'border-box',
                transition: 'border-color 0.3s ease',
              }}
              onFocus={(e) => e.target.style.borderColor = '#39ff14'}
              onBlur={(e) => e.target.style.borderColor = '#2a2a2a'}
            />
          </div>

          {/* Quill Editor */}
          <div style={{ marginBottom: '1.5rem' }}>
            <label style={{
              color: '#888',
              fontSize: '0.85rem',
              display: 'block',
              marginBottom: '0.5rem',
            }}>
              Content
            </label>
            <div ref={editorRef} />
          </div>

          {/* Action buttons */}
          <div style={{
            display: 'flex',
            gap: '1rem',
            justifyContent: 'flex-end',
          }}>
            <button
              onClick={onClose}
              style={{
                padding: '0.75rem 1.5rem',
                background: 'transparent',
                border: '1px solid #2a2a2a',
                borderRadius: '10px',
                color: '#888',
                cursor: 'pointer',
                fontSize: '0.95rem',
                transition: 'all 0.2s ease',
              }}
              onMouseEnter={(e) => {
                e.target.style.borderColor = '#555';
                e.target.style.color = '#fff';
              }}
              onMouseLeave={(e) => {
                e.target.style.borderColor = '#2a2a2a';
                e.target.style.color = '#888';
              }}
            >
              Cancel
            </button>
            <button
              onClick={handleSave}
              disabled={loading}
              style={{
                padding: '0.75rem 2rem',
                background: loading ? '#2bc410' : '#39ff14',
                color: '#000',
                fontWeight: '700',
                border: 'none',
                borderRadius: '10px',
                cursor: loading ? 'not-allowed' : 'pointer',
                fontSize: '0.95rem',
                boxShadow: '0 0 20px rgba(57,255,20,0.3)',
                transition: 'all 0.3s ease',
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem',
              }}
            >
              {loading ? 'Saving...' : note?._id ? '✅ Update Note' : '🎉 Save Note'}
            </button>
          </div>
        </div>
      </div>
    </>
  );
}