import React, { useState } from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
} from 'chart.js';
import { Line } from 'react-chartjs-2';
import { formatLiftName } from '../utils/calculations';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
);

const LIFTS = ['squat', 'bench', 'deadlift', 'press'];

const LIFT_COLORS = {
  squat: { border: 'rgb(59, 130, 246)', bg: 'rgba(59, 130, 246, 0.5)' },
  bench: { border: 'rgb(34, 197, 94)', bg: 'rgba(34, 197, 94, 0.5)' },
  deadlift: { border: 'rgb(239, 68, 68)', bg: 'rgba(239, 68, 68, 0.5)' },
  press: { border: 'rgb(168, 85, 247)', bg: 'rgba(168, 85, 247, 0.5)' }
};

export default function ProgressChart({ prHistory, lifts }) {
  const [selectedLift, setSelectedLift] = useState('all');

  // Filter and sort PRs
  const filteredPRs = selectedLift === 'all'
    ? prHistory
    : prHistory.filter(pr => pr.lift === selectedLift);

  const sortedPRs = [...filteredPRs].sort((a, b) =>
    new Date(a.date) - new Date(b.date)
  );

  // Group by date and lift, keeping best E1RM per day
  const prsByDateAndLift = {};
  for (const pr of sortedPRs) {
    const key = `${pr.date}-${pr.lift}`;
    if (!prsByDateAndLift[key] || pr.e1rm > prsByDateAndLift[key].e1rm) {
      prsByDateAndLift[key] = pr;
    }
  }

  // Get unique dates
  const dates = [...new Set(sortedPRs.map(pr => pr.date))].sort();

  // Build datasets
  const datasets = [];

  if (selectedLift === 'all') {
    for (const lift of LIFTS) {
      const liftPRs = sortedPRs.filter(pr => pr.lift === lift);
      if (liftPRs.length > 0) {
        const dataPoints = dates.map(date => {
          const pr = prsByDateAndLift[`${date}-${lift}`];
          return pr ? pr.e1rm : null;
        });

        datasets.push({
          label: formatLiftName(lift),
          data: dataPoints,
          borderColor: LIFT_COLORS[lift].border,
          backgroundColor: LIFT_COLORS[lift].bg,
          tension: 0.3,
          spanGaps: true
        });
      }
    }
  } else {
    const dataPoints = dates.map(date => {
      const pr = prsByDateAndLift[`${date}-${selectedLift}`];
      return pr ? pr.e1rm : null;
    });

    datasets.push({
      label: formatLiftName(selectedLift),
      data: dataPoints,
      borderColor: LIFT_COLORS[selectedLift].border,
      backgroundColor: LIFT_COLORS[selectedLift].bg,
      tension: 0.3,
      spanGaps: true
    });
  }

  const chartData = {
    labels: dates,
    datasets
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top',
        labels: {
          color: '#9ca3af'
        }
      },
      tooltip: {
        callbacks: {
          label: (context) => `${context.dataset.label}: ${context.parsed.y?.toFixed(0)} lbs`
        }
      }
    },
    scales: {
      x: {
        ticks: { color: '#9ca3af' },
        grid: { color: '#374151' }
      },
      y: {
        ticks: {
          color: '#9ca3af',
          callback: (value) => `${value} lbs`
        },
        grid: { color: '#374151' }
      }
    }
  };

  return (
    <div className="bg-gray-800 rounded-xl p-6">
      <h2 className="text-xl font-bold mb-4">Progress Chart</h2>

      {/* Lift Filter */}
      <div className="flex flex-wrap gap-2 mb-4">
        <button
          onClick={() => setSelectedLift('all')}
          className={`px-3 py-1 rounded-lg ${
            selectedLift === 'all' ? 'bg-blue-600' : 'bg-gray-700 hover:bg-gray-600'
          }`}
        >
          All Lifts
        </button>
        {LIFTS.map(lift => (
          <button
            key={lift}
            onClick={() => setSelectedLift(lift)}
            className={`px-3 py-1 rounded-lg capitalize ${
              selectedLift === lift ? 'bg-blue-600' : 'bg-gray-700 hover:bg-gray-600'
            }`}
          >
            {formatLiftName(lift)}
          </button>
        ))}
      </div>

      {/* Chart */}
      {prHistory.length > 0 ? (
        <div className="h-64">
          <Line data={chartData} options={options} />
        </div>
      ) : (
        <div className="h-64 flex items-center justify-center text-gray-500">
          Log some PRs to see your progress!
        </div>
      )}

      {/* Current 1RMs */}
      <div className="mt-6 pt-4 border-t border-gray-700">
        <h3 className="text-sm text-gray-400 mb-3">Current 1RMs (from settings)</h3>
        <div className="grid grid-cols-4 gap-2">
          {LIFTS.map(lift => (
            <div key={lift} className="text-center">
              <div className="text-gray-400 text-xs capitalize">{formatLiftName(lift)}</div>
              <div className="font-bold">{lifts[lift].oneRM} lbs</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
