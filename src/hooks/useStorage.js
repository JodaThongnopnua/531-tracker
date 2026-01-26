import { useState, useEffect, useCallback } from 'react';

const STORAGE_KEY = '531-tracker-data';

// Default data structure
const DEFAULT_DATA = {
  currentUser: 'kris',
  users: {
    kris: {
      lifts: {
        squat: { oneRM: 275 },
        bench: { oneRM: 175 },
        deadlift: { oneRM: 300 },
        press: { oneRM: 120 }
      },
      prHistory: []
    },
    joda: {
      lifts: {
        squat: { oneRM: 235 },
        bench: { oneRM: 210 },
        deadlift: { oneRM: 285 },
        press: { oneRM: 160 }
      },
      prHistory: []
    }
  }
};

/**
 * Load data from localStorage
 * @returns {object}
 */
function loadData() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      const parsed = JSON.parse(stored);
      // Merge with defaults to ensure all fields exist
      return {
        ...DEFAULT_DATA,
        ...parsed,
        users: {
          ...DEFAULT_DATA.users,
          ...parsed.users
        }
      };
    }
  } catch (e) {
    console.error('Error loading data from localStorage:', e);
  }
  return DEFAULT_DATA;
}

/**
 * Save data to localStorage
 * @param {object} data
 */
function saveData(data) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch (e) {
    console.error('Error saving data to localStorage:', e);
  }
}

/**
 * Custom hook for managing app data with localStorage persistence
 * @returns {object}
 */
export function useStorage() {
  const [data, setData] = useState(loadData);

  // Save to localStorage whenever data changes
  useEffect(() => {
    saveData(data);
  }, [data]);

  // Get current user's data
  const currentUserData = data.users[data.currentUser];

  // Switch user
  const switchUser = useCallback((username) => {
    setData(prev => ({
      ...prev,
      currentUser: username
    }));
  }, []);

  // Update a lift's 1RM for current user
  const updateLift = useCallback((lift, oneRM) => {
    setData(prev => ({
      ...prev,
      users: {
        ...prev.users,
        [prev.currentUser]: {
          ...prev.users[prev.currentUser],
          lifts: {
            ...prev.users[prev.currentUser].lifts,
            [lift]: { oneRM }
          }
        }
      }
    }));
  }, []);

  // Add a PR entry for current user
  const addPR = useCallback((lift, weight, reps, e1rm) => {
    const entry = {
      date: new Date().toISOString().split('T')[0],
      lift,
      weight,
      reps,
      e1rm
    };

    setData(prev => ({
      ...prev,
      users: {
        ...prev.users,
        [prev.currentUser]: {
          ...prev.users[prev.currentUser],
          prHistory: [...prev.users[prev.currentUser].prHistory, entry]
        }
      }
    }));
  }, []);

  // Clear PR history for current user
  const clearPRHistory = useCallback(() => {
    setData(prev => ({
      ...prev,
      users: {
        ...prev.users,
        [prev.currentUser]: {
          ...prev.users[prev.currentUser],
          prHistory: []
        }
      }
    }));
  }, []);

  // Bump all lifts after cycle (add suggested increments)
  const bumpLifts = useCallback((increments) => {
    setData(prev => {
      const currentLifts = prev.users[prev.currentUser].lifts;
      const newLifts = {};

      for (const [lift, data] of Object.entries(currentLifts)) {
        newLifts[lift] = {
          oneRM: data.oneRM + (increments[lift] || 0)
        };
      }

      return {
        ...prev,
        users: {
          ...prev.users,
          [prev.currentUser]: {
            ...prev.users[prev.currentUser],
            lifts: newLifts
          }
        }
      };
    });
  }, []);

  // Reset all data to defaults
  const resetData = useCallback(() => {
    setData(DEFAULT_DATA);
  }, []);

  return {
    data,
    currentUser: data.currentUser,
    currentUserData,
    users: Object.keys(data.users),
    switchUser,
    updateLift,
    addPR,
    clearPRHistory,
    bumpLifts,
    resetData
  };
}
