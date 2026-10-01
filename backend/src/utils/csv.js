/**
 * Generates RFC 4180 compliant CSV strings with formula injection neutralization.
 * Neutralizes triggers: =, +, -, @, \t, \r
 */

/**
 * Escapes a cell value for safe CSV output.
 * @param {any} val 
 * @returns {string}
 */
export function escapeCsvCell(val) {
  if (val === null || val === undefined) {
    return '""';
  }

  let str = String(val);

  // Formula injection defense: prefix dangerous triggers with a single quote
  const FORMULA_TRIGGERS = ['=', '+', '-', '@', '\t', '\r'];
  if (FORMULA_TRIGGERS.some(trigger => str.startsWith(trigger))) {
    str = `'${str}`;
  }

  // Double quotes escape
  const escaped = str.replace(/"/g, '""');
  return `"${escaped}"`;
}

/**
 * Generates leaderboard CSV from ranked results list.
 * Columns: Rank,Participant Code,Display Name,Final Lives,Correct Answers,Total Time (ms),Total Time (s)
 * @param {Array<{
 *   rank: number,
 *   participantCode: string,
 *   displayName: string,
 *   finalLives: number,
 *   correctCount: number,
 *   totalTimeMs: number
 * }>} rankedResults 
 * @returns {string}
 */
export function generateLeaderboardCsv(rankedResults = []) {
  const headers = [
    'Rank',
    'Participant Code',
    'Display Name',
    'Final Lives',
    'Correct Answers',
    'Total Time (ms)',
    'Total Time (s)'
  ];

  const rows = [headers.map(escapeCsvCell).join(',')];

  for (const row of rankedResults) {
    const totalTimeSeconds = (row.totalTimeMs / 1000).toFixed(2);
    const line = [
      escapeCsvCell(row.rank),
      escapeCsvCell(row.participantCode),
      escapeCsvCell(row.displayName),
      escapeCsvCell(row.finalLives),
      escapeCsvCell(row.correctCount),
      escapeCsvCell(row.totalTimeMs),
      escapeCsvCell(totalTimeSeconds)
    ].join(',');

    rows.push(line);
  }

  return rows.join('\r\n');
}
