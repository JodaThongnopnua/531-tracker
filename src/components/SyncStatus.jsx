import React from 'react';

/**
 * SyncStatus component
 * Shows visual indicator of sync state in app header
 */
export default function SyncStatus({ status, lastSyncTime }) {
  const getStatusConfig = () => {
    switch (status) {
      case 'syncing':
        return {
          icon: (
            <svg
              className="animate-spin h-4 w-4"
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
            >
              <circle
                className="opacity-25"
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                strokeWidth="4"
              ></circle>
              <path
                className="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
              ></path>
            </svg>
          ),
          text: 'Syncing...',
          color: 'text-blue-400'
        };

      case 'synced':
        return {
          icon: (
            <svg
              className="h-4 w-4"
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
          ),
          text: lastSyncTime
            ? `Synced ${getTimeAgo(lastSyncTime)}`
            : 'Synced',
          color: 'text-green-400'
        };

      case 'offline':
        return {
          icon: (
            <svg
              className="h-4 w-4"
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
          ),
          text: 'Offline',
          color: 'text-yellow-400'
        };

      case 'error':
        return {
          icon: (
            <svg
              className="h-4 w-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
              />
            </svg>
          ),
          text: 'Sync Error',
          color: 'text-red-400'
        };

      default:
        return {
          icon: null,
          text: '',
          color: 'text-gray-400'
        };
    }
  };

  const config = getStatusConfig();

  return (
    <div
      className={`flex items-center space-x-1 text-xs ${config.color}`}
      title={config.text}
    >
      {config.icon}
      <span className="hidden sm:inline">{config.text}</span>
    </div>
  );
}

/**
 * Helper function to format time ago
 */
function getTimeAgo(date) {
  const seconds = Math.floor((new Date() - date) / 1000);

  if (seconds < 10) return 'just now';
  if (seconds < 60) return `${seconds}s ago`;

  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;

  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;

  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}
