// Available plates in lbs (sorted largest to smallest for greedy algorithm)
const AVAILABLE_PLATES = [45, 35, 25, 10, 5, 2.5];
const BAR_WEIGHT = 45;

/**
 * Calculate plates needed per side for a given total weight
 * @param {number} totalWeight - Total weight including bar
 * @returns {object} - { plates: array of plate weights per side, remainder: any weight that can't be made }
 */
export function calculatePlates(totalWeight) {
  if (totalWeight <= BAR_WEIGHT) {
    return { plates: [], remainder: 0, perSide: 0 };
  }

  const weightPerSide = (totalWeight - BAR_WEIGHT) / 2;
  let remaining = weightPerSide;
  const plates = [];

  for (const plate of AVAILABLE_PLATES) {
    while (remaining >= plate) {
      plates.push(plate);
      remaining -= plate;
    }
  }

  // Round remainder to avoid floating point issues
  const remainder = Math.round(remaining * 100) / 100;

  return {
    plates,
    remainder,
    perSide: weightPerSide - remainder
  };
}

/**
 * Format plates into a readable string
 * @param {number} totalWeight - Total weight including bar
 * @returns {string} - Formatted plate breakdown
 */
export function formatPlates(totalWeight) {
  const { plates, remainder } = calculatePlates(totalWeight);

  if (plates.length === 0) {
    return 'Bar only';
  }

  // Count occurrences of each plate
  const plateCounts = {};
  for (const plate of plates) {
    plateCounts[plate] = (plateCounts[plate] || 0) + 1;
  }

  // Format as string
  const parts = [];
  for (const plate of AVAILABLE_PLATES) {
    if (plateCounts[plate]) {
      const count = plateCounts[plate];
      parts.push(`${count}×${plate}`);
    }
  }

  let result = parts.join(' + ');
  if (remainder > 0) {
    result += ` (${remainder}lb short per side)`;
  }

  return result;
}

/**
 * Get the bar weight constant
 * @returns {number}
 */
export function getBarWeight() {
  return BAR_WEIGHT;
}

/**
 * Get available plates
 * @returns {number[]}
 */
export function getAvailablePlates() {
  return [...AVAILABLE_PLATES];
}
