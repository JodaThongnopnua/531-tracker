import React, { useState } from 'react';
import { useFirestore } from './hooks/useFirestore';
import { useAuth } from './hooks/useAuth';
import ErrorBoundary from './components/ErrorBoundary';
import AuthGuard from './components/AuthGuard';
import SyncStatus from './components/SyncStatus';
import OfflineBanner from './components/OfflineBanner';
import UserSelector from './components/UserSelector';
import TodayWorkout from './components/TodayWorkout';
import PlateCalculator from './components/PlateCalculator';
import PRTracker from './components/PRTracker';
import ProgressChart from './components/ProgressChart';
import Settings from './components/Settings';

const TABS = [
  { id: 'workout', label: 'Workout', icon: '🏋️' },
  { id: 'plates', label: 'Plates', icon: '⚖️' },
  { id: 'pr', label: 'PRs', icon: '🏆' },
  { id: 'chart', label: 'Chart', icon: '📈' },
  { id: 'settings', label: 'Settings', icon: '⚙️' }
];

export default function App() {
  const [activeTab, setActiveTab] = useState('workout');

  const { user } = useAuth();
  const {
    lifts,
    prHistory,
    loading,
    syncStatus,
    lastSyncTime,
    updateLift,
    addPR,
    clearPRHistory,
    bumpLifts
  } = useFirestore();

  const renderContent = () => {
    // Show loading state while fetching data
    if (loading) {
      return (
        <div className="flex items-center justify-center py-12">
          <div className="text-center">
            <svg
              className="animate-spin h-8 w-8 text-blue-500 mx-auto mb-2"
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
            <p className="text-gray-400">Loading workout data...</p>
          </div>
        </div>
      );
    }

    switch (activeTab) {
      case 'workout':
        return <TodayWorkout lifts={lifts} />;
      case 'plates':
        return <PlateCalculator />;
      case 'pr':
        return (
          <PRTracker
            prHistory={prHistory}
            onAddPR={addPR}
            onClearHistory={clearPRHistory}
          />
        );
      case 'chart':
        return (
          <ProgressChart
            prHistory={prHistory}
            lifts={lifts}
          />
        );
      case 'settings':
        return (
          <Settings
            lifts={lifts}
            prHistory={prHistory}
            onUpdateLift={updateLift}
            onBumpLifts={bumpLifts}
            syncStatus={syncStatus}
            lastSyncTime={lastSyncTime}
          />
        );
      default:
        return null;
    }
  };

  return (
    <ErrorBoundary>
      <AuthGuard>
        <div className="min-h-screen bg-gray-900 text-gray-100">
        {/* Offline Banner */}
        <OfflineBanner syncStatus={syncStatus} />

        {/* Header */}
        <header className="bg-gray-800 border-b border-gray-700 sticky top-0 z-10">
          <div className="max-w-2xl mx-auto px-4 py-3">
            <div className="flex items-center justify-between">
              <h1 className="text-xl font-bold">5-3-1 Tracker</h1>
              <div className="flex items-center space-x-3">
                <SyncStatus status={syncStatus} lastSyncTime={lastSyncTime} />
                <UserSelector />
              </div>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="max-w-2xl mx-auto px-4 py-4 pb-24">
          {renderContent()}
        </main>

        {/* Bottom Navigation */}
        <nav className="fixed bottom-0 left-0 right-0 bg-gray-800 border-t border-gray-700 pb-safe">
          <div className="max-w-2xl mx-auto flex">
            {TABS.map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex-1 py-3 text-center transition-colors active:bg-gray-600 ${
                  activeTab === tab.id
                    ? 'text-blue-400 bg-gray-700/50'
                    : 'text-gray-400'
                }`}
              >
                <div className="text-xl">{tab.icon}</div>
                <div className="text-xs mt-1">{tab.label}</div>
              </button>
            ))}
          </div>
        </nav>
        </div>
      </AuthGuard>
    </ErrorBoundary>
  );
}
