/**
 * Round to nearest 5 lbs
 * @param {number} weight
 * @returns {number}
 */
export function roundToNearest5(weight) {
  return Math.round(weight / 5) * 5;
}

/**
 * Calculate Training Max from 1RM (90% rounded to nearest 5)
 * @param {number} oneRM
 * @returns {number}
 */
export function calculateTM(oneRM) {
  return roundToNearest5(oneRM * 0.9);
}

/**
 * Calculate E1RM (Estimated 1 Rep Max) using Brzycki formula
 * @param {number} weight - Weight lifted
 * @param {number} reps - Reps performed
 * @returns {number}
 */
export function calculateE1RM(weight, reps) {
  if (reps === 1) return weight;
  // Brzycki formula: weight / (1.0278 - 0.0278 × reps)
  // Simplified formula from plan: weight × reps × 0.0333 + weight
  return Math.round((weight * reps * 0.0333 + weight) * 100) / 100;
}

/**
 * 5-3-1 Week patterns (4-week cycle: 3 training weeks + 1 deload)
 * Each week has sets with [percentage, reps] (last set is AMRAP indicated by +)
 */
export const WEEK_PATTERNS = {
  1: { // Week 1: 5/5/5+
    name: '5/5/5+',
    sets: [
      { percent: 0.65, reps: 5 },
      { percent: 0.75, reps: 5 },
      { percent: 0.85, reps: '5+', isAmrap: true }
    ]
  },
  2: { // Week 2: 3/3/3+
    name: '3/3/3+',
    sets: [
      { percent: 0.70, reps: 3 },
      { percent: 0.80, reps: 3 },
      { percent: 0.90, reps: '3+', isAmrap: true }
    ]
  },
  3: { // Week 3: 5/3/1+
    name: '5/3/1+',
    sets: [
      { percent: 0.75, reps: 5 },
      { percent: 0.85, reps: 3 },
      { percent: 0.95, reps: '1+', isAmrap: true }
    ]
  },
  4: { // Week 4: Deload
    name: 'Deload',
    sets: [
      { percent: 0.40, reps: 5 },
      { percent: 0.50, reps: 5 },
      { percent: 0.60, reps: 5 }
    ],
    isDeload: true
  }
};

/**
 * Warm-up sets (based on Training Max)
 */
export const WARMUP_SETS = [
  { percent: 0.40, reps: 5 },
  { percent: 0.50, reps: 5 },
  { percent: 0.60, reps: 3 }
];

/**
 * BBB (Boring But Big) supplemental - 5 sets of 5
 * Get BBB percentage based on week (increases 5% each week, except deload week 4)
 * @param {number} week - Week number (1-4)
 * @param {string} lift - Lift name ('squat', 'bench', 'press', 'deadlift')
 * @returns {number} - BBB percentage as decimal (e.g., 0.65)
 */
export function getBBBPercent(week, lift) {
  // BBB increases 5% each week for all lifts
  switch (week) {
    case 1:
      return 0.65; // 65%
    case 2:
      return 0.70; // 70%
    case 3:
      return 0.75; // 75%
    default:
      return 0.65; // Default to 65% (for deload week, etc.)
  }
}

export const BBB_SETS = {
  sets: 5,
  reps: 5
};

/**
 * Calculate working weight from TM and percentage
 * @param {number} trainingMax
 * @param {number} percentage - Decimal (e.g., 0.85 for 85%)
 * @returns {number}
 */
export function calculateWeight(trainingMax, percentage) {
  return roundToNearest5(trainingMax * percentage);
}

/**
 * Get workout schedule - which lifts for which day
 */
export const WORKOUT_DAYS = [
  {
    id: 1,
    name: 'Squat + Bench',
    mainLift: 'squat',
    secondaryLift: 'bench'
  },
  {
    id: 2,
    name: 'Deadlift + Press',
    mainLift: 'deadlift',
    secondaryLift: 'press'
  },
  {
    id: 3,
    name: 'Bench + Squat',
    mainLift: 'bench',
    secondaryLift: 'squat'
  }
];

/**
 * Generate full workout for a given week and day
 * @param {number} week - Week number (1-8)
 * @param {number} dayIndex - Day index (0-2)
 * @param {object} lifts - User's lift data with oneRM values
 * @returns {object} - Complete workout with all sets
 */
export function generateWorkout(week, dayIndex, lifts) {
  const weekPattern = WEEK_PATTERNS[week];
  const day = WORKOUT_DAYS[dayIndex];

  const mainLift = day.mainLift;
  const secondaryLift = day.secondaryLift;

  const mainTM = calculateTM(lifts[mainLift].oneRM);
  const secondaryTM = calculateTM(lifts[secondaryLift].oneRM);

  // Generate main lift workout
  const mainBBBPercent = getBBBPercent(week, mainLift);
  const mainWorkout = {
    lift: mainLift,
    trainingMax: mainTM,
    warmup: weekPattern.isDeload ? [] : WARMUP_SETS.map(set => ({
      weight: calculateWeight(mainTM, set.percent),
      reps: set.reps,
      percent: Math.round(set.percent * 100)
    })),
    working: weekPattern.sets.map(set => ({
      weight: calculateWeight(mainTM, set.percent),
      reps: set.reps,
      percent: Math.round(set.percent * 100),
      isAmrap: set.isAmrap || false
    })),
    bbb: weekPattern.isDeload ? null : {
      weight: calculateWeight(mainTM, mainBBBPercent),
      sets: BBB_SETS.sets,
      reps: BBB_SETS.reps,
      percent: Math.round(mainBBBPercent * 100)
    }
  };

  // Generate secondary lift workout (full 5/3/1 like main lift)
  const secondaryBBBPercent = getBBBPercent(week, secondaryLift);
  const secondaryWorkout = {
    lift: secondaryLift,
    trainingMax: secondaryTM,
    warmup: weekPattern.isDeload ? [] : WARMUP_SETS.map(set => ({
      weight: calculateWeight(secondaryTM, set.percent),
      reps: set.reps,
      percent: Math.round(set.percent * 100)
    })),
    working: weekPattern.sets.map(set => ({
      weight: calculateWeight(secondaryTM, set.percent),
      reps: set.reps,
      percent: Math.round(set.percent * 100),
      isAmrap: set.isAmrap || false
    })),
    bbb: weekPattern.isDeload ? null : {
      weight: calculateWeight(secondaryTM, secondaryBBBPercent),
      sets: BBB_SETS.sets,
      reps: BBB_SETS.reps,
      percent: Math.round(secondaryBBBPercent * 100)
    }
  };

  return {
    week,
    weekName: weekPattern.name,
    isDeload: weekPattern.isDeload || false,
    day: day.name,
    dayIndex,
    main: mainWorkout,
    secondary: secondaryWorkout
  };
}

/**
 * Format lift name for display
 * @param {string} lift
 * @returns {string}
 */
export function formatLiftName(lift) {
  return lift.charAt(0).toUpperCase() + lift.slice(1);
}
