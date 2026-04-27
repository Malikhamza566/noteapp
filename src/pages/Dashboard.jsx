// src/pages/Dashboard.jsx
// Main protected page — shows notes list and new-note CTA

import { useState } from 'react';
import { Plus } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import useNotes from '../hooks/useNotes';
import Navbar from '../components/Layout/Navbar';
import NotesList from '../components/Notes/NotesList';
import Modal from '../components/UI/Modal';
import NoteForm from '../components/Notes/NoteForm';

const Dashboard = () => {
  const { currentUser }                             = useAuth();
  const { notes, loading, uploading, uploadProgress, addNote } = useNotes();
  const [createOpen, setCreateOpen]                = useState(false);

  const handleCreate = async (noteData, imageFile) => {
    await addNote(noteData, imageFile);
    setCreateOpen(false);
  };

  // Greeting based on time of day
  const greeting = () => {
    const h = new Date().getHours();
    if (h < 12) return 'Good morning';
    if (h < 17) return 'Good afternoon';
    return 'Good evening';
  };

  const firstName = currentUser?.displayName?.split(' ')[0]
    || currentUser?.email?.split('@')[0]
    || 'there';

  return (
    <div style={styles.page}>
      <Navbar />

      <main style={styles.main} className="container">
        {/* ── Page Header ── */}
        <div style={styles.header}>
          <div>
            <p style={styles.greeting}>{greeting()}, {firstName} 👋</p>
            <h1 style={styles.title}>Your Notes</h1>
          </div>

          {/* New Note button */}
          <button
            onClick={() => setCreateOpen(true)}
            style={styles.newBtn}
          >
            <Plus size={18} />
            New Note
          </button>
        </div>

        {/* ── Stats strip ── */}
        {!loading && notes.length > 0 && (
          <div style={styles.statsStrip} className="animate-fade-in">
            <StatPill
              value={notes.length}
              label="Total"
              color="var(--accent)"
            />
            {['personal','work','ideas','study','other'].map((cat) => {
              const count = notes.filter((n) => n.category === cat).length;
              return count > 0 ? (
                <StatPill
                  key={cat}
                  value={count}
                  label={cat.charAt(0).toUpperCase() + cat.slice(1)}
                  color={`var(--cat-${cat})`}
                />
              ) : null;
            })}
          </div>
        )}

        {/* ── Notes List ── */}
        <NotesList notes={notes} loading={loading} />
      </main>

      {/* ── Create Note Modal ── */}
      <Modal
        isOpen={createOpen}
        onClose={() => setCreateOpen(false)}
        title="New Note"
      >
        <NoteForm
          onSubmit={handleCreate}
          uploading={uploading}
          uploadProgress={uploadProgress}
        />
      </Modal>
    </div>
  );
};

// Small stat pill component
const StatPill = ({ value, label, color }) => (
  <div style={{ ...pillStyles.pill, borderColor: `${color}30`, background: `${color}08` }}>
    <span style={{ ...pillStyles.value, color }}>{value}</span>
    <span style={pillStyles.label}>{label}</span>
  </div>
);

const pillStyles = {
  pill: {
    display: 'flex',
    alignItems: 'center',
    gap: 6,
    padding: '6px 14px',
    borderRadius: 99,
    border: '1px solid',
  },
  value: {
    fontFamily: 'var(--font-heading)',
    fontWeight: 700,
    fontSize: '0.9rem',
    letterSpacing: '0.05em',
  },
  label: {
    fontFamily: 'var(--font-body)',
    fontSize: '0.7rem',
    textTransform: 'uppercase',
    color: 'var(--text-muted)',
    letterSpacing: '0.08em',
  },
};

const styles = {
  page: {
    minHeight: '100vh',
    background: 'var(--bg-base)',
  },
  main: {
    paddingTop: 36,
    paddingBottom: 60,
  },
  header: {
    display: 'flex',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    marginBottom: 24,
    flexWrap: 'wrap',
    gap: 16,
  },
  greeting: {
    fontFamily: 'var(--font-body)',
    color: 'var(--text-muted)',
    fontSize: '0.8rem',
    marginBottom: 4,
    textTransform: 'uppercase',
    letterSpacing: '0.1em',
  },
  title: {
    fontFamily: 'var(--font-heading)',
    fontWeight: 700,
    fontSize: 'clamp(1.5rem, 3vw, 2rem)',
    color: 'var(--text-primary)',
    letterSpacing: '0.05em',
    textTransform: 'uppercase',
  },
  newBtn: {
    background: 'var(--accent)',
    color: 'var(--text-inverse)',
    padding: '11px 22px',
    fontSize: '0.9rem',
    borderRadius: 'var(--radius-md)',
    fontWeight: 700,
    cursor: 'pointer',
    boxShadow: '0 4px 14px rgba(245,158,11,0.25)',
    fontFamily: 'var(--font-heading)',
    transition: 'all 0.2s',
    flexShrink: 0,
  },
  statsStrip: {
    display: 'flex',
    gap: 8,
    marginBottom: 28,
    flexWrap: 'wrap',
  },
};

export default Dashboard;
