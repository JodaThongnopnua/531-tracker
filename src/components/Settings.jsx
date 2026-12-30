import React, { useState } from 'react';
import { useAuth } from '../hooks/useAuth';
import { calculateTM, formatLiftName } from '../utils/calculations';
import { prHistoryToCsv, downloadCsv } from '../utils/exportCsv';

const LIFTS = ['squat', 'bench', 'deadlift', 'press'];

function LiftInput({ lift, oneRM, onUpdate }) {
  const tm = calculateTM(oneRM);

  const adjust = (amount) => {
    onUpdate(lift, Math.max(45, oneRM + amount));
  };

  return (
    <div className="bg-gray-700 rounded-xl p-4">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-lg font-bold capitalize">{formatLiftName(lift)}</h3>
        <div className="text-gray-400 text-sm">
          TM: <span className="text-blue-400 font-bold">{tm} lbs</span>
        </div>
      </div>

      {/* Input with value */}
      <div className="mb-3">
        <input
          type="number"
          value={oneRM}
          onChange={(e) => onUpdate(lift, Number(e.target.value))}
          step={5}
          min={45}
          className="w-full bg-gray-800 rounded-lg px-4 py-4 text-3xl font-bold text-center"
        />
      </div>

      {/* Adjustment buttons */}
      <div className="grid grid-cols-4 gap-2">
        <button
          onClick={() => adjust(-10)}
          className="py-3 bg-gray-600 hover:bg-gray-500 active:bg-gray-400 rounded-lg text-lg font-bold"
        >
          -10
        </button>
        <button
          onClick={() => adjust(-5)}
          className="py-3 bg-gray-600 hover:bg-gray-500 active:bg-gray-400 rounded-lg text-lg font-bold"
        >
          -5
        </button>
        <button
          onClick={() => adjust(5)}
          className="py-3 bg-gray-600 hover:bg-gray-500 active:bg-gray-400 rounded-lg text-lg font-bold"
        >
          +5
        </button>
        <button
          onClick={() => adjust(10)}
          className="py-3 bg-gray-600 hover:bg-gray-500 active:bg-gray-400 rounded-lg text-lg font-bold"
        >
          +10
        </button>
      </div>
    </div>
  );
}

export default function Settings({ lifts, prHistory, onUpdateLift, onBumpLifts, syncStatus, lastSyncTime }) {
  const [showReset, setShowReset] = useState(false);
  const { user, signOut } = useAuth();

  const handleSignOut = async () => {
    if (window.confirm('Sign out of your account?')) {
      try {
        await signOut();
      } catch (error) {
        console.error('Error signing out:', error);
      }
    }
  };

  const getSyncStatusText = () => {
    if (!lastSyncTime) return 'Not synced yet';

    const seconds = Math.floor((new Date() - lastSyncTime) / 1000);

    if (seconds < 10) return 'Synced just now';
    if (seconds < 60) return `Synced ${seconds}s ago`;

    const minutes = Math.floor(seconds / 60);
    if (minutes < 60) return `Synced ${minutes}m ago`;

    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `Synced ${hours}h ago`;

    const days = Math.floor(hours / 24);
    return `Synced ${days}d ago`;
  };

  const handleExport = () => {
    const date = new Date().toISOString().split('T')[0];
    downloadCsv(prHistoryToCsv(prHistory), `531-workouts-${date}.csv`);
  };

  const handleCycleBump = () => {
    // Standard progression: 10 lbs for lower body, 5 lbs for upper body
    onBumpLifts({
      squat: 10,
      deadlift: 10,
      bench: 5,
      press: 5
    });
  };

  return (
    <div className="space-y-4">
      {/* Account Info */}
      <div className="bg-gray-800 rounded-xl p-6">
        <h2 className="text-xl font-bold mb-4">Account</h2>

        <div className="space-y-3">
          <div>
            <p className="text-sm text-gray-400">Signed in as</p>
            <p className="font-medium">{user?.displayName || 'User'}</p>
            <p className="text-sm text-gray-500">{user?.email}</p>
          </div>

          <div className="pt-3 border-t border-gray-700">
            <p className="text-sm text-gray-400 mb-1">Sync Status</p>
            <p className="text-sm">
              {syncStatus === 'synced' && (
                <span className="text-green-400">{getSyncStatusText()}</span>
              )}
              {syncStatus === 'syncing' && (
                <span className="text-blue-400">Syncing...</span>
              )}
              {syncStatus === 'offline' && (
                <span className="text-yellow-400">Offline</span>
              )}
              {syncStatus === 'error' && (
                <span className="text-red-400">Sync error</span>
              )}
            </p>
          </div>

          <button
            onClick={handleSignOut}
            className="w-full py-2 bg-gray-700 hover:bg-gray-600 rounded-lg text-sm text-red-400 font-medium"
          >
            Sign Out
          </button>
        </div>
      </div>

      {/* 1RM Settings */}
      <div className="bg-gray-800 rounded-xl p-6">
        <h2 className="text-xl font-bold mb-4">1RM Settings</h2>
        <p className="text-gray-400 text-sm mb-4">
          Training Max (TM) is automatically calculated as 90% of your 1RM, rounded to the nearest 5 lbs.
        </p>

        <div className="space-y-4">
          {LIFTS.map(lift => (
            <LiftInput
              key={lift}
              lift={lift}
              oneRM={lifts[lift].oneRM}
              onUpdate={onUpdateLift}
            />
          ))}
        </div>
      </div>

      {/* Cycle Completion */}
      <div className="bg-gray-800 rounded-xl p-6">
        <h2 className="text-xl font-bold mb-2">End of Cycle</h2>
        <p className="text-gray-400 text-sm mb-4">
          After completing a 4-week cycle, bump your 1RMs to continue progressing.
        </p>

        <button
          onClick={handleCycleBump}
          className="w-full py-3 bg-green-600 hover:bg-green-500 rounded-lg font-bold"
        >
          Bump 1RMs (+10 lower / +5 upper)
        </button>

        <div className="mt-4 grid grid-cols-2 gap-2 text-center text-sm">
          <div className="bg-gray-700 rounded-lg py-2">
            <div className="text-gray-400">Squat</div>
            <div className="text-green-400 font-bold">+10 lbs</div>
          </div>
          <div className="bg-gray-700 rounded-lg py-2">
            <div className="text-gray-400">Deadlift</div>
            <div className="text-green-400 font-bold">+10 lbs</div>
          </div>
          <div className="bg-gray-700 rounded-lg py-2">
            <div className="text-gray-400">Bench</div>
            <div className="text-green-400 font-bold">+5 lbs</div>
          </div>
          <div className="bg-gray-700 rounded-lg py-2">
            <div className="text-gray-400">Press</div>
            <div className="text-green-400 font-bold">+5 lbs</div>
          </div>
        </div>
      </div>

      {/* Export */}
      <div className="bg-gray-800 rounded-xl p-6">
        <h2 className="text-xl font-bold mb-2">Export Data</h2>
        <p className="text-gray-400 text-sm mb-4">
          Download your logged workouts ({prHistory.length} {prHistory.length === 1 ? 'entry' : 'entries'}) as a CSV file.
        </p>

        <button
          onClick={handleExport}
          disabled={prHistory.length === 0}
          className="w-full py-3 bg-blue-600 hover:bg-blue-500 disabled:bg-gray-700 disabled:text-gray-500 rounded-lg font-bold"
        >
          Export Workouts (CSV)
        </button>
      </div>

      {/* Info */}
      <div className="bg-gray-800 rounded-xl p-6">
        <h2 className="text-xl font-bold mb-2">About</h2>
        <p className="text-gray-400 text-sm">
          Your workout data is automatically synced across all your devices using Firebase.
          Changes are saved in real-time and work offline.
        </p>
      </div>
    </div>
  );
}
