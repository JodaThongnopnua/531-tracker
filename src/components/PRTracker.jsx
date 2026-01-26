import React, { useState } from 'react';
import { calculateE1RM, formatLiftName } from '../utils/calculations';

const LIFTS = ['squat', 'bench', 'deadlift', 'press'];

export default function PRTracker({ prHistory, onAddPR, onClearHistory }) {
  const [lift, setLift] = useState('squat');
  const [weight, setWeight] = useState('');
  const [reps, setReps] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    const w = Number(weight);
    const r = Number(reps);

    if (w > 0 && r > 0) {
      const e1rm = calculateE1RM(w, r);
      onAddPR(lift, w, r, e1rm);
      setWeight('');
      setReps('');
    }
  };

  // Group PRs by lift
  const prsByLift = prHistory.reduce((acc, pr) => {
    if (!acc[pr.lift]) acc[pr.lift] = [];
    acc[pr.lift].push(pr);
    return acc;
  }, {});

  // Get best E1RM per lift
  const bestPRs = {};
  for (const liftName of LIFTS) {
    const liftPRs = prsByLift[liftName] || [];
    if (liftPRs.length > 0) {
      bestPRs[liftName] = liftPRs.reduce((best, pr) =>
        pr.e1rm > best.e1rm ? pr : best
      );
    }
  }

  return (
    <div className="space-y-4">
      {/* PR Entry Form */}
      <div className="bg-gray-800 rounded-xl p-6">
        <h2 className="text-xl font-bold mb-4">Log PR</h2>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-gray-400 mb-2">Lift</label>
            <div className="grid grid-cols-4 gap-2">
              {LIFTS.map(l => (
                <button
                  key={l}
                  type="button"
                  onClick={() => setLift(l)}
                  className={`py-2 rounded-lg capitalize ${
                    lift === l ? 'bg-blue-600' : 'bg-gray-700 hover:bg-gray-600'
                  }`}
                >
                  {formatLiftName(l)}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-gray-400 mb-2">Weight (lbs)</label>
              <input
                type="number"
                value={weight}
                onChange={(e) => setWeight(e.target.value)}
                placeholder="225"
                className="w-full bg-gray-700 rounded-lg px-4 py-3 text-xl"
              />
            </div>
            <div>
              <label className="block text-gray-400 mb-2">Reps</label>
              <input
                type="number"
                value={reps}
                onChange={(e) => setReps(e.target.value)}
                placeholder="5"
                min="1"
                className="w-full bg-gray-700 rounded-lg px-4 py-3 text-xl"
              />
            </div>
          </div>

          {weight && reps && (
            <div className="bg-gray-700 rounded-lg p-4 text-center">
              <div className="text-gray-400 text-sm">Estimated 1RM</div>
              <div className="text-3xl font-bold text-blue-400">
                {calculateE1RM(Number(weight), Number(reps)).toFixed(1)} lbs
              </div>
            </div>
          )}

          <button
            type="submit"
            disabled={!weight || !reps}
            className="w-full py-3 bg-blue-600 hover:bg-blue-500 disabled:bg-gray-600 disabled:cursor-not-allowed rounded-lg font-bold"
          >
            Log PR
          </button>
        </form>
      </div>

      {/* Best PRs Summary */}
      <div className="bg-gray-800 rounded-xl p-6">
        <h2 className="text-xl font-bold mb-4">Best E1RMs</h2>
        <div className="grid grid-cols-2 gap-3">
          {LIFTS.map(l => (
            <div key={l} className="bg-gray-700 rounded-lg p-4">
              <div className="text-gray-400 text-sm capitalize">{formatLiftName(l)}</div>
              <div className="text-2xl font-bold">
                {bestPRs[l] ? `${bestPRs[l].e1rm.toFixed(0)} lbs` : '--'}
              </div>
              {bestPRs[l] && (
                <div className="text-gray-500 text-xs">
                  {bestPRs[l].weight} × {bestPRs[l].reps} on {bestPRs[l].date}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* PR History */}
      {prHistory.length > 0 && (
        <div className="bg-gray-800 rounded-xl p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold">History</h2>
            <button
              onClick={onClearHistory}
              className="text-red-400 hover:text-red-300 text-sm"
            >
              Clear All
            </button>
          </div>
          <div className="space-y-2 max-h-64 overflow-y-auto">
            {[...prHistory].reverse().map((pr, i) => (
              <div key={i} className="flex items-center justify-between bg-gray-700 rounded-lg px-4 py-2">
                <div>
                  <span className="font-medium capitalize">{formatLiftName(pr.lift)}</span>
                  <span className="text-gray-400 ml-2">{pr.weight} × {pr.reps}</span>
                </div>
                <div className="text-right">
                  <div className="text-blue-400 font-bold">{pr.e1rm.toFixed(0)} lbs</div>
                  <div className="text-gray-500 text-xs">{pr.date}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
