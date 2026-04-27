// src/pages/LoginPage.jsx

import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Eye, EyeOff, LogIn, NotebookPen } from 'lucide-react';
import toast from 'react-hot-toast';

const LoginPage = () => {
  const { login }    = useAuth();
  const navigate     = useNavigate();

  const [email,    setEmail]    = useState('');
  const [password, setPassword] = useState('');
  const [showPwd,  setShowPwd]  = useState(false);
  const [loading,  setLoading]  = useState(false);
  const [error,    setError]    = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await login(email, password);
      toast.success('Welcome back!');
      navigate('/');
    } catch (err) {
      // Firebase error codes → human-friendly messages
      const msg =
        err.code === 'auth/user-not-found'  ? 'No account found with this email.' :
        err.code === 'auth/wrong-password'  ? 'Incorrect password. Try again.' :
        err.code === 'auth/invalid-email'   ? 'Please enter a valid email address.' :
        err.code === 'auth/too-many-requests' ? 'Too many attempts. Try again later.' :
        'Login failed. Please check your credentials.';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.page}>
      {/* Background decoration */}
      <div style={styles.bgOrb1} />
      <div style={styles.bgOrb2} />

      <div style={styles.card} className="animate-scale-in">
        {/* Logo */}
        <div style={styles.logoRow}>
          <div style={styles.logoIcon}>
            <NotebookPen size={24} color="var(--accent)" />
          </div>
          <span style={styles.logoText}>NoteVault</span>
        </div>

        <h1 style={styles.heading}>Welcome back</h1>
        <p style={styles.subheading}>Sign in to your notes</p>

        {/* Error message */}
        {error && (
          <div style={styles.errorBox} className="animate-fade-in">
            <span>⚠ {error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} style={styles.form} noValidate>
          {/* Email */}
          <div style={styles.field}>
            <label style={styles.label}>Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              required
              autoComplete="email"
              autoFocus
            />
          </div>

          {/* Password */}
          <div style={styles.field}>
            <label style={styles.label}>Password</label>
            <div style={styles.pwdWrapper}>
              <input
                type={showPwd ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                required
                autoComplete="current-password"
                style={{ paddingRight: 44 }}
              />
              <button
                type="button"
                onClick={() => setShowPwd((v) => !v)}
                style={styles.eyeBtn}
                tabIndex={-1}
              >
                {showPwd ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          {/* Submit */}
          <button type="submit" disabled={loading || !email || !password} style={styles.submitBtn}>
            {loading ? (
              <span style={{ animation: 'pulse 1.2s infinite' }}>Signing in…</span>
            ) : (
              <>
                <LogIn size={16} />
                Sign In
              </>
            )}
          </button>
        </form>

        <p style={styles.switchText}>
          Don&apos;t have an account?{' '}
          <Link to="/signup" style={styles.link}>Create one →</Link>
        </p>
      </div>
    </div>
  );
};

const styles = {
  page: {
    minHeight: '100vh',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    background: 'var(--bg-base)',
    position: 'relative',
    overflow: 'hidden',
  },
  bgOrb1: {
    position: 'absolute',
    width: 500,
    height: 500,
    borderRadius: '50%',
    background: 'radial-gradient(circle, rgba(245,158,11,0.06) 0%, transparent 70%)',
    top: '-20%',
    right: '-10%',
    pointerEvents: 'none',
  },
  bgOrb2: {
    position: 'absolute',
    width: 400,
    height: 400,
    borderRadius: '50%',
    background: 'radial-gradient(circle, rgba(99,102,241,0.05) 0%, transparent 70%)',
    bottom: '-10%',
    left: '-5%',
    pointerEvents: 'none',
  },
  card: {
    background: 'var(--bg-surface)',
    border: '1px solid var(--border)',
    borderRadius: 'var(--radius-xl)',
    padding: '40px 36px',
    width: '100%',
    maxWidth: 440,
    boxShadow: 'var(--shadow-lg)',
    position: 'relative',
    zIndex: 1,
  },
  logoRow: {
    display: 'flex',
    alignItems: 'center',
    gap: 10,
    marginBottom: 28,
    justifyContent: 'center',
  },
  logoIcon: {
    width: 40,
    height: 40,
    background: 'var(--accent-subtle)',
    border: '1px solid var(--accent-dim)',
    borderRadius: 'var(--radius-md)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoText: {
    fontFamily: 'var(--font-heading)',
    fontWeight: 700,
    fontSize: '1.25rem',
    letterSpacing: '0.1em',
    textTransform: 'uppercase',
    color: 'var(--text-primary)',
  },
  heading: {
    fontFamily: 'var(--font-heading)',
    fontWeight: 700,
    fontSize: '1.6rem',
    color: 'var(--text-primary)',
    marginBottom: 6,
    textAlign: 'center',
    letterSpacing: '0.02em',
    textTransform: 'uppercase',
  },
  subheading: {
    fontFamily: 'var(--font-body)',
    color: 'var(--text-muted)',
    fontSize: '0.95rem',
    textAlign: 'center',
    marginBottom: 28,
  },
  errorBox: {
    background: 'rgba(239,68,68,0.1)',
    border: '1px solid rgba(239,68,68,0.3)',
    color: '#FCA5A5',
    padding: '10px 14px',
    borderRadius: 'var(--radius-md)',
    fontSize: '0.875rem',
    marginBottom: 20,
    fontFamily: 'var(--font-body)',
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: 18,
  },
  field: {
    display: 'flex',
    flexDirection: 'column',
    gap: 6,
  },
  label: {
    fontFamily: 'var(--font-heading)',
    fontWeight: 500,
    fontSize: '0.75rem',
    color: 'var(--text-secondary)',
    letterSpacing: '0.12em',
    textTransform: 'uppercase',
  },
  pwdWrapper: {
    position: 'relative',
  },
  eyeBtn: {
    position: 'absolute',
    right: 12,
    top: '50%',
    transform: 'translateY(-50%)',
    background: 'none',
    border: 'none',
    color: 'var(--text-muted)',
    cursor: 'pointer',
    padding: 4,
    display: 'flex',
    alignItems: 'center',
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
    boxShadow: '0 4px 14px rgba(245,158,11,0.3)',
    transition: 'all 0.2s',
    fontFamily: 'var(--font-heading)',
  },
  switchText: {
    fontFamily: 'var(--font-body)',
    textAlign: 'center',
    color: 'var(--text-muted)',
    fontSize: '0.9rem',
    marginTop: 24,
  },
  link: {
    color: 'var(--accent)',
    textDecoration: 'none',
    fontWeight: 500,
  },
};

export default LoginPage;
