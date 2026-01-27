import React, { createContext, useState, useEffect } from 'react';
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut as firebaseSignOut,
  onAuthStateChanged,
  GoogleAuthProvider,
  signInWithPopup,
  updateProfile
} from 'firebase/auth';
import { auth } from '../config/firebase';
import { saveProfile, getProfiles, removeProfile, setActiveProfile } from '../services/profileManager';

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [profiles, setProfiles] = useState([]);

  // Load profiles on mount
  useEffect(() => {
    setProfiles(getProfiles());
  }, []);

  // Listen for auth state changes
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
      setLoading(false);

      // Save profile if user is signed in
      if (firebaseUser) {
        saveProfile({
          userId: firebaseUser.uid,
          email: firebaseUser.email,
          displayName: firebaseUser.displayName || firebaseUser.email
        });
        setActiveProfile(firebaseUser.uid);
        setProfiles(getProfiles());
      }
    });

    return unsubscribe;
  }, []);

  // Sign up with email and password
  const signUp = async (email, password, displayName) => {
    try {
      setError(null);
      const result = await createUserWithEmailAndPassword(auth, email, password);

      // Update display name if provided
      if (displayName) {
        await updateProfile(result.user, { displayName });
      }

      return result.user;
    } catch (err) {
      setError(err.message);
      throw err;
    }
  };

  // Sign in with email and password
  const signIn = async (email, password) => {
    try {
      setError(null);
      const result = await signInWithEmailAndPassword(auth, email, password);
      return result.user;
    } catch (err) {
      setError(err.message);
      throw err;
    }
  };

  // Sign in with Google
  const signInWithGoogle = async () => {
    try {
      setError(null);
      const provider = new GoogleAuthProvider();
      const result = await signInWithPopup(auth, provider);
      return result.user;
    } catch (err) {
      setError(err.message);
      throw err;
    }
  };

  // Sign out
  const signOut = async () => {
    try {
      setError(null);
      await firebaseSignOut(auth);
    } catch (err) {
      setError(err.message);
      throw err;
    }
  };

  // Switch to a different profile
  const switchProfile = async (userId) => {
    try {
      setError(null);

      // Find the profile
      const profile = profiles.find(p => p.userId === userId);
      if (!profile) {
        throw new Error('Profile not found');
      }

      // If it's the current user, do nothing
      if (user && user.uid === userId) {
        return;
      }

      // Sign out current user first
      if (user) {
        await firebaseSignOut(auth);
      }

      // Note: Switching profiles requires the user to sign in again
      // We can't automatically sign in without storing passwords (security risk)
      // So we'll just sign out and let them sign in again
      setActiveProfile(userId);

    } catch (err) {
      setError(err.message);
      throw err;
    }
  };

  // Remove a profile
  const removeProfileById = async (userId) => {
    try {
      // If it's the current user, sign them out first
      if (user && user.uid === userId) {
        await firebaseSignOut(auth);
      }

      removeProfile(userId);
      setProfiles(getProfiles());
    } catch (err) {
      setError(err.message);
      throw err;
    }
  };

  const value = {
    user,
    loading,
    error,
    profiles,
    signUp,
    signIn,
    signInWithGoogle,
    signOut,
    switchProfile,
    removeProfile: removeProfileById
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}
