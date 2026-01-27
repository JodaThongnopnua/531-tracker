/**
 * Profile Manager
 * Manages multiple user profiles on a single device using localStorage
 * Security note: Only stores userId, email, and displayName - no tokens or passwords
 */

const PROFILES_KEY = '531-tracker-profiles';
const ACTIVE_PROFILE_KEY = '531-tracker-active-profile';

/**
 * Get all saved profiles
 * @returns {Array} Array of profile objects
 */
export function getProfiles() {
  try {
    const stored = localStorage.getItem(PROFILES_KEY);
    if (stored) {
      return JSON.parse(stored);
    }
  } catch (err) {
    console.error('Error loading profiles:', err);
  }
  return [];
}

/**
 * Save a profile (or update if it already exists)
 * @param {Object} profile - { userId, email, displayName }
 */
export function saveProfile(profile) {
  try {
    const profiles = getProfiles();

    // Check if profile already exists
    const existingIndex = profiles.findIndex(p => p.userId === profile.userId);

    if (existingIndex >= 0) {
      // Update existing profile
      profiles[existingIndex] = {
        ...profiles[existingIndex],
        ...profile,
        lastActive: new Date().toISOString()
      };
    } else {
      // Add new profile
      profiles.push({
        ...profile,
        lastActive: new Date().toISOString()
      });
    }

    localStorage.setItem(PROFILES_KEY, JSON.stringify(profiles));
  } catch (err) {
    console.error('Error saving profile:', err);
  }
}

/**
 * Remove a profile
 * @param {string} userId
 */
export function removeProfile(userId) {
  try {
    const profiles = getProfiles();
    const filtered = profiles.filter(p => p.userId !== userId);
    localStorage.setItem(PROFILES_KEY, JSON.stringify(filtered));

    // If this was the active profile, clear it
    const activeProfile = getActiveProfile();
    if (activeProfile === userId) {
      localStorage.removeItem(ACTIVE_PROFILE_KEY);
    }
  } catch (err) {
    console.error('Error removing profile:', err);
  }
}

/**
 * Set the active profile
 * @param {string} userId
 */
export function setActiveProfile(userId) {
  try {
    localStorage.setItem(ACTIVE_PROFILE_KEY, userId);

    // Update lastActive timestamp
    const profiles = getProfiles();
    const profile = profiles.find(p => p.userId === userId);
    if (profile) {
      saveProfile(profile);
    }
  } catch (err) {
    console.error('Error setting active profile:', err);
  }
}

/**
 * Get the active profile ID
 * @returns {string|null}
 */
export function getActiveProfile() {
  try {
    return localStorage.getItem(ACTIVE_PROFILE_KEY);
  } catch (err) {
    console.error('Error getting active profile:', err);
    return null;
  }
}

/**
 * Clear all profiles (useful for testing/debugging)
 */
export function clearAllProfiles() {
  try {
    localStorage.removeItem(PROFILES_KEY);
    localStorage.removeItem(ACTIVE_PROFILE_KEY);
  } catch (err) {
    console.error('Error clearing profiles:', err);
  }
}
