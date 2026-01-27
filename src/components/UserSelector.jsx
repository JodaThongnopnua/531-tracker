import React, { useState } from 'react';
import { useAuth } from '../hooks/useAuth';

export default function UserSelector() {
  const { user, profiles, signOut, removeProfile } = useAuth();
  const [isOpen, setIsOpen] = useState(false);

  const handleSignOut = async () => {
    try {
      await signOut();
      setIsOpen(false);
    } catch (error) {
      console.error('Error signing out:', error);
    }
  };

  const handleRemoveProfile = async (e, userId) => {
    e.stopPropagation();

    if (window.confirm('Remove this profile from this device?')) {
      try {
        await removeProfile(userId);
      } catch (error) {
        console.error('Error removing profile:', error);
      }
    }
  };

  if (!user) return null;

  return (
    <div className="relative">
      {/* Current User Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center space-x-2 px-3 py-2 bg-gray-700 hover:bg-gray-600 rounded-lg transition-colors"
      >
        <div className="w-6 h-6 bg-blue-600 rounded-full flex items-center justify-center text-sm font-medium">
          {(user.displayName || user.email || 'U')[0].toUpperCase()}
        </div>
        <span className="text-sm font-medium hidden sm:inline">
          {user.displayName || user.email?.split('@')[0]}
        </span>
        <svg
          className={`w-4 h-4 transition-transform ${isOpen ? 'rotate-180' : ''}`}
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M19 9l-7 7-7-7"
          />
        </svg>
      </button>

      {/* Dropdown Menu */}
      {isOpen && (
        <>
          {/* Backdrop */}
          <div
            className="fixed inset-0 z-10"
            onClick={() => setIsOpen(false)}
          ></div>

          {/* Menu */}
          <div className="absolute right-0 mt-2 w-64 bg-gray-800 border border-gray-700 rounded-lg shadow-xl z-20 overflow-hidden">
            {/* Current User Info */}
            <div className="px-4 py-3 border-b border-gray-700">
              <p className="text-xs text-gray-400">Signed in as</p>
              <p className="text-sm font-medium truncate">{user.displayName || 'User'}</p>
              <p className="text-xs text-gray-500 truncate">{user.email}</p>
            </div>

            {/* Profiles List */}
            {profiles.length > 1 && (
              <div className="border-b border-gray-700">
                <div className="px-4 py-2 text-xs text-gray-400">
                  Other profiles on this device
                </div>
                {profiles
                  .filter(p => p.userId !== user.uid)
                  .map(profile => (
                    <div
                      key={profile.userId}
                      className="px-4 py-2 hover:bg-gray-700 flex items-center justify-between group"
                    >
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium truncate">
                          {profile.displayName}
                        </p>
                        <p className="text-xs text-gray-500 truncate">
                          {profile.email}
                        </p>
                      </div>
                      <button
                        onClick={(e) => handleRemoveProfile(e, profile.userId)}
                        className="ml-2 p-1 text-gray-500 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-opacity"
                        title="Remove profile"
                      >
                        <svg
                          className="w-4 h-4"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M6 18L18 6M6 6l12 12"
                          />
                        </svg>
                      </button>
                    </div>
                  ))}
              </div>
            )}

            {/* Actions */}
            <div className="py-1">
              <button
                onClick={handleSignOut}
                className="w-full px-4 py-2 text-sm text-left hover:bg-gray-700 flex items-center space-x-2 text-red-400"
              >
                <svg
                  className="w-4 h-4"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"
                  />
                </svg>
                <span>Sign Out</span>
              </button>
            </div>

            {/* Info */}
            <div className="px-4 py-2 bg-gray-900 text-xs text-gray-500">
              Sign out to switch to a different account
            </div>
          </div>
        </>
      )}
    </div>
  );
}
