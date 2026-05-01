export default function NoteEditor({ note, onClose }) {
  return (
    <div style={{
      position: 'fixed',
      inset: 0,
      background: 'rgba(0,0,0,0.8)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 1000,
    }}>
      <div style={{
        background: '#1a1a1a',
        border: '1px solid #2a2a2a',
        borderRadius: '16px',
        padding: '2rem',
        width: '90%',
        maxWidth: '600px',
      }}>
        <h2 style={{ color: '#39ff14', marginBottom: '1rem' }}>
          {note ? 'Edit Note' : 'New Note'} — Coming Soon!
        </h2>
        <button
          onClick={onClose}
          style={{
            padding: '0.75rem 1.5rem',
            background: '#39ff14',
            color: '#000',
            fontWeight: '700',
            border: 'none',
            borderRadius: '8px',
            cursor: 'pointer',
          }}
        >
          Close
        </button>
      </div>
    </div>
  )
}
