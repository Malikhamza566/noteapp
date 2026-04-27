// src/components/Notes/NoteForm.jsx
// Shared form for both creating and editing notes.
// Handles title, content, category, and optional image upload.

import { useState, useRef } from 'react';
import { ImagePlus, X, Loader2 } from 'lucide-react';

export const CATEGORIES = [
  { value: 'personal', label: '👤 Personal', color: 'var(--cat-personal)' },
  { value: 'work',     label: '💼 Work',     color: 'var(--cat-work)' },
  { value: 'ideas',    label: '💡 Ideas',    color: 'var(--cat-ideas)' },
  { value: 'study',    label: '📚 Study',    color: 'var(--cat-study)' },
  { value: 'other',    label: '📌 Other',    color: 'var(--cat-other)' },
];

const NoteForm = ({ initialData = {}, onSubmit, uploading, uploadProgress }) => {
  const [title,    setTitle]    = useState(initialData.title    || '');
  const [content,  setContent]  = useState(initialData.content  || '');
  const [category, setCategory] = useState(initialData.category || 'personal');
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(initialData.imageUrl || null);
  const [removeImage, setRemoveImage]   = useState(false);
  const [submitting, setSubmitting]     = useState(false);
  const fileInputRef = useRef(null);

  // Handle image file selection + local preview
  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // 5MB size guard
    if (file.size > 5 * 1024 * 1024) {
      alert('Image must be under 5MB.');
      return;
    }

    setImageFile(file);
    setRemoveImage(false);
    const reader = new FileReader();
    reader.onloadend = () => setImagePreview(reader.result);
    reader.readAsDataURL(file);
  };

  const handleRemoveImage = () => {
    setImageFile(null);
    setImagePreview(null);
    setRemoveImage(true);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim()) return;

    setSubmitting(true);
    try {
      const noteData = {
        title:    title.trim(),
        content:  content.trim(),
        category,
        // If user removed image, clear URL so it gets removed
        imageUrl:  removeImage ? null : (initialData.imageUrl || null),
        imagePath: removeImage ? null : (initialData.imagePath || null),
      };
      await onSubmit(noteData, imageFile, removeImage ? null : initialData.imagePath);
    } finally {
      setSubmitting(false);
    }
  };

  const isLoading = submitting || uploading;
  const isEdit    = !!initialData.title;

  return (
    <form onSubmit={handleSubmit} style={styles.form} noValidate>

      {/* Title */}
      <div style={styles.field}>
        <label style={styles.label}>Title <span style={styles.required}>*</span></label>
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Give your note a title…"
          required
          maxLength={100}
          style={styles.input}
        />
        <span style={styles.charCount}>{title.length}/100</span>
      </div>

      {/* Category */}
      <div style={styles.field}>
        <label style={styles.label}>Category</label>
        <select value={category} onChange={(e) => setCategory(e.target.value)} style={styles.select}>
          {CATEGORIES.map((cat) => (
            <option key={cat.value} value={cat.value}>
              {cat.label}
            </option>
          ))}
        </select>
      </div>

      {/* Content */}
      <div style={styles.field}>
        <label style={styles.label}>Content</label>
        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="Write your note here…"
          rows={5}
          maxLength={2000}
          style={styles.textarea}
        />
        <span style={styles.charCount}>{content.length}/2000</span>
      </div>

      {/* Image Upload */}
      <div style={styles.field}>
        <label style={styles.label}>Image <span style={styles.optional}>(optional, max 5MB)</span></label>

        {imagePreview ? (
          <div style={styles.previewWrapper}>
            <img src={imagePreview} alt="Preview" style={styles.preview} />
            <button type="button" onClick={handleRemoveImage} style={styles.removeBtn}>
              <X size={14} /> Remove
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            style={styles.uploadBtn}
          >
            <ImagePlus size={18} />
            Choose Image
          </button>
        )}

        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/gif"
          onChange={handleImageChange}
          style={{ display: 'none' }}
        />

        {/* Upload progress bar */}
        {uploading && (
          <div style={styles.progressWrapper}>
            <div style={{ ...styles.progressBar, width: `${uploadProgress}%` }} />
            <span style={styles.progressLabel}>Uploading… {uploadProgress}%</span>
          </div>
        )}
      </div>

      {/* Submit */}
      <button
        type="submit"
        disabled={!title.trim() || isLoading}
        style={styles.submitBtn}
      >
        {isLoading ? (
          <>
            <Loader2 size={16} style={{ animation: 'spin 0.8s linear infinite' }} />
            {uploading ? `Uploading ${uploadProgress}%…` : 'Saving…'}
          </>
        ) : (
          isEdit ? 'Save Changes' : 'Create Note'
        )}
      </button>
    </form>
  );
};

const styles = {
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: 20,
  },
  field: {
    display: 'flex',
    flexDirection: 'column',
    gap: 6,
    position: 'relative',
  },
  label: {
    fontFamily: 'Syne, sans-serif',
    fontWeight: 600,
    fontSize: '0.85rem',
    color: 'var(--text-secondary)',
    letterSpacing: '0.03em',
    textTransform: 'uppercase',
  },
  required: { color: 'var(--accent)', marginLeft: 2 },
  optional: {
    fontFamily: 'DM Sans, sans-serif',
    fontWeight: 400,
    textTransform: 'none',
    fontSize: '0.8rem',
    color: 'var(--text-muted)',
  },
  input: {},
  select: { cursor: 'pointer' },
  textarea: { minHeight: 120 },
  charCount: {
    alignSelf: 'flex-end',
    fontSize: '0.75rem',
    color: 'var(--text-muted)',
    marginTop: -2,
  },
  uploadBtn: {
    background: 'var(--bg-elevated)',
    border: '1.5px dashed var(--border)',
    color: 'var(--text-secondary)',
    padding: '14px 20px',
    borderRadius: 'var(--radius-md)',
    fontSize: '0.9rem',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    gap: 8,
    transition: 'all 0.2s',
    fontFamily: 'DM Sans, sans-serif',
    width: '100%',
    justifyContent: 'center',
  },
  previewWrapper: {
    position: 'relative',
    display: 'inline-block',
    width: '100%',
  },
  preview: {
    width: '100%',
    maxHeight: 200,
    objectFit: 'cover',
    borderRadius: 'var(--radius-md)',
    border: '1px solid var(--border)',
  },
  removeBtn: {
    position: 'absolute',
    top: 8,
    right: 8,
    background: 'rgba(0,0,0,0.75)',
    border: '1px solid rgba(255,255,255,0.1)',
    color: '#fff',
    padding: '5px 10px',
    borderRadius: 99,
    fontSize: '0.78rem',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    gap: 4,
    fontFamily: 'DM Sans, sans-serif',
  },
  progressWrapper: {
    marginTop: 8,
    background: 'var(--bg-elevated)',
    borderRadius: 99,
    height: 6,
    overflow: 'hidden',
    position: 'relative',
  },
  progressBar: {
    height: '100%',
    background: 'linear-gradient(90deg, var(--accent-dim), var(--accent))',
    borderRadius: 99,
    transition: 'width 0.3s ease',
  },
  progressLabel: {
    position: 'absolute',
    top: 10,
    left: 0,
    fontSize: '0.75rem',
    color: 'var(--text-muted)',
  },
  submitBtn: {
    background: 'var(--accent)',
    color: 'var(--text-inverse)',
    padding: '13px 24px',
    fontSize: '0.95rem',
    borderRadius: 'var(--radius-md)',
    fontWeight: 700,
    cursor: 'pointer',
    marginTop: 4,
    transition: 'all 0.2s',
    boxShadow: '0 4px 14px rgba(245,158,11,0.3)',
  },
};

export default NoteForm;
