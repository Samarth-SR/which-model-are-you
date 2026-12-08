// Simulated players for tuning the ladder (scripts/simulate.js) and the anti-spam tests.
// Each run goes through the real draw + scoring code.
import { planCategories, pickQuestion, stepDifficulty, shuffle } from '../src/draw.js';
import { scoreQuestion, totalScore, placeOnLadder, QUESTION_SECONDS } from '../src/scoring.js';

const LOCK = 0.4; // seconds answers are locked after a question appears
const between = (rng, a, b) => a + rng() * (b - a);

// know: P(knows the answer) by difficulty. time: seconds to answer. pick: guess when unsure.
// lifelines: which ones the player spends on the first questions it doesn't know.
export const PLAYERS = {
  'spam-B-instant': { know: null, time: () => LOCK + 0.05, pick: () => 1, lifelines: [] },
  'random-instant': { know: null, time: (r) => between(r, LOCK, LOCK + 0.6), lifelines: [] },
  'random-slow': { know: null, time: (r) => between(r, 5, 19), lifelines: [] },
  // the best fast-bad strategy: guess just past the reading floor (~1.8s) to keep most of the speed bonus
  'random-floor': { know: null, time: (r) => between(r, 1.85, 2.2), lifelines: ['fifty', 'hint'] },
  average: { know: { easy: 0.8, medium: 0.6, hard: 0.4 }, time: (r) => between(r, 6, 15), lifelines: ['fifty', 'hint'] },
  strong: { know: { easy: 0.95, medium: 0.85, hard: 0.65 }, time: (r) => between(r, 4, 10), lifelines: ['fifty'] },
  perfect: { know: { easy: 1, medium: 1, hard: 1 }, time: (r) => between(r, 3, 6), lifelines: [] },
  'perfect-careful': { know: { easy: 1, medium: 1, hard: 1 }, time: (r) => between(r, 8, 12), lifelines: [] },
};

export function simulateRun(type, bank, models, rng) {
  const p = PLAYERS[type];
  const left = [...p.lifelines];
  const used = new Set();
  let difficulty = 'medium';
  const points = [];
  let correct = 0, hardCorrect = 0, lifelinesUsed = 0;

  for (const category of planCategories(rng)) {
    const q = pickQuestion(bank, { category, difficulty, used, rng });
    used.add(q.id);
    let options = shuffle(q.options, rng);
    let know = p.know ? rng() < p.know[q.difficulty] : false;
    const spent = [];
    if (!know && left.length) {
      const l = left.shift();
      spent.push(l);
      if (l === 'fifty') {
        const wrong = shuffle(options.filter((o) => o !== q.correct), rng).slice(0, 2);
        options = options.filter((o) => !wrong.includes(o));
      }
      if (l === 'hint') know = rng() < 0.35;
    }
    lifelinesUsed += spent.length;
    const elapsed = Math.min(p.time(rng), QUESTION_SECONDS);
    const choice = know ? q.correct : options[p.pick ? Math.min(p.pick(), options.length - 1) : Math.floor(rng() * options.length)];
    const ok = choice === q.correct;
    points.push(scoreQuestion({
      difficulty: q.difficulty, outcome: ok ? 'correct' : 'wrong', elapsed,
      timeLeft: QUESTION_SECONDS - elapsed, words: q.question.split(/\s+/).length, lostFocus: false, lifelines: spent,
    }));
    if (ok) { correct++; if (q.difficulty === 'hard') hardCorrect++; }
    difficulty = stepDifficulty(difficulty, ok);
  }
  const score = totalScore(points);
  const model = placeOnLadder(score, { correct, hardCorrect, lifelinesUsed }, models);
  return { score, correct, hardCorrect, lifelinesUsed, rank: model.rank };
}

const pct = (sorted, q) => sorted[Math.min(sorted.length - 1, Math.floor(q * sorted.length))];

export function summarize(type, bank, models, rng, runs = 10000) {
  const n = models.length;
  const bottomThird = n - Math.floor(n / 3); // ranks strictly greater are the bottom third
  const res = Array.from({ length: runs }, () => simulateRun(type, bank, models, rng));
  const scores = res.map((r) => r.score).sort((a, b) => a - b);
  const ranks = res.map((r) => r.rank).sort((a, b) => a - b);
  return {
    type,
    meanScore: Math.round(scores.reduce((a, b) => a + b, 0) / runs),
    p10: pct(scores, 0.1), p50: pct(scores, 0.5), p90: pct(scores, 0.9),
    medianRank: pct(ranks, 0.5),
    bestRankP90: pct(ranks, 0.1),
    bottomThirdPct: +((res.filter((r) => r.rank > bottomThird).length / runs) * 100).toFixed(1),
    top3Pct: +((res.filter((r) => r.rank <= 3).length / runs) * 100).toFixed(1),
    mythosPct: +((res.filter((r) => r.rank === 1).length / runs) * 100).toFixed(1),
  };
}
