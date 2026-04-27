// src/components/Notes/NoteCard.jsx
// Displays a single note as a card. Handles edit and delete actions.

import { useState } from 'react';
import { Pencil, Trash2, Clock, Tag, ImageIcon } from 'lucide-react';
import { format } from 'date-fns';
import Modal from '../UI/Modal';
import NoteForm from './NoteForm';
import useNotes from '../../hooks/useNotes';

// Category accent color mapping
const CATEGORY_COLORS = {
  personal: 'var(--cat-personal)',
  work:     'var(--cat-work)',
  ideas:    'var(--cat-ideas)',
  study:    'var(--cat-study)',
  other:    'var(--cat-other)',
};

const CATEGORY_LABELS = {
  personal: 'Personal',
  work:     'Work',
  ideas:    'Ideas',
  study:    'Study',
  other:    'Other',
};

const NoteCard = ({ note }) => {
  const { updateNote, deleteNote, uploading, uploadProgress } = useNotes();
  const [editOpen,    setEditOpen]    = useState(false);
  const [confirmDel,  setConfirmDel]  = useState(false);
  const [deleting,    setDeleting]    = useState(false);
  const [imgExpanded, setImgExpanded] = useState(false);

  const accentColor = CATEGORY_COLORS[note.category] || CATEGORY_COLORS.other;

  // Format Firestore timestamp
  const formattedDate = note.createdAt?.toDate
    ? format(note.createdAt.toDate(), 'MMM d, yyyy')
    : 'Just now';

  const handleUpdate = async (noteData, imageFile) => {
    await updateNote(note.id, noteData, imageFile, note.imagePath);
    setEditOpen(false);
  };

  const handleDelete = async () => {
    setDeleting(true);
    await deleteNote(note.id, note.imagePath);
    setConfirmDel(false);
    setDeleting(false);
  };

  return (
    <>
      <article className="note-card animate-fade-in" style={{ ...styles.card, '--accent-color': accentColor }}>

        {/* Color accent bar */}
        <div style={{ ...styles.accentBar, background: accentColor }} />

        {/* Image */}
        {note.imageUrl && (
          <div style={styles.imageWrapper} onClick={() => setImgExpanded(true)}>
            <img
              src={note.imageUrl}
              alt={note.title}
              style={styles.image}
              loading="lazy"
            />
            <div style={styles.imageOverlay}>
              <ImageIcon size={18} color="#fff" />
            </div>
          </div>
        )}

        {/* Body */}
        <div style={styles.body}>
          {/* Category badge */}
          <div style={{ ...styles.badge, color: accentColor, background: `${accentColor}18`, border: `1px solid ${accentColor}30` }}>
            <Tag size={11} />
            {CATEGORY_LABELS[note.category]}
          </div>

          {/* Title */}
          <h3 style={styles.title}>{note.title}</h3>

          {/* Content preview */}
          {note.content && (
            <p style={styles.content}>
              {note.content.length > 140
                ? `${note.content.slice(0, 140)}…`
                : note.content}
            </p>
          )}

          {/* Footer */}
          <div style={styles.footer}>
            <span style={styles.date}>
              <Clock size={12} />
              {formattedDate}
            </span>
            <div style={styles.actions}>
              <button
                onClick={() => setEditOpen(true)}
                style={styles.actionBtn}
                title="Edit note"
              >
                <Pencil size={14} />
              </button>
              <button
                onClick={() => setConfirmDel(true)}
                style={{ ...styles.actionBtn, ...styles.deleteBtn }}
                title="Delete note"
              >
                <Trash2 size={14} />
              </button>
            </div>
          </div>
        </div>
      </article>

      {/* ── Edit Modal ── */}
      <Modal
        isOpen={editOpen}
        onClose={() => setEditOpen(false)}
        title="Edit Note"
      >
        <NoteForm
          initialData={note}
          onSubmit={handleUpdate}
          uploading={uploading}
          uploadProgress={uploadProgress}
        />
      </Modal>

      {/* ── Delete Confirm Modal ── */}
      <Modal
        isOpen={confirmDel}
        onClose={() => setConfirmDel(false)}
        title="Delete Note"
      >
        <div style={styles.confirmContent}>
          <p style={styles.confirmText}>
            Are you sure you want to delete <strong>"{note.title}"</strong>?
            This action cannot be undone.
          </p>
          <div style={styles.confirmActions}>
            <button
              onClick={() => setConfirmDel(false)}
              style={styles.cancelBtn}
            >
              Cancel
            </button>
            <button
              onClick={handleDelete}
              disabled={deleting}
              style={styles.confirmDeleteBtn}
            >
              {deleting ? 'Deleting…' : 'Yes, Delete'}
            </button>
          </div>
        </div>
      </Modal>

      {/* ── Image Lightbox ── */}
      {imgExpanded && (
        <div style={styles.lightbox} onClick={() => setImgExpanded(false)}>
          <img src={note.imageUrl} alt={note.title} style={styles.lightboxImg} />
          <button style={styles.lightboxClose} onClick={() => setImgExpanded(false)}>✕</button>
        </div>
      )}
    </>
  );
};

const styles = {
  card: {
    background: 'var(--bg-surface)',
    border: '1px solid var(--border)',
    borderRadius: 'var(--radius-lg)',
    overflow: 'hidden',
    display: 'flex',
    flexDirection: 'column',
    transition: 'transform 0.2s var(--ease), box-shadow 0.2s var(--ease), border-color 0.2s var(--ease)',
    cursor: 'default',
    position: 'relative',
  },
  accentBar: {
    height: 3,
    width: '100%',
    flexShrink: 0,
  },
  imageWrapper: {
    position: 'relative',
    cursor: 'zoom-in',
    overflow: 'hidden',
  },
  image: {
    width: '100%',
    height: 160,
    objectFit: 'cover',
    display: 'block',
    transition: 'transform 0.3s var(--ease)',
  },
  imageOverlay: {
    position: 'absolute',
    inset: 0,
    background: 'rgba(0,0,0,0)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    transition: 'background 0.2s',
    opacity: 0,
  },
  body: {
    padding: '16px 18px 18px',
    display: 'flex',
    flexDirection: 'column',
    gap: 10,
    flex: 1,
  },
  badge: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: 5,
    padding: '3px 10px',
    borderRadius: 99,
    fontSize: '0.72rem',
    fontFamily: 'var(--font-heading)',
    fontWeight: 600,
    letterSpacing: '0.08em',
    textTransform: 'uppercase',
    alignSelf: 'flex-start',
  },
  title: {
    fontFamily: 'var(--font-heading)',
    fontWeight: 600,
    fontSize: '0.95rem',
    color: 'var(--text-primary)',
    lineHeight: 1.3,
    wordBreak: 'break-word',
  },
  content: {
    fontFamily: 'var(--font-body)',
    fontSize: '0.875rem',
    color: 'var(--text-secondary)',
    lineHeight: 1.6,
    flex: 1,
    wordBreak: 'break-word',
  },
  footer: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 4,
    paddingTop: 12,
    borderTop: '1px solid var(--border)',
  },
  date: {
    display: 'flex',
    alignItems: 'center',
    gap: 5,
    fontFamily: 'var(--font-body)',
    fontSize: '0.75rem',
    color: 'var(--text-muted)',
  },
  actions: {
    display: 'flex',
    gap: 6,
  },
  actionBtn: {
    background: 'var(--bg-elevated)',
    border: '1px solid var(--border)',
    color: 'var(--text-secondary)',
    width: 30,
    height: 30,
    borderRadius: 'var(--radius-sm)',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    transition: 'all 0.15s',
    padding: 0,
  },
  deleteBtn: {
    color: 'var(--error)',
  },
  // Confirm modal
  confirmContent: {
    display: 'flex',
    flexDirection: 'column',
    gap: 24,
  },
  confirmText: {
    fontFamily: 'var(--font-body)',
    fontSize: '0.95rem',
    color: 'var(--text-secondary)',
    lineHeight: 1.6,
  },
  confirmActions: {
    display: 'flex',
    gap: 12,
    justifyContent: 'flex-end',
  },
  cancelBtn: {
    background: 'var(--bg-elevated)',
    border: '1px solid var(--border)',
    color: 'var(--text-secondary)',
    padding: '10px 20px',
    borderRadius: 'var(--radius-md)',
    fontSize: '0.9rem',
    cursor: 'pointer',
    fontFamily: 'var(--font-heading)',
    fontWeight: 600,
  },
  confirmDeleteBtn: {
    background: 'var(--error)',
    border: 'none',
    color: '#fff',
    padding: '10px 20px',
    borderRadius: 'var(--radius-md)',
    fontSize: '0.9rem',
    cursor: 'pointer',
    fontFamily: 'var(--font-heading)',
    fontWeight: 700,
  },
  // Lightbox
  lightbox: {
    position: 'fixed',
    inset: 0,
    background: 'rgba(0,0,0,0.92)',
    zIndex: 2000,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    cursor: 'zoom-out',
  },
  lightboxImg: {
    maxWidth: '90vw',
    maxHeight: '85vh',
    objectFit: 'contain',
    borderRadius: 'var(--radius-md)',
  },
  lightboxClose: {
    position: 'absolute',
    top: 16,
    right: 16,
    background: 'rgba(255,255,255,0.1)',
    border: '1px solid rgba(255,255,255,0.15)',
    color: '#fff',
    width: 36,
    height: 36,
    borderRadius: 'var(--radius-sm)',
    cursor: 'pointer',
    fontSize: '1rem',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
};

export default NoteCard;
