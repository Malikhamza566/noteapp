// src/App.jsx
// Root component — sets up React Router and auth-protected routes

import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/Layout/ProtectedRoute';
import Dashboard from './pages/Dashboard';
import LoginPage from './pages/LoginPage';
import SignupPage from './pages/SignupPage';

const App = () => (
  <BrowserRouter>
    <AuthProvider>
      {/* Toast notifications — positioned top-right */}
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 3500,
          style: {
            background:  'var(--bg-elevated)',
            color:       'var(--text-primary)',
            border:      '1px solid var(--border)',
            borderRadius: '2px',
            fontFamily:  'var(--font-body)',
            fontSize:    '0.8rem',
            letterSpacing: '0.02em',
            textTransform: 'uppercase',
            boxShadow:   'var(--shadow-md)',
          },
          success: {
            iconTheme: { primary: 'var(--accent)', secondary: 'var(--bg-base)' },
          },
          error: {
            iconTheme: { primary: '#EF4444', secondary: 'var(--bg-base)' },
          },
        }}
      />

      <Routes>
        {/* Public routes */}
        <Route path="/login"  element={<LoginPage />}  />
        <Route path="/signup" element={<SignupPage />} />

        {/* Protected routes — requires auth */}
        <Route element={<ProtectedRoute />}>
          <Route path="/" element={<Dashboard />} />
        </Route>

        {/* Catch-all → redirect to home */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AuthProvider>
  </BrowserRouter>
);

export default App;
