// Usage: npm run simulate  → prints a table and writes scripts/simulation-summary.md
import { readFileSync, writeFileSync } from 'node:fs';
import { mulberry32 } from '../src/draw.js';
import { LADDER } from '../src/scoring.js';
import { PLAYERS, summarize } from './sim-lib.js';

const read = (p) => JSON.parse(readFileSync(new URL(`../src/data/${p}`, import.meta.url), 'utf8'));
const bank = read('questions.json');
const models = read('models.json');
const RUNS = 10000;

const rows = Object.keys(PLAYERS).map((t) => summarize(t, bank, models, mulberry32(42), RUNS));
console.table(rows);

const cols = Object.keys(rows[0]);
const md = [
  '# Simulation summary',
  '',
  `${RUNS} runs per player type, seed 42, ${bank.length} questions, ${models.length} models.`,
  `Ladder anchors: EXIT_BOTTOM=${LADDER.EXIT_BOTTOM}, ENTER_TOP=${LADDER.ENTER_TOP}, TOP=${LADDER.TOP}. Rank 1 = best. Bottom third = rank > ${models.length - Math.floor(models.length / 3)}.`,
  '',
  `| ${cols.join(' | ')} |`,
  `| ${cols.map(() => '---').join(' | ')} |`,
  ...rows.map((r) => `| ${cols.map((c) => r[c]).join(' | ')} |`),
  '',
  'medianRank / bestRankP90: the median rank, and the rank the best 10% of runs reach or beat.',
].join('\n');
writeFileSync(new URL('./simulation-summary.md', import.meta.url), md + '\n');
