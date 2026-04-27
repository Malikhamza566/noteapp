// src/hooks/useNotes.js
// Custom hook for all Firestore note operations + Cloudinary image uploads.
// Firebase Storage has been replaced with Cloudinary (free, no card required).
//
// SETUP:
//   1. Sign up at https://cloudinary.com (free)
//   2. Dashboard → Settings → Upload → Add upload preset
//      - Set "Signing Mode" to UNSIGNED
//      - Copy the preset name
//   3. Add to your .env file:
//        VITE_CLOUDINARY_CLOUD_NAME=your_cloud_name
//        VITE_CLOUDINARY_UPLOAD_PRESET=your_unsigned_preset

import { useState, useEffect, useCallback } from 'react';
import {
  collection, addDoc, updateDoc, deleteDoc,
  doc, onSnapshot, serverTimestamp, query, orderBy,
} from 'firebase/firestore';
import { db } from '../firebase/config';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

// Read Cloudinary config from .env
const CLOUD_NAME    = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME;
const UPLOAD_PRESET = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET;
const UPLOAD_URL    = `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`;

const useNotes = () => {
  const { currentUser }           = useAuth();
  const [notes, setNotes]         = useState([]);
  const [loading, setLoading]     = useState(true);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);

  // Returns the Firestore collection ref for the current user's notes
  const notesRef = useCallback(
    () => collection(db, 'users', currentUser.uid, 'notes'),
    [currentUser]
  );

  // ─── Real-time listener ───────────────────────────────────────────────────
  useEffect(() => {
    if (!currentUser) return;

    const q = query(notesRef(), orderBy('createdAt', 'desc'));

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const fetched = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
        setNotes(fetched);
        setLoading(false);
      },
      (err) => {
        console.error('Firestore snapshot error:', err);
        toast.error('Failed to load notes.');
        setLoading(false);
      }
    );

    return unsubscribe;
  }, [currentUser, notesRef]);

  // ─── Cloudinary Upload ────────────────────────────────────────────────────
  /**
   * Uploads an image to Cloudinary using XHR for real progress events.
   * Uses an unsigned upload preset — safe to call from the browser.
   * Returns { url, publicId }.
   */
  const uploadImage = (file) =>
    new Promise((resolve, reject) => {
      if (!CLOUD_NAME || !UPLOAD_PRESET) {
        reject(new Error(
          'Cloudinary env vars missing. Add VITE_CLOUDINARY_CLOUD_NAME and ' +
          'VITE_CLOUDINARY_UPLOAD_PRESET to your .env file.'
        ));
        return;
      }

      const formData = new FormData();
      formData.append('file', file);
      formData.append('upload_preset', UPLOAD_PRESET);
      // Organise uploads per user in Cloudinary Media Library
      formData.append('folder', `nodevault/${currentUser.uid}`);

      const xhr = new XMLHttpRequest();

      xhr.upload.addEventListener('progress', (e) => {
        if (e.lengthComputable) {
          setUploadProgress(Math.round((e.loaded / e.total) * 100));
        }
      });

      xhr.addEventListener('load', () => {
        if (xhr.status === 200) {
          const data = JSON.parse(xhr.responseText);
          resolve({ url: data.secure_url, publicId: data.public_id });
        } else {
          const err = JSON.parse(xhr.responseText);
          reject(new Error(err.error?.message || 'Cloudinary upload failed.'));
        }
      });

      xhr.addEventListener('error', () =>
        reject(new Error('Network error during image upload.'))
      );

      xhr.open('POST', UPLOAD_URL);
      xhr.send(formData);

      setUploading(true);
      setUploadProgress(0);
    });

  // ─── Add Note ─────────────────────────────────────────────────────────────
  const addNote = async (noteData, imageFile) => {
    try {
      let imageUrl = null;
      let publicId = null;

      if (imageFile) {
        const result = await uploadImage(imageFile);
        imageUrl = result.url;
        publicId = result.publicId;
      }

      await addDoc(notesRef(), {
        ...noteData,
        imageUrl,
        imagePublicId: publicId,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      toast.success('Note created!');
    } catch (err) {
      console.error('Add note error:', err);
      toast.error(err.message || 'Failed to create note.');
      throw err;
    } finally {
      setUploading(false);
      setUploadProgress(0);
    }
  };

  // ─── Update Note ──────────────────────────────────────────────────────────
  const updateNote = async (noteId, updates, imageFile) => {
    try {
      let imageUrl = updates.imageUrl      ?? null;
      let publicId = updates.imagePublicId ?? null;

      // New image selected → upload it (old image remains on Cloudinary;
      // deletion needs your API secret which must stay server-side only)
      if (imageFile) {
        const result = await uploadImage(imageFile);
        imageUrl = result.url;
        publicId = result.publicId;
      }

      const noteDoc = doc(db, 'users', currentUser.uid, 'notes', noteId);
      await updateDoc(noteDoc, {
        ...updates,
        imageUrl,
        imagePublicId: publicId,
        updatedAt: serverTimestamp(),
      });

      toast.success('Note updated!');
    } catch (err) {
      console.error('Update note error:', err);
      toast.error(err.message || 'Failed to update note.');
      throw err;
    } finally {
      setUploading(false);
      setUploadProgress(0);
    }
  };

  // ─── Delete Note ──────────────────────────────────────────────────────────
  // Removes the Firestore document. The Cloudinary image becomes unreferenced
  // (safe to clean up later from Cloudinary's Media Library dashboard).
  const deleteNote = async (noteId) => {
    try {
      await deleteDoc(doc(db, 'users', currentUser.uid, 'notes', noteId));
      toast.success('Note deleted.');
    } catch (err) {
      console.error('Delete note error:', err);
      toast.error('Failed to delete note.');
      throw err;
    }
  };

  return {
    notes,
    loading,
    uploading,
    uploadProgress,
    addNote,
    updateNote,
    deleteNote,
  };
};

export default useNotes;
