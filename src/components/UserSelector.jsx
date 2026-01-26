import React from 'react';

export default function UserSelector({ currentUser, users, onSwitch }) {
  return (
    <div className="flex gap-2">
      {users.map(user => (
        <button
          key={user}
          onClick={() => onSwitch(user)}
          className={`px-4 py-2 rounded-lg font-medium capitalize transition-colors ${
            currentUser === user
              ? 'bg-blue-600 text-white'
              : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
          }`}
        >
          {user}
        </button>
      ))}
    </div>
  );
}
