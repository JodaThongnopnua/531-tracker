import { useState, useEffect, useCallback } from 'react';
import {
  doc,
  getDoc,
  setDoc,
  collection,
  query,
  onSnapshot,
  addDoc,
  deleteDoc,
  getDocs,
  serverTimestamp,
  writeBatch
} from 'firebase/firestore';
import { firestore } from '../config/firebase';
import { useAuth } from './useAuth';

/**
 * Custom hook for managing workout data with Firestore sync
 * Replaces useStorage with cloud sync capabilities
 */
export function useFirestore() {
  const { user } = useAuth();
  const [lifts, setLifts] = useState({
    squat: { oneRM: 0 },
    bench: { oneRM: 0 },
    deadlift: { oneRM: 0 },
    press: { oneRM: 0 }
  });
  const [prHistory, setPrHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [syncStatus, setSyncStatus] = useState('syncing'); // 'syncing' | 'synced' | 'offline' | 'error'
  const [lastSyncTime, setLastSyncTime] = useState(null);

  // Monitor online/offline status
  useEffect(() => {
    const handleOnline = () => {
      if (syncStatus === 'offline') {
        setSyncStatus('synced');
      }
    };

    const handleOffline = () => {
      setSyncStatus('offline');
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    // Set initial status
    if (!navigator.onLine) {
      setSyncStatus('offline');
    }

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [syncStatus]);

  // Set up real-time listeners for user data
  useEffect(() => {
    if (!user) {
      setLoading(false);
      return;
    }

    let liftsUnsubscribe;
    let prsUnsubscribe;

    const setupListeners = async () => {
      try {
        // Reference to user's lifts document
        const liftsDocRef = doc(firestore, 'users', user.uid, 'lifts', 'current');

        // Listen to lifts changes
        liftsUnsubscribe = onSnapshot(
          liftsDocRef,
          (docSnap) => {
            if (docSnap.exists()) {
              const data = docSnap.data();
              setLifts({
                squat: { oneRM: data.squat || 0 },
                bench: { oneRM: data.bench || 0 },
                deadlift: { oneRM: data.deadlift || 0 },
                press: { oneRM: data.press || 0 }
              });
            } else {
              // Initialize with default values if document doesn't exist
              setLifts({
                squat: { oneRM: 0 },
                bench: { oneRM: 0 },
                deadlift: { oneRM: 0 },
                press: { oneRM: 0 }
              });
            }
            setSyncStatus('synced');
            setLastSyncTime(new Date());
            setLoading(false);
          },
          (error) => {
            console.error('Error listening to lifts:', error);
            setSyncStatus('error');
            setLoading(false);
          }
        );

        // Reference to user's PRs collection
        const prsCollectionRef = collection(firestore, 'users', user.uid, 'prs');
        const prsQuery = query(prsCollectionRef);

        // Listen to PRs changes
        prsUnsubscribe = onSnapshot(
          prsQuery,
          (querySnap) => {
            const prs = [];
            querySnap.forEach((doc) => {
              prs.push({
                id: doc.id,
                ...doc.data()
              });
            });

            // Sort by date (newest first)
            prs.sort((a, b) => new Date(b.date) - new Date(a.date));

            setPrHistory(prs);
            setSyncStatus('synced');
            setLastSyncTime(new Date());
          },
          (error) => {
            console.error('Error listening to PRs:', error);
            setSyncStatus('error');
          }
        );
      } catch (error) {
        console.error('Error setting up listeners:', error);
        setSyncStatus('error');
        setLoading(false);
      }
    };

    setupListeners();

    // Cleanup function
    return () => {
      if (liftsUnsubscribe) liftsUnsubscribe();
      if (prsUnsubscribe) prsUnsubscribe();
    };
  }, [user]);

  // Update a lift's 1RM
  const updateLift = useCallback(
    async (lift, oneRM) => {
      if (!user) return;

      try {
        // Optimistic update
        setLifts((prev) => ({
          ...prev,
          [lift]: { oneRM }
        }));
        setSyncStatus('syncing');

        const liftsDocRef = doc(firestore, 'users', user.uid, 'lifts', 'current');
        await setDoc(
          liftsDocRef,
          {
            [lift]: oneRM,
            updatedAt: serverTimestamp()
          },
          { merge: true }
        );

        setSyncStatus('synced');
        setLastSyncTime(new Date());
      } catch (error) {
        console.error('Error updating lift:', error);
        setSyncStatus('error');
        // Revert optimistic update on error
        // The real-time listener will restore the correct value
      }
    },
    [user]
  );

  // Add a PR entry
  const addPR = useCallback(
    async (lift, weight, reps, e1rm) => {
      if (!user) return;

      try {
        const entry = {
          date: new Date().toISOString().split('T')[0],
          lift,
          weight,
          reps,
          e1rm,
          timestamp: serverTimestamp()
        };

        // Optimistic update
        setPrHistory((prev) => [{ ...entry, id: 'temp-' + Date.now() }, ...prev]);
        setSyncStatus('syncing');

        const prsCollectionRef = collection(firestore, 'users', user.uid, 'prs');
        await addDoc(prsCollectionRef, entry);

        setSyncStatus('synced');
        setLastSyncTime(new Date());
      } catch (error) {
        console.error('Error adding PR:', error);
        setSyncStatus('error');
        // Revert optimistic update on error
        // The real-time listener will restore the correct value
      }
    },
    [user]
  );

  // Clear PR history
  const clearPRHistory = useCallback(async () => {
    if (!user) return;

    try {
      // Optimistic update
      setPrHistory([]);
      setSyncStatus('syncing');

      const prsCollectionRef = collection(firestore, 'users', user.uid, 'prs');
      const querySnapshot = await getDocs(prsCollectionRef);

      // Use batch delete for efficiency
      const batch = writeBatch(firestore);
      querySnapshot.forEach((doc) => {
        batch.delete(doc.ref);
      });
      await batch.commit();

      setSyncStatus('synced');
      setLastSyncTime(new Date());
    } catch (error) {
      console.error('Error clearing PR history:', error);
      setSyncStatus('error');
      // Revert optimistic update on error
      // The real-time listener will restore the correct value
    }
  }, [user]);

  // Bump all lifts (add increments after cycle)
  const bumpLifts = useCallback(
    async (increments) => {
      if (!user) return;

      try {
        const newLifts = {};
        for (const [lift, data] of Object.entries(lifts)) {
          newLifts[lift] = data.oneRM + (increments[lift] || 0);
        }

        // Optimistic update
        setLifts((prev) => {
          const updated = {};
          for (const [lift, oneRM] of Object.entries(newLifts)) {
            updated[lift] = { oneRM };
          }
          return updated;
        });
        setSyncStatus('syncing');

        const liftsDocRef = doc(firestore, 'users', user.uid, 'lifts', 'current');
        await setDoc(
          liftsDocRef,
          {
            ...newLifts,
            updatedAt: serverTimestamp()
          },
          { merge: true }
        );

        setSyncStatus('synced');
        setLastSyncTime(new Date());
      } catch (error) {
        console.error('Error bumping lifts:', error);
        setSyncStatus('error');
        // Revert optimistic update on error
        // The real-time listener will restore the correct value
      }
    },
    [user, lifts]
  );

  return {
    lifts,
    prHistory,
    loading,
    syncStatus,
    lastSyncTime,
    updateLift,
    addPR,
    clearPRHistory,
    bumpLifts
  };
}
