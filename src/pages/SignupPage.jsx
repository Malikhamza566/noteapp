// src/pages/SignupPage.jsx

import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Eye, EyeOff, UserPlus, NotebookPen } from 'lucide-react';
import toast from 'react-hot-toast';

const SignupPage = () => {
  const { signup } = useAuth();
  const navigate   = useNavigate();

  const [displayName, setDisplayName] = useState('');
  const [email,       setEmail]       = useState('');
  const [password,    setPassword]    = useState('');
  const [confirmPwd,  setConfirmPwd]  = useState('');
  const [showPwd,     setShowPwd]     = useState(false);
  const [loading,     setLoading]     = useState(false);
  const [error,       setError]       = useState('');

  // Password strength indicator
  const pwdStrength = () => {
    if (!password) return { level: 0, label: '', color: 'transparent' };
    if (password.length < 6)  return { level: 1, label: 'Too short', color: '#EF4444' };
    if (password.length < 8)  return { level: 2, label: 'Weak',      color: '#F59E0B' };
    const hasUpper   = /[A-Z]/.test(password);
    const hasNum     = /\d/.test(password);
    const hasSpecial = /[^A-Za-z0-9]/.test(password);
    if (hasUpper && hasNum && hasSpecial) return { level: 4, label: 'Strong',   color: '#22C55E' };
    if (hasNum || hasSpecial)             return { level: 3, label: 'Good',     color: '#84CC16' };
    return { level: 2, label: 'Weak', color: '#F59E0B' };
  };

  const strength = pwdStrength();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (password !== confirmPwd) {
      return setError("Passwords don't match.");
    }
    if (password.length < 6) {
      return setError('Password must be at least 6 characters.');
    }

    setLoading(true);
    try {
      await signup(email, password, displayName.trim() || email.split('@')[0]);
      toast.success('Account created! Welcome 🎉');
      navigate('/');
    } catch (err) {
      const msg =
        err.code === 'auth/email-already-in-use' ? 'An account with this email already exists.' :
        err.code === 'auth/invalid-email'        ? 'Please enter a valid email address.' :
        err.code === 'auth/weak-password'        ? 'Password is too weak.' :
        'Signup failed. Please try again.';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  const canSubmit = email && password && confirmPwd && !loading;

  return (
    <div style={styles.page}>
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

        <h1 style={styles.heading}>Create account</h1>
        <p style={styles.subheading}>Start organizing your thoughts</p>

        {error && (
          <div style={styles.errorBox} className="animate-fade-in">
            ⚠ {error}
          </div>
        )}

        <form onSubmit={handleSubmit} style={styles.form} noValidate>
          {/* Display name */}
          <div style={styles.field}>
            <label style={styles.label}>Your Name</label>
            <input
              type="text"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              placeholder="John Doe"
              autoFocus
              maxLength={50}
            />
          </div>

          {/* Email */}
          <div style={styles.field}>
            <label style={styles.label}>Email <span style={styles.required}>*</span></label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              required
              autoComplete="email"
            />
          </div>

          {/* Password */}
          <div style={styles.field}>
            <label style={styles.label}>Password <span style={styles.required}>*</span></label>
            <div style={styles.pwdWrapper}>
              <input
                type={showPwd ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimum 6 characters"
                required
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

            {/* Strength bar */}
            {password && (
              <div style={styles.strengthRow}>
                <div style={styles.strengthTrack}>
                  {[1, 2, 3, 4].map((i) => (
                    <div
                      key={i}
                      style={{
                        ...styles.strengthSegment,
                        background: i <= strength.level ? strength.color : 'var(--bg-overlay)',
                      }}
                    />
                  ))}
                </div>
                <span style={{ ...styles.strengthLabel, color: strength.color }}>
                  {strength.label}
                </span>
              </div>
            )}
          </div>

          {/* Confirm Password */}
          <div style={styles.field}>
            <label style={styles.label}>Confirm Password <span style={styles.required}>*</span></label>
            <input
              type={showPwd ? 'text' : 'password'}
              value={confirmPwd}
              onChange={(e) => setConfirmPwd(e.target.value)}
              placeholder="Repeat your password"
              required
              style={{
                borderColor: confirmPwd && confirmPwd !== password
                  ? 'var(--error)'
                  : undefined,
              }}
            />
            {confirmPwd && confirmPwd !== password && (
              <span style={styles.matchError}>Passwords don't match</span>
            )}
          </div>

          <button type="submit" disabled={!canSubmit} style={styles.submitBtn}>
            {loading ? (
              <span style={{ animation: 'pulse 1.2s infinite' }}>Creating account…</span>
            ) : (
              <>
                <UserPlus size={16} />
                Create Account
              </>
            )}
          </button>
        </form>

        <p style={styles.switchText}>
          Already have an account?{' '}
          <Link to="/login" style={styles.link}>Sign in →</Link>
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
    left: '-10%',
    pointerEvents: 'none',
  },
  bgOrb2: {
    position: 'absolute',
    width: 400,
    height: 400,
    borderRadius: '50%',
    background: 'radial-gradient(circle, rgba(129,140,248,0.05) 0%, transparent 70%)',
    bottom: '-10%',
    right: '-5%',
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
    fontFamily: 'Syne, sans-serif',
    fontWeight: 800,
    fontSize: '1.4rem',
    letterSpacing: '-0.02em',
    color: 'var(--text-primary)',
  },
  heading: {
    fontFamily: 'Syne, sans-serif',
    fontWeight: 800,
    fontSize: '1.75rem',
    color: 'var(--text-primary)',
    marginBottom: 6,
    textAlign: 'center',
  },
  subheading: {
    fontFamily: 'DM Sans, sans-serif',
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
    fontFamily: 'DM Sans, sans-serif',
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
    fontFamily: 'Syne, sans-serif',
    fontWeight: 600,
    fontSize: '0.82rem',
    color: 'var(--text-secondary)',
    letterSpacing: '0.04em',
    textTransform: 'uppercase',
  },
  required: { color: 'var(--accent)' },
  pwdWrapper: { position: 'relative' },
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
  strengthRow: {
    display: 'flex',
    alignItems: 'center',
    gap: 8,
    marginTop: 4,
  },
  strengthTrack: {
    display: 'flex',
    gap: 4,
    flex: 1,
  },
  strengthSegment: {
    height: 4,
    flex: 1,
    borderRadius: 99,
    transition: 'background 0.3s',
  },
  strengthLabel: {
    fontSize: '0.75rem',
    fontFamily: 'DM Sans, sans-serif',
    minWidth: 50,
    textAlign: 'right',
  },
  matchError: {
    color: 'var(--error)',
    fontSize: '0.8rem',
    fontFamily: 'DM Sans, sans-serif',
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
    fontFamily: 'Syne, sans-serif',
  },
  switchText: {
    fontFamily: 'DM Sans, sans-serif',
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

export default SignupPage;
