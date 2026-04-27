// src/firebase/config.js
// Firebase initialization — reads credentials from .env (never hardcode keys!)

import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
// Note: Firebase Storage is NOT used — images are handled by Cloudinary instead.

const firebaseConfig = {
  apiKey:            import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain:        import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId:         import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket:     import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId:             import.meta.env.VITE_FIREBASE_APP_ID,
};

// Warn if Firebase credentials are still placeholders
if (!firebaseConfig.apiKey || firebaseConfig.apiKey === 'your_api_key_here') {
  console.warn(
    '⚠️ Firebase credentials are missing or still set to placeholders.\n' +
    '   Update your .env file with real values from:\n' +
    '   Firebase Console → Project Settings → General → Your Apps → SDK setup'
  );
}

// Initialize Firebase app
const app = initializeApp(firebaseConfig);

// Export Auth and Firestore (Storage replaced by Cloudinary)
export const auth = getAuth(app);
export const db   = getFirestore(app);

export default app;
