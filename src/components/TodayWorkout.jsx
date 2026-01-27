import React, { useState } from 'react';
import { generateWorkout, WORKOUT_DAYS, formatLiftName } from '../utils/calculations';
import { formatPlates } from '../utils/plateCalculator';

function SetRow({ weight, reps, percent, isAmrap, isWarmup }) {
  return (
    <div className={`py-2 px-3 rounded ${
      isWarmup ? 'bg-gray-700/50' : isAmrap ? 'bg-blue-900/50' : 'bg-gray-700'
    }`}>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-lg font-bold">{weight}</span>
          <span className="text-gray-400 text-sm">lbs</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-gray-500 text-sm">{percent}%</span>
          <span className={`px-2 py-0.5 rounded text-sm ${
            isAmrap ? 'bg-blue-600' : 'bg-gray-600'
          }`}>
            {reps} {isAmrap ? 'AMRAP' : 'reps'}
          </span>
        </div>
      </div>
      <div className="text-gray-400 text-xs font-mono mt-1">
        {formatPlates(weight)}
      </div>
    </div>
  );
}

function LiftSection({ title, workout, isMain }) {
  return (
    <div className={`rounded-xl p-4 ${isMain ? 'bg-gray-800' : 'bg-gray-800/50'}`}>
      <h3 className="text-lg font-bold mb-3 flex items-center gap-2">
        <span className={`w-2 h-2 rounded-full ${isMain ? 'bg-blue-500' : 'bg-gray-500'}`}></span>
        {formatLiftName(workout.lift)}
        <span className="text-gray-500 text-sm font-normal">TM: {workout.trainingMax} lbs</span>
      </h3>

      {/* Warm-up sets */}
      {workout.warmup && workout.warmup.length > 0 && (
        <div className="mb-3">
          <div className="text-gray-500 text-xs uppercase mb-2">Warm-up</div>
          <div className="space-y-1">
            {workout.warmup.map((set, i) => (
              <SetRow key={i} {...set} isWarmup />
            ))}
          </div>
        </div>
      )}

      {/* Working sets */}
      {workout.working && workout.working.length > 0 && (
        <div className="mb-3">
          <div className="text-gray-500 text-xs uppercase mb-2">Working Sets</div>
          <div className="space-y-1">
            {workout.working.map((set, i) => (
              <SetRow key={i} {...set} />
            ))}
          </div>
        </div>
      )}

      {/* BBB sets */}
      {workout.bbb && (
        <div>
          <div className="text-gray-500 text-xs uppercase mb-2">BBB ({workout.bbb.percent}%)</div>
          <div className="bg-gray-700/50 rounded p-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-lg font-bold">{workout.bbb.weight}</span>
                <span className="text-gray-400 text-sm">lbs</span>
              </div>
              <span className="text-gray-300 px-2 py-0.5 bg-gray-600 rounded text-sm">
                {workout.bbb.sets} × {workout.bbb.reps}
              </span>
            </div>
            <div className="text-gray-400 text-xs font-mono mt-1">
              {formatPlates(workout.bbb.weight)}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function TodayWorkout({ lifts }) {
  const [week, setWeek] = useState(1);
  const [selectedDay, setSelectedDay] = useState(null);

  // Check if user has set their 1RMs
  const hasLiftsSet = Object.values(lifts).some(lift => lift.oneRM > 0);

  const workout = selectedDay !== null
    ? generateWorkout(week, selectedDay, lifts)
    : null;

  // Show empty state if no lifts are set
  if (!hasLiftsSet) {
    return (
      <div className="bg-gray-800 rounded-xl p-8 text-center">
        <div className="text-5xl mb-4">🏋️</div>
        <h2 className="text-xl font-bold mb-2">Set Your 1RMs</h2>
        <p className="text-gray-400 mb-4">
          Configure your one-rep maxes in Settings to start tracking your workouts.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Week Selector */}
      <div className="bg-gray-800 rounded-xl p-4">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-xl font-bold">Week</h2>
          <div className="flex gap-1">
            {[1, 2, 3].map(w => (
              <button
                key={w}
                onClick={() => { setWeek(w); setSelectedDay(null); }}
                className={`w-10 h-10 rounded-lg font-medium ${
                  week === w ? 'bg-blue-600' : 'bg-gray-700 hover:bg-gray-600'
                }`}
              >
                {w}
              </button>
            ))}
            <button
              onClick={() => { setWeek(4); setSelectedDay(null); }}
              className={`px-4 h-10 rounded-lg font-medium ${
                week === 4 ? 'bg-green-600' : 'bg-gray-700 hover:bg-gray-600'
              }`}
            >
              DL
            </button>
          </div>
        </div>

        {/* Workout Day Buttons */}
        <div className="grid grid-cols-3 gap-2">
          {WORKOUT_DAYS.map((day, i) => (
            <button
              key={day.id}
              onClick={() => setSelectedDay(i)}
              className={`py-3 px-2 rounded-lg text-center transition-colors ${
                selectedDay === i
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-700 hover:bg-gray-600 text-gray-300'
              }`}
            >
              <div className="font-medium text-sm">{day.name}</div>
            </button>
          ))}
        </div>
      </div>

      {/* Selected Workout Details */}
      {workout && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold">{workout.day}</h2>
            <span className={`px-3 py-1 rounded-full text-sm ${
              workout.isDeload ? 'bg-green-600' : 'bg-blue-600'
            }`}>
              Week {week}: {workout.weekName}
            </span>
          </div>

          <LiftSection title="Main Lift" workout={workout.main} isMain />
          <LiftSection title="Secondary" workout={workout.secondary} isMain={false} />
        </div>
      )}

      {!workout && (
        <div className="bg-gray-800 rounded-xl p-8 text-center text-gray-500">
          Select a workout above to see details
        </div>
      )}
    </div>
  );
}
