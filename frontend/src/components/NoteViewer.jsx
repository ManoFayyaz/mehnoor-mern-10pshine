import { useRef } from 'react';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import logger from '../utils/logger';

export default function NoteViewer({ note, onClose, onEdit }) {
  const contentRef = useRef(null);

  const formatDate = (dateStr) => {
    return new Date(dateStr).toLocaleDateString('en-US', {
      weekday: 'long',
      month: 'long',
      day: 'numeric',
      year: 'numeric',
    });
  };

  const handleExportPDF = async () => {
    try {
      logger.info({ noteId: note._id }, 'PDF export started');

      const element = contentRef.current;
      const canvas = await html2canvas(element, {
        scale: 2,
        backgroundColor: '#ffffff',
        useCORS: true,
      });

      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4',
      });

      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = pdf.internal.pageSize.getHeight();
      const imgWidth = canvas.width;
      const imgHeight = canvas.height;
      const ratio = Math.min(pdfWidth / imgWidth, pdfHeight / imgHeight);
      const imgX = (pdfWidth - imgWidth * ratio) / 2;

      pdf.addImage(
        imgData,
        'PNG',
        imgX,
        10,
        imgWidth * ratio,
        imgHeight * ratio
      );

      pdf.save(`${note.title}.pdf`);
      logger.info({ noteId: note._id }, 'PDF export success');
    } catch (err) {
      logger.error({ error: err.message }, 'PDF export failed');
    }
  };

  logger.info({ noteId: note._id }, 'Note opened in viewer');

  return (
    <>
      <style>{`
        .note-content h1, .note-content h2, .note-content h3 {
          color: #39ff14 !important;
          margin: 1rem 0 0.5rem !important;
        }
        .note-content p {
          color: #ccc !important;
          line-height: 1.7 !important;
          margin-bottom: 0.75rem !important;
        }
        .note-content ul, .note-content ol {
          color: #ccc !important;
          padding-left: 1.5rem !important;
          margin-bottom: 0.75rem !important;
        }
        .note-content li {
          margin-bottom: 0.25rem !important;
          line-height: 1.7 !important;
        }
        .note-content blockquote {
          border-left: 4px solid #39ff14 !important;
          padding-left: 1rem !important;
          color: #888 !important;
          margin: 1rem 0 !important;
        }
        .note-content code {
          background: #242424 !important;
          color: #39ff14 !important;
          padding: 0.2rem 0.4rem !important;
          border-radius: 4px !important;
          font-size: 0.9rem !important;
        }
        .note-content pre {
          background: #242424 !important;
          color: #39ff14 !important;
          padding: 1rem !important;
          border-radius: 8px !important;
          overflow-x: auto !important;
          margin: 1rem 0 !important;
        }
        .note-content a {
          color: #39ff14 !important;
          text-decoration: underline !important;
        }
        .note-content strong {
          color: #fff !important;
        }
        .note-content em {
          color: #aaa !important;
        }

        /* PDF content styles - light theme for PDF */
        .pdf-content {
          background: #ffffff;
          color: #000000;
          padding: 2rem;
          font-family: Arial, sans-serif;
        }
        .pdf-content h1, .pdf-content h2, .pdf-content h3 {
          color: #000000;
        }
        .pdf-content p {
          color: #333333;
          line-height: 1.7;
        }
        .pdf-content ul, .pdf-content ol {
          color: #333333;
        }
        .pdf-content blockquote {
          border-left: 4px solid #333;
          padding-left: 1rem;
          color: #666;
        }
        .pdf-content code, .pdf-content pre {
          background: #f5f5f5;
          color: #333;
          padding: 0.2rem 0.4rem;
          border-radius: 4px;
        }
      `}</style>

      {/* Hidden PDF content */}
      <div style={{ position: 'absolute', left: '-9999px', top: '-9999px' }}>
        <div ref={contentRef} className="pdf-content" style={{
          width: '794px',
          minHeight: '100px',
          background: '#ffffff',
          padding: '3rem',
          fontFamily: 'Arial, sans-serif',
        }}>
          {/* PDF Header */}
          <div style={{
            borderBottom: '2px solid #000',
            paddingBottom: '1rem',
            marginBottom: '1.5rem',
          }}>
            <h1 style={{
              fontSize: '1.8rem',
              fontWeight: '700',
              color: '#000',
              margin: '0 0 0.5rem',
            }}>
              {note.title}
            </h1>
            <p style={{ color: '#666', fontSize: '0.85rem', margin: 0 }}>
              {formatDate(note.updatedAt)}
              {note.tags?.length > 0 && ` • Tags: ${note.tags.join(', ')}`}
            </p>
          </div>

          {/* PDF Content */}
          <div
            dangerouslySetInnerHTML={{ __html: note.content }}
            style={{ color: '#333', lineHeight: '1.7' }}
          />

          {/* PDF Footer */}
          <div style={{
            borderTop: '1px solid #ddd',
            marginTop: '2rem',
            paddingTop: '1rem',
            fontSize: '0.75rem',
            color: '#999',
            textAlign: 'center',
          }}>
            Exported from NoteFlow
          </div>
        </div>
      </div>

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
            padding: '1.5rem 2rem',
            borderBottom: '1px solid #2a2a2a',
            display: 'flex',
            alignItems: 'flex-start',
            justifyContent: 'space-between',
            gap: '1rem',
            position: 'sticky',
            top: 0,
            background: '#1a1a1a',
            zIndex: 10,
            borderRadius: '16px 16px 0 0',
          }}>
            <div style={{ flex: 1 }}>
              <h2 style={{
                color: '#fff',
                fontSize: '1.4rem',
                fontWeight: '700',
                margin: '0 0 0.5rem',
                lineHeight: '1.3',
              }}>
                {note.title}
              </h2>

              <div style={{
                display: 'flex',
                gap: '1rem',
                flexWrap: 'wrap',
                alignItems: 'center',
              }}>
                <span style={{ color: '#444', fontSize: '0.8rem' }}>
                  📅 {formatDate(note.updatedAt)}
                </span>
                {note.isPinned && (
                  <span style={{
                    color: '#39ff14',
                    fontSize: '0.8rem',
                    background: 'rgba(57,255,20,0.1)',
                    padding: '0.2rem 0.6rem',
                    borderRadius: '20px',
                    border: '1px solid rgba(57,255,20,0.2)',
                  }}>
                    📌 Pinned
                  </span>
                )}
              </div>

              {note.tags?.length > 0 && (
                <div style={{
                  display: 'flex',
                  gap: '0.5rem',
                  flexWrap: 'wrap',
                  marginTop: '0.75rem',
                }}>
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
            </div>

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
                flexShrink: 0,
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

          {/* Content */}
          <div style={{ padding: '2rem' }}>
            {note.content ? (
              <div
                className="note-content"
                dangerouslySetInnerHTML={{ __html: note.content }}
                style={{ lineHeight: '1.7' }}
              />
            ) : (
              <p style={{ color: '#444', fontStyle: 'italic' }}>
                No content yet...
              </p>
            )}
          </div>

          {/* Footer */}
          <div style={{
            padding: '1.25rem 2rem',
            borderTop: '1px solid #2a2a2a',
            display: 'flex',
            justifyContent: 'flex-end',
            gap: '1rem',
            position: 'sticky',
            bottom: 0,
            background: '#1a1a1a',
            borderRadius: '0 0 16px 16px',
            flexWrap: 'wrap',
          }}>
            <button
              onClick={onClose}
              style={{
                padding: '0.65rem 1.5rem',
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
              Close
            </button>

            {/* PDF Export button */}
            <button
              onClick={handleExportPDF}
              style={{
                padding: '0.65rem 1.5rem',
                background: 'transparent',
                border: '1px solid #2a2a2a',
                borderRadius: '10px',
                color: '#888',
                cursor: 'pointer',
                fontSize: '0.95rem',
                transition: 'all 0.2s ease',
              }}
              onMouseEnter={(e) => {
                e.target.style.borderColor = '#39ff14';
                e.target.style.color = '#39ff14';
              }}
              onMouseLeave={(e) => {
                e.target.style.borderColor = '#2a2a2a';
                e.target.style.color = '#888';
              }}
            >
              📄 Export PDF
            </button>

            <button
              onClick={() => {
                onClose();
                onEdit(note);
              }}
              style={{
                padding: '0.65rem 1.5rem',
                background: '#39ff14',
                color: '#000',
                fontWeight: '700',
                border: 'none',
                borderRadius: '10px',
                cursor: 'pointer',
                fontSize: '0.95rem',
                boxShadow: '0 0 20px rgba(57,255,20,0.3)',
                transition: 'all 0.3s ease',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.boxShadow = '0 0 30px rgba(57,255,20,0.6)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.boxShadow = '0 0 20px rgba(57,255,20,0.3)';
              }}
            >
              ✏️ Edit Note
            </button>
          </div>
        </div>
      </div>
    </>
  );
}