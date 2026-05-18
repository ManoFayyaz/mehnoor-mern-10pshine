import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { notesApi } from '../api/notesApi';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import logger from '../utils/logger';
import NoteEditor from '../components/NoteEditor';
import NoteViewer from '../components/NoteViewer';
import {
  Search,
  Plus,
  Pin,
  PinOff,
  Pencil,
  Trash2,
  LogOut,
  User,
  FileText,
  StickyNote,
} from 'lucide-react';

export default function Dashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');
  const [editingNote, setEditingNote] = useState(null);
  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [viewingNote, setViewingNote] = useState(null);

  const { data, isLoading, isError } = useQuery({
    queryKey: ['notes', search],
    queryFn: async () => {
      const res = await notesApi.getAllNotes(search);
      return res.data.data;
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => notesApi.deleteNote(id),
    onSuccess: () => {
      queryClient.invalidateQueries(['notes']);
      toast.success('Note deleted!');
      logger.info('Note deleted successfully');
    },
    onError: (err) => {
      toast.error(err.response?.data?.message || 'Failed to delete note');
      logger.error({ error: err.message }, 'Delete note failed');
    },
  });

  const pinMutation = useMutation({
    mutationFn: (id) => notesApi.togglePin(id),
    onSuccess: () => {
      queryClient.invalidateQueries(['notes']);
      toast.success('Note pin updated!');
    },
    onError: () => toast.error('Failed to update pin'),
  });

  const handleLogout = () => {
    logout();
    toast.success('Logged out successfully!');
    navigate('/');
    logger.info('User logged out');
  };

  const handleDelete = (id) => {
    if (window.confirm('Are you sure you want to delete this note?')) {
      deleteMutation.mutate(id);
    }
  };

  const handleEdit = (note) => {
    setEditingNote(note);
    setIsEditorOpen(true);
  };

  const handleNewNote = () => {
    setEditingNote(null);
    setIsEditorOpen(true);
  };

  const handleEditorClose = () => {
    setIsEditorOpen(false);
    setEditingNote(null);
    queryClient.invalidateQueries(['notes']);
  };

  const handleView = (note) => {
    setViewingNote(note);
    logger.info({ noteId: note._id }, 'Note opened for viewing');
  };

  const notes = data || [];
  const pinnedNotes = notes.filter((n) => n.isPinned);
  const unpinnedNotes = notes.filter((n) => !n.isPinned);

  return (
    <div style={{ minHeight: '100vh', background: '#0f0f0f', color: '#fff' }}>

      {/* Navbar */}
      <nav style={{
        background: '#1a1a1a',
        borderBottom: '1px solid #2a2a2a',
        padding: '1rem 2rem',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        position: 'sticky',
        top: 0,
        zIndex: 100,
      }}>
        <h1 style={{
          fontSize: '1.5rem',
          fontWeight: '700',
          color: '#39ff14',
          textShadow: '0 0 10px #39ff14',
          display: 'flex',
          alignItems: 'center',
          gap: '0.5rem',
        }}>
          <StickyNote size={24} color="#39ff14" />
          NoteFlow
        </h1>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <span style={{ color: '#555', fontSize: '0.9rem' }}>
            Hi, <span style={{ color: '#39ff14' }}>{user?.name}</span>
          </span>
          <button
            onClick={() => navigate('/profile')}
            style={{
              padding: '0.5rem 1rem',
              background: 'transparent',
              border: '1px solid #2a2a2a',
              borderRadius: '8px',
              color: '#888',
              cursor: 'pointer',
              fontSize: '0.9rem',
              display: 'flex',
              alignItems: 'center',
              gap: '0.4rem',
              transition: 'all 0.3s ease',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.borderColor = '#39ff14';
              e.currentTarget.style.color = '#39ff14';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.borderColor = '#2a2a2a';
              e.currentTarget.style.color = '#888';
            }}
          >
            <User size={16} />
            Profile
          </button>
          <button
            onClick={handleLogout}
            style={{
              padding: '0.5rem 1rem',
              background: 'transparent',
              border: '1px solid #2a2a2a',
              borderRadius: '8px',
              color: '#888',
              cursor: 'pointer',
              fontSize: '0.9rem',
              display: 'flex',
              alignItems: 'center',
              gap: '0.4rem',
              transition: 'all 0.3s ease',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.borderColor = '#ff4444';
              e.currentTarget.style.color = '#ff4444';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.borderColor = '#2a2a2a';
              e.currentTarget.style.color = '#888';
            }}
          >
            <LogOut size={16} />
            Logout
          </button>
        </div>
      </nav>

      {/* Main content */}
      <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '2rem' }}>

        {/* Toolbar */}
        <div style={{
          display: 'flex',
          gap: '1rem',
          marginBottom: '2rem',
          flexWrap: 'wrap',
        }}>
          <div style={{ flex: 1, minWidth: '250px', position: 'relative' }}>
            <Search
              size={16}
              color="#555"
              style={{
                position: 'absolute',
                left: '1rem',
                top: '50%',
                transform: 'translateY(-50%)',
              }}
            />
            <input
              type="text"
              placeholder="Search notes..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={{
                width: '100%',
                padding: '0.75rem 1rem 0.75rem 2.5rem',
                background: '#1a1a1a',
                border: '1px solid #2a2a2a',
                borderRadius: '10px',
                color: '#fff',
                fontSize: '0.95rem',
                outline: 'none',
                boxSizing: 'border-box',
                transition: 'border-color 0.3s ease',
              }}
              onFocus={(e) => e.target.style.borderColor = '#39ff14'}
              onBlur={(e) => e.target.style.borderColor = '#2a2a2a'}
            />
          </div>

          <button
            onClick={handleNewNote}
            style={{
              padding: '0.75rem 1.5rem',
              background: '#39ff14',
              color: '#000',
              fontWeight: '700',
              border: 'none',
              borderRadius: '10px',
              cursor: 'pointer',
              fontSize: '0.95rem',
              boxShadow: '0 0 20px rgba(57,255,20,0.3)',
              whiteSpace: 'nowrap',
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
              transition: 'all 0.3s ease',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.boxShadow = '0 0 30px rgba(57,255,20,0.6)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.boxShadow = '0 0 20px rgba(57,255,20,0.3)';
            }}
          >
            <Plus size={18} />
            New Note
          </button>
        </div>

        {/* Stats bar */}
        <div style={{
          display: 'flex',
          gap: '1rem',
          marginBottom: '2rem',
          flexWrap: 'wrap',
        }}>
          {[
            { label: 'Total Notes', value: notes.length, icon: <FileText size={20} color="#39ff14" /> },
            { label: 'Pinned', value: pinnedNotes.length, icon: <Pin size={20} color="#39ff14" /> },
            { label: 'Unpinned', value: unpinnedNotes.length, icon: <PinOff size={20} color="#39ff14" /> },
          ].map((stat) => (
            <div key={stat.label} style={{
              background: '#1a1a1a',
              border: '1px solid #2a2a2a',
              borderRadius: '10px',
              padding: '1rem 1.5rem',
              display: 'flex',
              alignItems: 'center',
              gap: '0.75rem',
            }}>
              {stat.icon}
              <div>
                <div style={{
                  fontSize: '1.5rem',
                  fontWeight: '700',
                  color: '#39ff14',
                }}>
                  {stat.value}
                </div>
                <div style={{ fontSize: '0.8rem', color: '#555' }}>
                  {stat.label}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Loading */}
        {isLoading && (
          <div style={{ textAlign: 'center', padding: '4rem', color: '#555' }}>
            <div style={{
              width: '40px',
              height: '40px',
              border: '3px solid #2a2a2a',
              borderTop: '3px solid #39ff14',
              borderRadius: '50%',
              animation: 'spin 1s linear infinite',
              margin: '0 auto 1rem',
            }} />
            Loading your notes...
          </div>
        )}

        {/* Error */}
        {isError && (
          <div style={{ textAlign: 'center', padding: '4rem', color: '#ff4444' }}>
            Failed to load notes. Please try again.
          </div>
        )}

        {/* Empty state */}
        {!isLoading && !isError && notes.length === 0 && (
          <div style={{
            textAlign: 'center',
            padding: '5rem 2rem',
            color: '#333',
          }}>
            <StickyNote size={64} color="#333" style={{ margin: '0 auto 1rem' }} />
            <h3 style={{ color: '#555', marginBottom: '0.5rem' }}>No notes yet</h3>
            <p style={{ color: '#333', marginBottom: '1.5rem' }}>
              Create your first note to get started!
            </p>
            <button
              onClick={handleNewNote}
              style={{
                padding: '0.75rem 2rem',
                background: '#39ff14',
                color: '#000',
                fontWeight: '700',
                border: 'none',
                borderRadius: '10px',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem',
                margin: '0 auto',
              }}
            >
              <Plus size={18} />
              Create First Note
            </button>
          </div>
        )}

        {/* Pinned Notes */}
        {pinnedNotes.length > 0 && (
          <div style={{ marginBottom: '2rem' }}>
            <h2 style={{
              color: '#555',
              fontSize: '0.85rem',
              fontWeight: '600',
              letterSpacing: '0.1em',
              marginBottom: '1rem',
              textTransform: 'uppercase',
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
            }}>
              <Pin size={14} color="#555" />
              Pinned Notes
            </h2>
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
              gap: '1rem',
            }}>
              {pinnedNotes.map((note) => (
                <NoteCard
                  key={note._id}
                  note={note}
                  onEdit={handleEdit}
                  onDelete={handleDelete}
                  onPin={pinMutation.mutate}
                  onView={handleView}
                />
              ))}
            </div>
          </div>
        )}

        {/* All Notes */}
        {unpinnedNotes.length > 0 && (
          <div>
            <h2 style={{
              color: '#555',
              fontSize: '0.85rem',
              fontWeight: '600',
              letterSpacing: '0.1em',
              marginBottom: '1rem',
              textTransform: 'uppercase',
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
            }}>
              <FileText size={14} color="#555" />
              All Notes
            </h2>
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
              gap: '1rem',
            }}>
              {unpinnedNotes.map((note) => (
                <NoteCard
                  key={note._id}
                  note={note}
                  onEdit={handleEdit}
                  onDelete={handleDelete}
                  onPin={pinMutation.mutate}
                  onView={handleView}
                />
              ))}
            </div>
          </div>
        )}
      </div>

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>

      {/* Note Viewer Modal */}
      {viewingNote && (
        <NoteViewer
          note={viewingNote}
          onClose={() => setViewingNote(null)}
          onEdit={(note) => {
            setViewingNote(null);
            handleEdit(note);
          }}
        />
      )}

      {/* Note Editor Modal */}
      {isEditorOpen && (
        <NoteEditor
          note={editingNote}
          onClose={handleEditorClose}
        />
      )}
    </div>
  );
}

// Note Card Component
function NoteCard({ note, onEdit, onDelete, onPin, onView }) {
  const stripHtml = (html) => {
    const tmp = document.createElement('div');
    tmp.innerHTML = html;
    return tmp.textContent || tmp.innerText || '';
  };

  const formatDate = (dateStr) => {
    return new Date(dateStr).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  return (
    <div
      onClick={() => onView(note)}
      style={{
        background: '#1a1a1a',
        border: `1px solid ${note.isPinned ? 'rgba(57,255,20,0.3)' : '#2a2a2a'}`,
        borderRadius: '12px',
        padding: '1.25rem',
        display: 'flex',
        flexDirection: 'column',
        gap: '0.75rem',
        transition: 'all 0.3s ease',
        cursor: 'pointer',
        boxShadow: note.isPinned ? '0 0 15px rgba(57,255,20,0.1)' : 'none',
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.borderColor = '#39ff14';
        e.currentTarget.style.boxShadow = '0 0 20px rgba(57,255,20,0.15)';
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.borderColor = note.isPinned ? 'rgba(57,255,20,0.3)' : '#2a2a2a';
        e.currentTarget.style.boxShadow = note.isPinned ? '0 0 15px rgba(57,255,20,0.1)' : 'none';
      }}
    >
      {/* Title */}
      <h3 style={{
        fontSize: '1rem',
        fontWeight: '600',
        color: '#fff',
        margin: 0,
        overflow: 'hidden',
        textOverflow: 'ellipsis',
        whiteSpace: 'nowrap',
      }}>
        {note.title}
      </h3>

      {/* Content preview */}
      <p style={{
        fontSize: '0.875rem',
        color: '#555',
        margin: 0,
        overflow: 'hidden',
        display: '-webkit-box',
        WebkitLineClamp: 3,
        WebkitBoxOrient: 'vertical',
        lineHeight: '1.5',
      }}>
        {stripHtml(note.content) || 'No content'}
      </p>

      {/* Tags */}
      {note.tags?.length > 0 && (
        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
          {note.tags.map((tag) => (
            <span key={tag} style={{
              padding: '0.2rem 0.6rem',
              background: 'rgba(57,255,20,0.1)',
              border: '1px solid rgba(57,255,20,0.2)',
              borderRadius: '20px',
              fontSize: '0.75rem',
              color: '#39ff14',
            }}>
              #{tag}
            </span>
          ))}
        </div>
      )}

      {/* Date */}
      <p style={{ fontSize: '0.75rem', color: '#333', margin: 0 }}>
        {formatDate(note.updatedAt)}
      </p>

      {/* Actions */}
      <div style={{
        display: 'flex',
        gap: '0.5rem',
        borderTop: '1px solid #2a2a2a',
        paddingTop: '0.75rem',
      }}>
        {/* Pin button */}
        <button
          onClick={(e) => { e.stopPropagation(); onPin(note._id); }}
          title={note.isPinned ? 'Unpin' : 'Pin'}
          style={{
            flex: 1,
            padding: '0.5rem',
            background: note.isPinned ? 'rgba(57,255,20,0.1)' : 'transparent',
            border: `1px solid ${note.isPinned ? 'rgba(57,255,20,0.3)' : '#2a2a2a'}`,
            borderRadius: '6px',
            color: note.isPinned ? '#39ff14' : '#555',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '0.3rem',
            fontSize: '0.8rem',
            transition: 'all 0.2s ease',
          }}
        >
          {note.isPinned
            ? <><PinOff size={14} /> Unpin</>
            : <><Pin size={14} /> Pin</>
          }
        </button>

        {/* Edit button */}
        <button
          onClick={(e) => { e.stopPropagation(); onEdit(note); }}
          title="Edit"
          style={{
            flex: 1,
            padding: '0.5rem',
            background: 'transparent',
            border: '1px solid #2a2a2a',
            borderRadius: '6px',
            color: '#888',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '0.3rem',
            fontSize: '0.8rem',
            transition: 'all 0.2s ease',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.borderColor = '#39ff14';
            e.currentTarget.style.color = '#39ff14';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.borderColor = '#2a2a2a';
            e.currentTarget.style.color = '#888';
          }}
        >
          <Pencil size={14} /> Edit
        </button>

        {/* Delete button */}
        <button
          onClick={(e) => { e.stopPropagation(); onDelete(note._id); }}
          title="Delete"
          style={{
            flex: 1,
            padding: '0.5rem',
            background: 'transparent',
            border: '1px solid #2a2a2a',
            borderRadius: '6px',
            color: '#888',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '0.3rem',
            fontSize: '0.8rem',
            transition: 'all 0.2s ease',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.borderColor = '#ff4444';
            e.currentTarget.style.color = '#ff4444';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.borderColor = '#2a2a2a';
            e.currentTarget.style.color = '#888';
          }}
        >
          <Trash2 size={14} /> Delete
        </button>
      </div>
    </div>
  );
}


// import { useState } from 'react';
// import { useNavigate } from 'react-router-dom';
// import toast from 'react-hot-toast';
// import { useAuth } from '../context/AuthContext';
// import { notesApi } from '../api/notesApi';
// import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
// import logger from '../utils/logger';
// import NoteEditor from '../components/NoteEditor';
// import NoteViewer from '../components/NoteViewer';
// import {
//   Search,
//   Plus,
//   Pin,
//   PinOff,
//   Pencil,
//   Trash2,
//   LogOut,
//   User,
//   FileText,
//   StickyNote,
// } from 'lucide-react';

// export default function Dashboard() {
//   const { user, logout } = useAuth();
//   const navigate = useNavigate();
//   const queryClient = useQueryClient();
//   const [search, setSearch] = useState('');
//   const [editingNote, setEditingNote] = useState(null);
//   const [isEditorOpen, setIsEditorOpen] = useState(false);
//   const [viewingNote, setViewingNote] = useState(null);

//   const { data, isLoading, isError } = useQuery({
//     queryKey: ['notes', search],
//     queryFn: async () => {
//       const res = await notesApi.getAllNotes(search);
//       return res.data.data;
//     },
//   });

//   const deleteMutation = useMutation({
//     mutationFn: (id) => notesApi.deleteNote(id),
//     onSuccess: () => {
//       queryClient.invalidateQueries(['notes']);
//       toast.success('Note deleted! ');
//       logger.info('Note deleted successfully');
//     },
//     onError: (err) => {
//       toast.error(err.response?.data?.message || 'Failed to delete note');
//       logger.error({ error: err.message }, 'Delete note failed');
//     },
//   });

//   const pinMutation = useMutation({
//     mutationFn: (id) => notesApi.togglePin(id),
//     onSuccess: () => {
//       queryClient.invalidateQueries(['notes']);
//       toast.success('Note pin updated! 📌');
//     },
//     onError: () => toast.error('Failed to update pin'),
//   });

//   const handleLogout = () => {
//     logout();
//     toast.success('Logged out successfully!');
//     navigate('/');
//     logger.info('User logged out');
//   };

//   const handleDelete = (id) => {
//     if (window.confirm('Are you sure you want to delete this note?')) {
//       deleteMutation.mutate(id);
//     }
//   };

//   const handleEdit = (note) => {
//     setEditingNote(note);
//     setIsEditorOpen(true);
//   };

//   const handleNewNote = () => {
//     setEditingNote(null);
//     setIsEditorOpen(true);
//   };

//   const handleEditorClose = () => {
//     setIsEditorOpen(false);
//     setEditingNote(null);
//     queryClient.invalidateQueries(['notes']);
//   };

//   const handleView = (note) => {
//     setViewingNote(note);
//     logger.info({ noteId: note._id }, 'Note opened for viewing');
//   };

//   const notes = data || [];
//   const pinnedNotes = notes.filter((n) => n.isPinned);
//   const unpinnedNotes = notes.filter((n) => !n.isPinned);

//   return (
//     <div style={{ minHeight: '100vh', background: '#0f0f0f', color: '#fff' }}>

//       {/* Navbar */}
//       <nav style={{
//         background: '#1a1a1a',
//         borderBottom: '1px solid #2a2a2a',
//         padding: '1rem 2rem',
//         display: 'flex',
//         alignItems: 'center',
//         justifyContent: 'space-between',
//         position: 'sticky',
//         top: 0,
//         zIndex: 100,
//       }}>
//         <h1 style={{
//           fontSize: '1.5rem',
//           fontWeight: '700',
//           color: '#39ff14',
//           textShadow: '0 0 10px #39ff14',
//         }}>
//           📝 NoteFlow
//         </h1>

//         <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
//           <span style={{ color: '#555', fontSize: '0.9rem' }}>
//             Hi, <span style={{ color: '#39ff14' }}>{user?.name}</span>
//           </span>
//           <button
//             onClick={() => navigate('/profile')}
//             style={{
//               padding: '0.5rem 1.25rem',
//               background: 'transparent',
//               border: '1px solid #2a2a2a',
//               borderRadius: '8px',
//               color: '#888',
//               cursor: 'pointer',
//               fontSize: '0.9rem',
//               transition: 'all 0.3s ease',
//             }}
//             onMouseEnter={(e) => {
//               e.target.style.borderColor = '#39ff14';
//               e.target.style.color = '#39ff14';
//             }}
//             onMouseLeave={(e) => {
//               e.target.style.borderColor = '#2a2a2a';
//               e.target.style.color = '#888';
//             }}
//           >
//             👤 Profile
//           </button>

//           <button
//             onClick={handleLogout}
//             style={{
//               padding: '0.5rem 1.25rem',
//               background: 'transparent',
//               border: '1px solid #2a2a2a',
//               borderRadius: '8px',
//               color: '#888',
//               cursor: 'pointer',
//               fontSize: '0.9rem',
//               transition: 'all 0.3s ease',
//             }}
//             onMouseEnter={(e) => {
//               e.target.style.borderColor = '#39ff14';
//               e.target.style.color = '#39ff14';
//             }}
//             onMouseLeave={(e) => {
//               e.target.style.borderColor = '#2a2a2a';
//               e.target.style.color = '#888';
//             }}
//           >
//             Logout
//           </button>
//         </div>
//       </nav>

//       {/* Main content */}
//       <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '2rem' }}>

//         {/* Toolbar */}
//         <div style={{
//           display: 'flex',
//           gap: '1rem',
//           marginBottom: '2rem',
//           flexWrap: 'wrap',
//         }}>
//           <div style={{ flex: 1, minWidth: '250px', position: 'relative' }}>
//             <span style={{
//               position: 'absolute',
//               left: '1rem',
//               top: '50%',
//               transform: 'translateY(-50%)',
//               color: '#555',
//               fontSize: '1rem',
//             }}>🔍</span>
//             <input
//               type="text"
//               placeholder="Search notes..."
//               value={search}
//               onChange={(e) => setSearch(e.target.value)}
//               style={{
//                 width: '100%',
//                 padding: '0.75rem 1rem 0.75rem 2.5rem',
//                 background: '#1a1a1a',
//                 border: '1px solid #2a2a2a',
//                 borderRadius: '10px',
//                 color: '#fff',
//                 fontSize: '0.95rem',
//                 outline: 'none',
//                 boxSizing: 'border-box',
//                 transition: 'border-color 0.3s ease',
//               }}
//               onFocus={(e) => e.target.style.borderColor = '#39ff14'}
//               onBlur={(e) => e.target.style.borderColor = '#2a2a2a'}
//             />
//           </div>

//           <button
//             onClick={handleNewNote}
//             style={{
//               padding: '0.75rem 1.5rem',
//               background: '#39ff14',
//               color: '#000',
//               fontWeight: '700',
//               border: 'none',
//               borderRadius: '10px',
//               cursor: 'pointer',
//               fontSize: '0.95rem',
//               boxShadow: '0 0 20px rgba(57,255,20,0.3)',
//               whiteSpace: 'nowrap',
//               transition: 'all 0.3s ease',
//             }}
//             onMouseEnter={(e) => {
//               e.target.style.boxShadow = '0 0 30px rgba(57,255,20,0.6)';
//             }}
//             onMouseLeave={(e) => {
//               e.target.style.boxShadow = '0 0 20px rgba(57,255,20,0.3)';
//             }}
//           >
//             + New Note
//           </button>
//         </div>

//         {/* Stats bar */}
//         <div style={{
//           display: 'flex',
//           gap: '1rem',
//           marginBottom: '2rem',
//           flexWrap: 'wrap',
//         }}>
//           {[
//             { label: 'Total Notes', value: notes.length, icon: '📝' },
//             { label: 'Pinned', value: pinnedNotes.length, icon: '📌' },
//             { label: 'Unpinned', value: unpinnedNotes.length, icon: '📄' },
//           ].map((stat) => (
//             <div key={stat.label} style={{
//               background: '#1a1a1a',
//               border: '1px solid #2a2a2a',
//               borderRadius: '10px',
//               padding: '1rem 1.5rem',
//               display: 'flex',
//               alignItems: 'center',
//               gap: '0.75rem',
//             }}>
//               <span style={{ fontSize: '1.5rem' }}>{stat.icon}</span>
//               <div>
//                 <div style={{
//                   fontSize: '1.5rem',
//                   fontWeight: '700',
//                   color: '#39ff14',
//                 }}>
//                   {stat.value}
//                 </div>
//                 <div style={{ fontSize: '0.8rem', color: '#555' }}>
//                   {stat.label}
//                 </div>
//               </div>
//             </div>
//           ))}
//         </div>

//         {/* Loading */}
//         {isLoading && (
//           <div style={{ textAlign: 'center', padding: '4rem', color: '#555' }}>
//             <div style={{
//               width: '40px',
//               height: '40px',
//               border: '3px solid #2a2a2a',
//               borderTop: '3px solid #39ff14',
//               borderRadius: '50%',
//               animation: 'spin 1s linear infinite',
//               margin: '0 auto 1rem',
//             }} />
//             Loading your notes...
//           </div>
//         )}

//         {/* Error */}
//         {isError && (
//           <div style={{
//             textAlign: 'center',
//             padding: '4rem',
//             color: '#ff4444',
//           }}>
//             Failed to load notes. Please try again.
//           </div>
//         )}

//         {/* Empty state */}
//         {!isLoading && !isError && notes.length === 0 && (
//           <div style={{
//             textAlign: 'center',
//             padding: '5rem 2rem',
//             color: '#333',
//           }}>
//             <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>📝</div>
//             <h3 style={{ color: '#555', marginBottom: '0.5rem' }}>
//               No notes yet
//             </h3>
//             <p style={{ color: '#333', marginBottom: '1.5rem' }}>
//               Create your first note to get started!
//             </p>
//             <button
//               onClick={handleNewNote}
//               style={{
//                 padding: '0.75rem 2rem',
//                 background: '#39ff14',
//                 color: '#000',
//                 fontWeight: '700',
//                 border: 'none',
//                 borderRadius: '10px',
//                 cursor: 'pointer',
//               }}
//             >
//               + Create First Note
//             </button>
//           </div>
//         )}

//         {/* Pinned Notes */}
//         {pinnedNotes.length > 0 && (
//           <div style={{ marginBottom: '2rem' }}>
//             <h2 style={{
//               color: '#555',
//               fontSize: '0.85rem',
//               fontWeight: '600',
//               letterSpacing: '0.1em',
//               marginBottom: '1rem',
//               textTransform: 'uppercase',
//             }}>
//               📌 Pinned Notes
//             </h2>
//             <div style={{
//               display: 'grid',
//               gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
//               gap: '1rem',
//             }}>
//               {pinnedNotes.map((note) => (
//                 <NoteCard
//                   key={note._id}
//                   note={note}
//                   onEdit={handleEdit}
//                   onDelete={handleDelete}
//                   onPin={pinMutation.mutate}
//                   onView={handleView}
//                 />
//               ))}
//             </div>
//           </div>
//         )}

//         {/* All Notes */}
//         {unpinnedNotes.length > 0 && (
//           <div>
//             <h2 style={{
//               color: '#555',
//               fontSize: '0.85rem',
//               fontWeight: '600',
//               letterSpacing: '0.1em',
//               marginBottom: '1rem',
//               textTransform: 'uppercase',
//             }}>
//               📄 All Notes
//             </h2>
//             <div style={{
//               display: 'grid',
//               gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
//               gap: '1rem',
//             }}>
//               {unpinnedNotes.map((note) => (
//                 <NoteCard
//                   key={note._id}
//                   note={note}
//                   onEdit={handleEdit}
//                   onDelete={handleDelete}
//                   onPin={pinMutation.mutate}
//                   onView={handleView}
//                 />
//               ))}
//             </div>
//           </div>
//         )}
//       </div>

//       {/* Spinner animation */}
//       <style>{`
//         @keyframes spin {
//           to { transform: rotate(360deg); }
//         }
//       `}</style>

//       {/* Note Viewer Modal */}
//       {viewingNote && (
//         <NoteViewer
//           note={viewingNote}
//           onClose={() => setViewingNote(null)}
//           onEdit={(note) => {
//             setViewingNote(null);
//             handleEdit(note);
//           }}
//         />
//       )}

//       {/* Note Editor Modal */}
//       {isEditorOpen && (
//         <NoteEditor
//           note={editingNote}
//           onClose={handleEditorClose}
//         />
//       )}
//     </div>
//   );
// }

// // Note Card Component
// function NoteCard({ note, onEdit, onDelete, onPin, onView }) {
//   const stripHtml = (html) => {
//     const tmp = document.createElement('div');
//     tmp.innerHTML = html;
//     return tmp.textContent || tmp.innerText || '';
//   };

//   const formatDate = (dateStr) => {
//     return new Date(dateStr).toLocaleDateString('en-US', {
//       month: 'short',
//       day: 'numeric',
//       year: 'numeric',
//     });
//   };

//   return (
//     <div
//       onClick={() => onView(note)}
//       style={{
//         background: '#1a1a1a',
//         border: `1px solid ${note.isPinned ? 'rgba(57,255,20,0.3)' : '#2a2a2a'}`,
//         borderRadius: '12px',
//         padding: '1.25rem',
//         display: 'flex',
//         flexDirection: 'column',
//         gap: '0.75rem',
//         transition: 'all 0.3s ease',
//         cursor: 'pointer',
//         boxShadow: note.isPinned ? '0 0 15px rgba(57,255,20,0.1)' : 'none',
//       }}
//       onMouseEnter={(e) => {
//         e.currentTarget.style.borderColor = '#39ff14';
//         e.currentTarget.style.boxShadow = '0 0 20px rgba(57,255,20,0.15)';
//       }}
//       onMouseLeave={(e) => {
//         e.currentTarget.style.borderColor = note.isPinned
//           ? 'rgba(57,255,20,0.3)'
//           : '#2a2a2a';
//         e.currentTarget.style.boxShadow = note.isPinned
//           ? '0 0 15px rgba(57,255,20,0.1)'
//           : 'none';
//       }}
//     >
//       {/* Title */}
//       <h3 style={{
//         fontSize: '1rem',
//         fontWeight: '600',
//         color: '#fff',
//         margin: 0,
//         overflow: 'hidden',
//         textOverflow: 'ellipsis',
//         whiteSpace: 'nowrap',
//       }}>
//         {note.title}
//       </h3>

//       {/* Content preview */}
//       <p style={{
//         fontSize: '0.875rem',
//         color: '#555',
//         margin: 0,
//         overflow: 'hidden',
//         display: '-webkit-box',
//         WebkitLineClamp: 3,
//         WebkitBoxOrient: 'vertical',
//         lineHeight: '1.5',
//       }}>
//         {stripHtml(note.content) || 'No content'}
//       </p>

//       {/* Tags */}
//       {note.tags?.length > 0 && (
//         <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
//           {note.tags.map((tag) => (
//             <span key={tag} style={{
//               padding: '0.2rem 0.6rem',
//               background: 'rgba(57,255,20,0.1)',
//               border: '1px solid rgba(57,255,20,0.2)',
//               borderRadius: '20px',
//               fontSize: '0.75rem',
//               color: '#39ff14',
//             }}>
//               #{tag}
//             </span>
//           ))}
//         </div>
//       )}

//       {/* Date */}
//       <p style={{
//         fontSize: '0.75rem',
//         color: '#333',
//         margin: 0,
//       }}>
//         {formatDate(note.updatedAt)}
//       </p>

//       {/* Actions */}
//       <div style={{
//         display: 'flex',
//         gap: '0.5rem',
//         borderTop: '1px solid #2a2a2a',
//         paddingTop: '0.75rem',
//       }}>
//         <button
//           onClick={(e) => { e.stopPropagation(); onPin(note._id); }}
//           style={{
//             flex: 1,
//             padding: '0.5rem',
//             background: note.isPinned ? 'rgba(57,255,20,0.1)' : 'transparent',
//             border: `1px solid ${note.isPinned ? 'rgba(57,255,20,0.3)' : '#2a2a2a'}`,
//             borderRadius: '6px',
//             color: note.isPinned ? '#39ff14' : '#555',
//             cursor: 'pointer',
//             fontSize: '0.8rem',
//             transition: 'all 0.2s ease',
//           }}
//         >
//           {note.isPinned ? '📌 Pinned' : '📌 Pin'}
//         </button>

//         <button
//           onClick={(e) => { e.stopPropagation(); onEdit(note); }}
//           style={{
//             flex: 1,
//             padding: '0.5rem',
//             background: 'transparent',
//             border: '1px solid #2a2a2a',
//             borderRadius: '6px',
//             color: '#888',
//             cursor: 'pointer',
//             fontSize: '0.8rem',
//             transition: 'all 0.2s ease',
//           }}
//           onMouseEnter={(e) => {
//             e.target.style.borderColor = '#39ff14';
//             e.target.style.color = '#39ff14';
//           }}
//           onMouseLeave={(e) => {
//             e.target.style.borderColor = '#2a2a2a';
//             e.target.style.color = '#888';
//           }}
//         >
//           ✏️ Edit
//         </button>

//         <button
//           onClick={(e) => { e.stopPropagation(); onDelete(note._id); }}
//           style={{
//             flex: 1,
//             padding: '0.5rem',
//             background: 'transparent',
//             border: '1px solid #2a2a2a',
//             borderRadius: '6px',
//             color: '#888',
//             cursor: 'pointer',
//             fontSize: '0.8rem',
//             transition: 'all 0.2s ease',
//           }}
//           onMouseEnter={(e) => {
//             e.target.style.borderColor = '#ff4444';
//             e.target.style.color = '#ff4444';
//           }}
//           onMouseLeave={(e) => {
//             e.target.style.borderColor = '#2a2a2a';
//             e.target.style.color = '#888';
//           }}
//         >
//           🗑️ Delete
//         </button>
//       </div>
//     </div>
//   );
// }