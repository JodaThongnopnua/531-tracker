import React, { useEffect, useState } from 'react';

/**
 * OfflineBanner component
 * Shows a banner when the app is offline
 * Auto-dismisses when back online
 */
export default function OfflineBanner({ syncStatus }) {
  const [show, setShow] = useState(false);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    if (syncStatus === 'offline') {
      setShow(true);
      setDismissed(false);
    } else if (syncStatus === 'synced' && show) {
      // Auto-dismiss after a short delay when back online
      const timer = setTimeout(() => {
        setShow(false);
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, [syncStatus, show]);

  if (!show || dismissed) return null;

  return (
    <div className="bg-yellow-900/50 border-b border-yellow-700 px-4 py-3">
      <div className="max-w-2xl mx-auto flex items-center justify-between">
        <div className="flex items-center space-x-3">
          {syncStatus === 'offline' ? (
            <>
              <svg
                className="w-5 h-5 text-yellow-400"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M3 15a4 4 0 004 4h9a5 5 0 10-.1-9.999 5.002 5.002 0 10-9.78 2.096A4.001 4.001 0 003 15z"
                />
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M3 19l18-18"
                />
              </svg>
              <div>
                <p className="text-sm font-medium text-yellow-200">
                  You're offline
                </p>
                <p className="text-xs text-yellow-300">
                  Changes will sync when you're back online
                </p>
              </div>
            </>
          ) : (
            <>
              <svg
                className="w-5 h-5 text-green-400"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M5 13l4 4L19 7"
                />
              </svg>
              <div>
                <p className="text-sm font-medium text-green-200">
                  Back online
                </p>
                <p className="text-xs text-green-300">
                  Syncing your changes...
                </p>
              </div>
            </>
          )}
        </div>

        <button
          onClick={() => setDismissed(true)}
          className="text-yellow-400 hover:text-yellow-300"
        >
          <svg
            className="w-5 h-5"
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
    </div>
  );
}
