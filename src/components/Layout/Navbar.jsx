// src/components/Layout/Navbar.jsx

import { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { LogOut, NotebookPen, User } from 'lucide-react';
import toast from 'react-hot-toast';

const Navbar = () => {
  const { currentUser, logout } = useAuth();
  const [loggingOut, setLoggingOut] = useState(false);

  const handleLogout = async () => {
    try {
      setLoggingOut(true);
      await logout();
      toast.success('Logged out successfully.');
    } catch {
      toast.error('Logout failed. Try again.');
    } finally {
      setLoggingOut(false);
    }
  };

  return (
    <nav style={styles.nav}>
      <div style={styles.inner} className="container">
        {/* Logo */}
        <div style={styles.logo}>
          <NotebookPen size={22} color="var(--accent)" />
          <span style={styles.logoText}>NoteVault</span>
        </div>

        {/* Right side */}
        <div style={styles.right}>
          {/* User pill */}
          <div style={styles.userPill}>
            <div style={styles.avatar}>
              <User size={14} color="var(--accent)" />
            </div>
            <span style={styles.userName}>
              {currentUser?.displayName || currentUser?.email?.split('@')[0]}
            </span>
          </div>

          {/* Logout button */}
          <button
            onClick={handleLogout}
            disabled={loggingOut}
            style={styles.logoutBtn}
            title="Logout"
          >
            <LogOut size={16} />
            <span style={styles.logoutLabel}>
              {loggingOut ? 'Logging out…' : 'Logout'}
            </span>
          </button>
        </div>
      </div>
    </nav>
  );
};

const styles = {
  nav: {
    position: 'sticky',
    top: 0,
    zIndex: 100,
    background: 'rgba(12,12,14,0.85)',
    backdropFilter: 'blur(16px)',
    WebkitBackdropFilter: 'blur(16px)',
    borderBottom: '1px solid var(--border)',
  },
  inner: {
    height: 64,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  logo: {
    display: 'flex',
    alignItems: 'center',
    gap: 10,
    textDecoration: 'none',
  },
  logoText: {
    fontFamily: 'var(--font-heading)',
    fontWeight: 700,
    fontSize: '1.1rem',
    color: 'var(--text-primary)',
    letterSpacing: '0.05em',
    textTransform: 'uppercase',
  },
  right: {
    display: 'flex',
    alignItems: 'center',
    gap: 12,
  },
  userPill: {
    display: 'flex',
    alignItems: 'center',
    gap: 8,
    background: 'var(--bg-elevated)',
    border: '1px solid var(--border)',
    borderRadius: 99,
    padding: '6px 14px 6px 8px',
  },
  avatar: {
    width: 26,
    height: 26,
    borderRadius: '50%',
    background: 'var(--accent-subtle)',
    border: '1px solid var(--accent-dim)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  userName: {
    fontFamily: 'var(--font-body)',
    fontSize: '0.85rem',
    color: 'var(--text-secondary)',
    maxWidth: 120,
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
  },
  logoutBtn: {
    background: 'var(--bg-elevated)',
    border: '1px solid var(--border)',
    color: 'var(--text-secondary)',
    padding: '8px 14px',
    borderRadius: 'var(--radius-md)',
    fontSize: '0.85rem',
    transition: 'all 0.2s',
    cursor: 'pointer',
  },
  logoutLabel: {
    fontFamily: 'var(--font-body)',
    fontWeight: 500,
  },
};

export default Navbar;
