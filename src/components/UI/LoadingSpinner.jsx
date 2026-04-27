// src/components/UI/LoadingSpinner.jsx

const LoadingSpinner = ({ size = 40, message = 'Loading…' }) => (
  <div style={styles.wrapper}>
    <div
      style={{
        ...styles.spinner,
        width: size,
        height: size,
      }}
    />
    {message && <p style={styles.message}>{message}</p>}
  </div>
);

const styles = {
  wrapper: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 16,
    padding: 48,
  },
  spinner: {
    borderRadius: '50%',
    border: '3px solid var(--bg-overlay)',
    borderTop: '3px solid var(--accent)',
    animation: 'spin 0.8s linear infinite',
  },
  message: {
    fontFamily: 'DM Sans, sans-serif',
    color: 'var(--text-muted)',
    fontSize: '0.9rem',
  },
};

export default LoadingSpinner;
