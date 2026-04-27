# 📓 NoteVault — Notes App with Cloud Storage

A full-stack notes application built with **React (Vite)**, **Firebase** (Auth + Firestore + Storage).
Dark themed, fully responsive, production-ready.

---

## ✨ Features

- 🔐 **Authentication** — Email/password signup & login with protected routes
- 📝 **Full CRUD** — Create, edit, delete notes in real-time
- 🖼️ **Image Upload** — Attach images to notes via Firebase Storage
- 🔍 **Search** — Search notes by title or content
- 🏷️ **Categories** — Personal, Work, Ideas, Study, Other with color coding
- ⚡ **Real-time sync** — Powered by Firestore's `onSnapshot`
- 📱 **Responsive** — Works on all screen sizes
- 🌙 **Dark theme** — Premium dark UI with amber accents

---

## 📁 Folder Structure

```
notes-app/
├── public/
│   └── favicon.svg
├── src/
│   ├── components/
│   │   ├── Auth/               # (reserved for future auth components)
│   │   ├── Layout/
│   │   │   ├── Navbar.jsx      # Top navigation with user info + logout
│   │   │   └── ProtectedRoute.jsx  # Route guard for authenticated users
│   │   ├── Notes/
│   │   │   ├── NoteCard.jsx    # Individual note card (edit/delete/lightbox)
│   │   │   ├── NoteForm.jsx    # Reusable create/edit form with image upload
│   │   │   └── NotesList.jsx   # Search, filter, and grid renderer
│   │   └── UI/
│   │       ├── LoadingSpinner.jsx
│   │       └── Modal.jsx       # Accessible modal with backdrop + keyboard close
│   ├── context/
│   │   └── AuthContext.jsx     # React Context for auth state
│   ├── firebase/
│   │   └── config.js           # Firebase initialization (reads from .env)
│   ├── hooks/
│   │   └── useNotes.js         # All Firestore + Storage operations
│   ├── pages/
│   │   ├── Dashboard.jsx       # Main notes view (protected)
│   │   ├── LoginPage.jsx
│   │   └── SignupPage.jsx
│   ├── styles/
│   │   └── globals.css         # Design tokens, reset, animations
│   ├── App.jsx                 # Router setup
│   └── main.jsx                # React entry point
├── .env.example                # Environment variable template
├── .gitignore
├── firebase.json               # Firebase Hosting config
├── index.html
├── package.json
└── vite.config.js
```

---

## 🚀 Local Setup — Step by Step

### Step 1: Create Firebase Project

1. Go to [Firebase Console](https://console.firebase.google.com)
2. Click **"Add project"** → name it (e.g. `nodevault-app`) → Create
3. In the left sidebar, enable these services:

**Authentication:**
- Build → Authentication → Get Started
- Sign-in method → Email/Password → Enable → Save

**Firestore Database:**
- Build → Firestore Database → Create database
- Choose **"Start in test mode"** (we'll add rules below) → Next → Enable

**Storage:**
- Build → Storage → Get started
- Start in test mode → Next → Done

### Step 2: Get Firebase Config

1. Project Settings (⚙️) → General → Your Apps
2. Click **`</>`** (Web app) → Register app → Copy the config object
3. You'll need: `apiKey`, `authDomain`, `projectId`, `storageBucket`, `messagingSenderId`, `appId`

### Step 3: Clone & Install

```bash
# Clone or copy this project folder
cd notes-app

# Install all dependencies
npm install
```

### Step 4: Configure Environment Variables

```bash
# Copy the example env file
cp .env.example .env
```

Open `.env` and fill in your Firebase credentials:

```env
VITE_FIREBASE_API_KEY=AIzaSy...
VITE_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your-project-id
VITE_FIREBASE_STORAGE_BUCKET=your-project.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=123456789
VITE_FIREBASE_APP_ID=1:123456789:web:abc123
```

> ⚠️ **Never commit `.env` to git.** It's already in `.gitignore`.

### Step 5: Set Firestore Security Rules

In Firebase Console → Firestore → Rules tab, replace the default with:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Users can only read/write their own notes
    match /users/{userId}/notes/{noteId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
  }
}
```

### Step 6: Set Storage Security Rules

In Firebase Console → Storage → Rules tab:

```javascript
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    // Users can only access their own uploaded files
    match /users/{userId}/{allPaths=**} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
  }
}
```

### Step 7: Run the App

```bash
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) — the app is live! 🎉

---

## 🌐 Deployment to Firebase Hosting

### Step 1: Install Firebase CLI

```bash
npm install -g firebase-tools
```

### Step 2: Login to Firebase

```bash
firebase login
```

### Step 3: Initialize Hosting (only once)

```bash
firebase init hosting
```

When prompted:
- Select your Firebase project
- Public directory: **`dist`**
- Configure as SPA: **Yes**
- Overwrite `dist/index.html`: **No**

### Step 4: Build & Deploy

```bash
# Build production bundle
npm run build

# Deploy to Firebase Hosting
firebase deploy --only hosting
```

Your app will be live at:
```
https://your-project-id.web.app
```

---

## 🔒 Security Checklist

- [x] Firebase credentials stored in `.env` (not in code)
- [x] `.env` in `.gitignore`
- [x] Firestore rules restrict users to their own notes only
- [x] Storage rules restrict users to their own files only
- [x] Authentication required for all notes operations
- [x] Client-side route protection via `ProtectedRoute`
- [x] File size validation (5MB max for images)

---

## 🛠️ Customization

### Change the accent color
In `src/styles/globals.css`, update:
```css
--accent: #F59E0B;  /* Change to any color, e.g. #6366F1 for purple */
```

### Add a new category
In `src/components/Notes/NoteForm.jsx`, add to `CATEGORIES` array:
```js
{ value: 'health', label: '🏃 Health', color: '#F43F5E' },
```
Then add the CSS variable in `globals.css`:
```css
--cat-health: #F43F5E;
```

---

## 📦 Dependencies

| Package | Purpose |
|---|---|
| `firebase` | Auth, Firestore, Storage |
| `react-router-dom` | Client-side routing |
| `react-hot-toast` | Toast notifications |
| `lucide-react` | Icon set |
| `date-fns` | Date formatting |

---

## 🧠 Architecture Notes

- **AuthContext** uses `onAuthStateChanged` to persist sessions across refreshes
- **useNotes** uses `onSnapshot` for real-time updates — no manual refresh needed
- Notes are stored at `users/{uid}/notes/{noteId}` in Firestore
- Images are stored at `users/{uid}/notes/{timestamp}_{filename}` in Storage
- When a note is deleted, its associated image is also removed from Storage
- When a note's image is replaced, the old image is deleted from Storage
