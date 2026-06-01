// Statistics calculator for typing stats

/**
 * Calculates typing statistics based on the session parameters.
 * @param {number} correctChars - Number of correctly typed characters
 * @param {number} totalCharsTyped - Total characters typed (including incorrect and extra)
 * @param {number} timeSeconds - Time elapsed in seconds
 * @param {number} errors - Count of incorrect keystrokes
 * @returns {object} calculated stats
 */
export function calculateStats(correctChars, totalCharsTyped, timeSeconds, errors) {
  const minutes = timeSeconds / 60;
  
  if (minutes <= 0) {
    return { wpm: 0, rawWpm: 0, accuracy: 100 };
  }

  // WPM is standardly (correct chars / 5) / minutes
  const wpm = Math.max(0, Math.round((correctChars / 5) / minutes));
  
  // Raw WPM is (total chars typed / 5) / minutes
  const rawWpm = Math.max(0, Math.round((totalCharsTyped / 5) / minutes));
  
  // Accuracy is percentage of correct keystrokes out of total keystrokes
  const accuracy = totalCharsTyped > 0 
    ? Math.min(100, Math.round(((totalCharsTyped - errors) / totalCharsTyped) * 100))
    : 100;

  return {
    wpm,
    rawWpm,
    accuracy: Math.max(0, accuracy)
  };
}

/**
 * Prepares chart dataset from second-by-second raw keystroke logs
 * @param {Array} secondLogs - Array of { second, wpm, rawWpm, errors }
 */
export function prepareChartData(secondLogs) {
  if (!secondLogs || secondLogs.length === 0) return [];
  
  // Return formatted array for charting libraries or inline SVG rendering
  return secondLogs.map(log => ({
    second: log.second,
    wpm: Math.round(log.wpm),
    rawWpm: Math.round(log.rawWpm),
    errors: log.errors
  }));
}
