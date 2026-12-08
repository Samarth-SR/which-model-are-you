// Pure scoring rules. See README "How scoring works". Tuned by scripts/simulate.js.

export const QUESTION_SECONDS = 20;
export const BASE = { easy: 100, medium: 200, hard: 300 };
export const LIFELINE_COST = { fifty: 0.3, hint: 0.2, swap: 0.1, freeze: 0 };

// Ladder bands (tuned with scripts/simulate.js). Level 0 = bottom model, N-1 = top.
// EXIT_BOTTOM: score to leave the bottom third. ENTER_TOP: score to reach the top third. TOP: score for #1.
// The score needed for each level is linear between those anchors.
export const LADDER = { EXIT_BOTTOM: 1350, ENTER_TOP: 2700, TOP: 3900 };

export const readingFloor = (words) => Math.max(1.5, 0.12 * words);

/**
 * One question's points.
 * outcome: 'correct' | 'wrong' | 'timeout'. timeLeft/elapsed in seconds.
 * lifelines: ids used on this question ('fifty' | 'hint' | 'swap' | 'freeze').
 */
export function scoreQuestion({ difficulty, outcome, timeLeft, elapsed, words, lostFocus, lifelines = [] }) {
  const base = BASE[difficulty];
  let pts = 0;
  if (outcome === 'correct') {
    pts = base;
    const bonusAllowed = !lostFocus && !lifelines.includes('freeze') && elapsed >= readingFloor(words);
    if (bonusAllowed) pts += base * 0.5 * (Math.max(0, Math.min(timeLeft, QUESTION_SECONDS)) / QUESTION_SECONDS);
  } else if (outcome === 'wrong') {
    pts = -base / 3;
  }
  for (const l of lifelines) pts -= base * (LIFELINE_COST[l] ?? 0);
  return Math.round(pts);
}

export const totalScore = (points) => Math.max(0, points.reduce((a, b) => a + b, 0));

export function levelThresholds(n, { EXIT_BOTTOM, ENTER_TOP, TOP } = LADDER) {
  const anchors = [[0, 0], [Math.floor(n / 3), EXIT_BOTTOM], [n - Math.floor(n / 3), ENTER_TOP], [n - 1, TOP]];
  return Array.from({ length: n }, (_, l) => {
    const k = anchors.findIndex(([al]) => al >= l);
    if (anchors[k][0] === l) return anchors[k][1];
    const [l0, s0] = anchors[k - 1];
    const [l1, s1] = anchors[k];
    return s0 + ((l - l0) / (l1 - l0)) * (s1 - s0);
  });
}

export function levelForScore(score, n, ladder = LADDER) {
  const t = levelThresholds(n, ladder);
  let level = 0;
  while (level + 1 < n && score >= t[level + 1]) level++;
  return level;
}

/**
 * Map a run to a model. models: any order; rank 1 = best.
 * stats: { correct, hardCorrect, lifelinesUsed }.
 */
export function placeOnLadder(score, { correct, hardCorrect, lifelinesUsed }, models, ladder = LADDER) {
  const byRank = [...models].sort((a, b) => b.rank - a.rank); // index 0 = bottom model
  const n = byRank.length;
  let level = levelForScore(score, n, ladder);
  if (correct < 5) level = Math.min(level, Math.floor(n / 3) - 1);
  if (level >= n - 3 && !(correct >= 9 && hardCorrect >= 3)) level = n - 4;
  if (level === n - 1 && !(correct === 10 && lifelinesUsed === 0)) level = n - 2;
  return byRank[level];
}
