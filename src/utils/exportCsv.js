const PR_COLUMNS = ['date', 'lift', 'weight', 'reps', 'e1rm'];

/**
 * Escape a value for a CSV cell
 * @param {*} value
 * @returns {string}
 */
function escapeCell(value) {
  const str = value == null ? '' : String(value);
  return /[",\n\r]/.test(str) ? `"${str.replace(/"/g, '""')}"` : str;
}

/**
 * Build a CSV string from PR history entries (oldest first)
 * @param {Array} prHistory
 * @returns {string}
 */
export function prHistoryToCsv(prHistory) {
  const rows = [...prHistory]
    .sort((a, b) => new Date(a.date) - new Date(b.date))
    .map(entry => PR_COLUMNS.map(col => escapeCell(entry[col])).join(','));
  return [PR_COLUMNS.join(','), ...rows].join('\n');
}

/**
 * Trigger a browser download of CSV content
 * @param {string} csv
 * @param {string} filename
 */
export function downloadCsv(csv, filename) {
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}
