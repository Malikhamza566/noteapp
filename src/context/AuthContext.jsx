// src/context/AuthContext.jsx
// Global authentication context using React Context API
// Wraps the entire app so any component can access the current user

import { createContext, useContext, useEffect, useState } from 'react';
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  updateProfile,
} from 'firebase/auth';
import { auth } from '../firebase/config';

// Create the context
const AuthContext = createContext(null);

// Custom hook — clean way to consume the context in any component
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within an AuthProvider');
  return context;
};

// Provider component — wrap your app with this
export const AuthProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading]         = useState(true); // true until Firebase resolves

  // Sign up with email + password, then set displayName
  const signup = async (email, password, displayName) => {
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    await updateProfile(userCredential.user, { displayName });
    return userCredential;
  };

  // Log in with email + password
  const login = (email, password) =>
    signInWithEmailAndPassword(auth, email, password);

  // Sign out
  const logout = () => signOut(auth);

  // Listen for auth state changes (handles refresh, tab re-open, etc.)
  useEffect(() => {
    // Safety timeout: if Firebase never responds (e.g. invalid config),
    // stop loading after 5 seconds so the app doesn't show a blank page.
    const timeout = setTimeout(() => {
      if (loading) {
        console.warn('Firebase auth timed out — check your .env credentials.');
        setLoading(false);
      }
    }, 5000);

    const unsubscribe = onAuthStateChanged(
      auth,
      (user) => {
        clearTimeout(timeout);
        setCurrentUser(user);
        setLoading(false);
      },
      (error) => {
        // If onAuthStateChanged errors (bad config, network issue, etc.)
        console.error('Firebase auth error:', error);
        clearTimeout(timeout);
        setLoading(false);
      }
    );

    // Cleanup listener + timeout when provider unmounts
    return () => {
      clearTimeout(timeout);
      unsubscribe();
    };
  }, []);

  const value = { currentUser, signup, login, logout, loading };

  // Don't render children until Firebase has resolved the initial auth state
  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
};
