import React, { useState } from 'react';
import { calculateTM, formatLiftName } from '../utils/calculations';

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

export default function Settings({ lifts, onUpdateLift, onBumpLifts, onResetData }) {
  const [showReset, setShowReset] = useState(false);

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

      {/* Reset Data */}
      <div className="bg-gray-800 rounded-xl p-6">
        <h2 className="text-xl font-bold mb-2">Data Management</h2>

        {!showReset ? (
          <button
            onClick={() => setShowReset(true)}
            className="text-red-400 hover:text-red-300 text-sm"
          >
            Reset all data...
          </button>
        ) : (
          <div className="bg-red-900/30 rounded-lg p-4">
            <p className="text-red-300 mb-3">
              This will reset all data to defaults for all users. This cannot be undone.
            </p>
            <div className="flex gap-2">
              <button
                onClick={() => {
                  onResetData();
                  setShowReset(false);
                }}
                className="px-4 py-2 bg-red-600 hover:bg-red-500 rounded-lg font-bold"
              >
                Yes, Reset Everything
              </button>
              <button
                onClick={() => setShowReset(false)}
                className="px-4 py-2 bg-gray-600 hover:bg-gray-500 rounded-lg"
              >
                Cancel
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
