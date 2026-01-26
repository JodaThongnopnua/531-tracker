import React, { useState } from 'react';
import { calculatePlates, formatPlates, getBarWeight } from '../utils/plateCalculator';

export default function PlateCalculator() {
  const [weight, setWeight] = useState(135);

  const { plates, remainder } = calculatePlates(weight);
  const barWeight = getBarWeight();

  // Visual plate colors
  const plateColors = {
    45: 'bg-blue-600',
    35: 'bg-yellow-500',
    25: 'bg-green-600',
    10: 'bg-gray-500',
    5: 'bg-red-600',
    2.5: 'bg-gray-400'
  };

  return (
    <div className="bg-gray-800 rounded-xl p-6">
      <h2 className="text-xl font-bold mb-4">Plate Calculator</h2>

      <div className="mb-6">
        <label className="block text-gray-400 mb-2">Total Weight (lbs)</label>
        <input
          type="number"
          value={weight}
          onChange={(e) => setWeight(Number(e.target.value))}
          step={5}
          min={45}
          className="w-full bg-gray-700 rounded-lg px-4 py-3 text-xl font-mono"
        />
      </div>

      <div className="mb-4">
        <div className="text-gray-400 mb-2">Bar: {barWeight} lbs</div>
        <div className="text-gray-400 mb-2">
          Per side: {weight > barWeight ? (weight - barWeight) / 2 : 0} lbs
        </div>
      </div>

      {/* Visual plate representation */}
      <div className="flex items-center justify-center gap-1 mb-4 py-4">
        {/* Left plates (reversed) */}
        <div className="flex items-center gap-0.5">
          {[...plates].reverse().map((plate, i) => (
            <div
              key={`left-${i}`}
              className={`${plateColors[plate]} rounded-sm text-xs font-bold flex items-center justify-center text-white`}
              style={{
                width: plate >= 25 ? '24px' : '16px',
                height: `${Math.min(plate * 1.5 + 20, 80)}px`
              }}
            >
              {plate}
            </div>
          ))}
        </div>

        {/* Bar */}
        <div className="bg-gray-500 h-4 w-24 rounded"></div>

        {/* Right plates */}
        <div className="flex items-center gap-0.5">
          {plates.map((plate, i) => (
            <div
              key={`right-${i}`}
              className={`${plateColors[plate]} rounded-sm text-xs font-bold flex items-center justify-center text-white`}
              style={{
                width: plate >= 25 ? '24px' : '16px',
                height: `${Math.min(plate * 1.5 + 20, 80)}px`
              }}
            >
              {plate}
            </div>
          ))}
        </div>
      </div>

      {/* Text breakdown */}
      <div className="bg-gray-700 rounded-lg p-4 font-mono text-center">
        {formatPlates(weight)}
      </div>

      {remainder > 0 && (
        <div className="mt-3 text-yellow-500 text-sm text-center">
          Note: Cannot make exact weight with available plates
        </div>
      )}

      {/* Quick buttons */}
      <div className="mt-4 flex flex-wrap gap-2 justify-center">
        {[135, 185, 225, 275, 315, 365, 405].map(w => (
          <button
            key={w}
            onClick={() => setWeight(w)}
            className={`px-3 py-1 rounded ${
              weight === w ? 'bg-blue-600' : 'bg-gray-700 hover:bg-gray-600'
            }`}
          >
            {w}
          </button>
        ))}
      </div>
    </div>
  );
}
