// src/components/Layout/ProtectedRoute.jsx
// Guards routes — redirects unauthenticated users to /login

import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const ProtectedRoute = () => {
  const { currentUser } = useAuth();
  // If no logged-in user, redirect to login
  return currentUser ? <Outlet /> : <Navigate to="/login" replace />;
};

export default ProtectedRoute;
