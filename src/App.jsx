import React, { useState } from 'react';
import { useStorage } from './hooks/useStorage';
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

  const {
    currentUser,
    currentUserData,
    users,
    switchUser,
    updateLift,
    addPR,
    clearPRHistory,
    bumpLifts,
    resetData
  } = useStorage();

  const renderContent = () => {
    switch (activeTab) {
      case 'workout':
        return <TodayWorkout lifts={currentUserData.lifts} />;
      case 'plates':
        return <PlateCalculator />;
      case 'pr':
        return (
          <PRTracker
            prHistory={currentUserData.prHistory}
            onAddPR={addPR}
            onClearHistory={clearPRHistory}
          />
        );
      case 'chart':
        return (
          <ProgressChart
            prHistory={currentUserData.prHistory}
            lifts={currentUserData.lifts}
          />
        );
      case 'settings':
        return (
          <Settings
            lifts={currentUserData.lifts}
            onUpdateLift={updateLift}
            onBumpLifts={bumpLifts}
            onResetData={resetData}
          />
        );
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-gray-900 text-gray-100">
      {/* Header */}
      <header className="bg-gray-800 border-b border-gray-700 sticky top-0 z-10">
        <div className="max-w-2xl mx-auto px-4 py-3">
          <div className="flex items-center justify-between">
            <h1 className="text-xl font-bold">5-3-1 Tracker</h1>
            <UserSelector
              currentUser={currentUser}
              users={users}
              onSwitch={switchUser}
            />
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
  );
}
