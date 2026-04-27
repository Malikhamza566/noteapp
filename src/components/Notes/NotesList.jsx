// src/components/Notes/NotesList.jsx
// Renders the search bar, category filter, notes grid, and empty states.

import { useState, useMemo } from 'react';
import { Search, SlidersHorizontal, FileX } from 'lucide-react';
import NoteCard from './NoteCard';
import LoadingSpinner from '../UI/LoadingSpinner';
import { CATEGORIES } from './NoteForm';

const ALL_FILTER = { value: 'all', label: '📋 All Notes' };
const FILTER_OPTIONS = [ALL_FILTER, ...CATEGORIES];

// Skeleton placeholder cards while loading
const SkeletonCard = () => (
  <div style={skeletonStyles.card}>
    <div style={skeletonStyles.bar}   className="skeleton" />
    <div style={skeletonStyles.img}   className="skeleton" />
    <div style={skeletonStyles.body}>
      <div style={{ ...skeletonStyles.line, width: '40%', height: 14 }} className="skeleton" />
      <div style={{ ...skeletonStyles.line, width: '80%', height: 18 }} className="skeleton" />
      <div style={{ ...skeletonStyles.line, width: '100%', height: 12 }} className="skeleton" />
      <div style={{ ...skeletonStyles.line, width: '70%', height: 12 }} className="skeleton" />
    </div>
  </div>
);

const NotesList = ({ notes, loading }) => {
  const [searchQuery,     setSearchQuery]     = useState('');
  const [categoryFilter,  setCategoryFilter]  = useState('all');

  // Derive filtered notes from search + category filter
  const filteredNotes = useMemo(() => {
    let result = notes;

    // Filter by category
    if (categoryFilter !== 'all') {
      result = result.filter((n) => n.category === categoryFilter);
    }

    // Filter by search query (case-insensitive title match)
    const q = searchQuery.trim().toLowerCase();
    if (q) {
      result = result.filter(
        (n) => n.title.toLowerCase().includes(q) || n.content?.toLowerCase().includes(q)
      );
    }

    return result;
  }, [notes, searchQuery, categoryFilter]);

  if (loading) {
    return (
      <div>
        <div style={styles.skeletonGrid}>
          {[1, 2, 3, 4, 5, 6].map((i) => <SkeletonCard key={i} />)}
        </div>
      </div>
    );
  }

  return (
    <div>
      {/* ── Search & Filter Bar ── */}
      <div style={styles.toolbar}>
        {/* Search */}
        <div style={styles.searchWrapper}>
          <Search size={16} style={styles.searchIcon} />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search notes by title or content…"
            style={styles.searchInput}
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              style={styles.clearBtn}
              title="Clear search"
            >
              ✕
            </button>
          )}
        </div>

        {/* Category filter */}
        <div style={styles.filterWrapper}>
          <SlidersHorizontal size={16} color="var(--text-muted)" style={{ flexShrink: 0 }} />
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            style={styles.filterSelect}
          >
            {FILTER_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* ── Stats row ── */}
      <div style={styles.statsRow}>
        <span style={styles.stats}>
          {filteredNotes.length} {filteredNotes.length === 1 ? 'note' : 'notes'}
          {(searchQuery || categoryFilter !== 'all') && (
            <span style={styles.filterTag}>
              {searchQuery && ` matching "${searchQuery}"`}
              {categoryFilter !== 'all' && ` in ${categoryFilter}`}
            </span>
          )}
        </span>
        {(searchQuery || categoryFilter !== 'all') && (
          <button
            onClick={() => { setSearchQuery(''); setCategoryFilter('all'); }}
            style={styles.clearAllBtn}
          >
            Clear filters
          </button>
        )}
      </div>

      {/* ── Empty State ── */}
      {filteredNotes.length === 0 ? (
        <div style={styles.emptyState}>
          <FileX size={48} color="var(--text-muted)" />
          <h3 style={styles.emptyTitle}>
            {notes.length === 0 ? 'No notes yet' : 'No matching notes'}
          </h3>
          <p style={styles.emptyText}>
            {notes.length === 0
              ? 'Create your first note using the button above.'
              : 'Try adjusting your search or filter.'}
          </p>
        </div>
      ) : (
        /* ── Notes Grid ── */
        <div style={styles.grid}>
          {filteredNotes.map((note) => (
            <NoteCard key={note.id} note={note} />
          ))}
        </div>
      )}
    </div>
  );
};

const styles = {
  toolbar: {
    display: 'flex',
    gap: 12,
    marginBottom: 16,
    flexWrap: 'wrap',
  },
  searchWrapper: {
    position: 'relative',
    flex: '1 1 260px',
    display: 'flex',
    alignItems: 'center',
  },
  searchIcon: {
    position: 'absolute',
    left: 14,
    color: 'var(--text-muted)',
    pointerEvents: 'none',
    zIndex: 1,
  },
  searchInput: {
    paddingLeft: 42,
    paddingRight: 36,
    width: '100%',
    height: 44,
    borderRadius: 'var(--radius-md)',
  },
  clearBtn: {
    position: 'absolute',
    right: 10,
    background: 'var(--bg-overlay)',
    border: '1px solid var(--border)',
    color: 'var(--text-muted)',
    width: 22,
    height: 22,
    borderRadius: 4,
    cursor: 'pointer',
    fontSize: '0.7rem',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 0,
  },
  filterWrapper: {
    display: 'flex',
    alignItems: 'center',
    gap: 8,
    flex: '0 0 auto',
    background: 'var(--bg-elevated)',
    border: '1px solid var(--border)',
    borderRadius: 'var(--radius-md)',
    padding: '0 14px',
    height: 44,
  },
  filterSelect: {
    background: 'transparent',
    border: 'none',
    color: 'var(--text-primary)',
    fontSize: '0.9rem',
    cursor: 'pointer',
    padding: '0 4px',
    height: '100%',
    width: 'auto',
  },
  statsRow: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 24,
  },
  stats: {
    fontFamily: 'var(--font-body)',
    fontSize: '0.8rem',
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
    color: 'var(--text-muted)',
  },
  filterTag: {
    color: 'var(--accent)',
  },
  clearAllBtn: {
    background: 'none',
    border: 'none',
    color: 'var(--accent)',
    fontSize: '0.8rem',
    cursor: 'pointer',
    fontFamily: 'var(--font-body)',
    textDecoration: 'underline',
    padding: 0,
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
    gap: 20,
  },
  skeletonGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
    gap: 20,
    marginTop: 20,
  },
  emptyState: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '80px 24px',
    gap: 16,
    textAlign: 'center',
  },
  emptyTitle: {
    fontFamily: 'var(--font-heading)',
    fontWeight: 600,
    fontSize: '1.2rem',
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
    color: 'var(--text-secondary)',
  },
  emptyText: {
    fontFamily: 'var(--font-body)',
    color: 'var(--text-muted)',
    fontSize: '0.9rem',
    maxWidth: 320,
  },
};

const skeletonStyles = {
  card: {
    background: 'var(--bg-surface)',
    border: '1px solid var(--border)',
    borderRadius: 'var(--radius-lg)',
    overflow: 'hidden',
  },
  bar:  { height: 3 },
  img:  { height: 140 },
  body: { padding: 18, display: 'flex', flexDirection: 'column', gap: 12 },
  line: { borderRadius: 6 },
};

export default NotesList;
