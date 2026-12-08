import { describe, it, expect } from 'vitest';
import {
  CATEGORIES, AI_COUNT, mulberry32, shuffle, planCategories, pickQuestion, pickSwap, stepDifficulty,
} from '../src/draw.js';

const bank = [];
for (const category of CATEGORIES) for (const difficulty of ['easy', 'medium', 'hard'])
  for (let i = 0; i < (category === 'ai-ml' ? 8 : 3); i++)
    bank.push({ id: `${category}-${difficulty}-${i}`, category, difficulty, options: ['a', 'b', 'c', 'd'], correct: 'a' });

describe('draw', () => {
  it('stepDifficulty moves one step and clamps', () => {
    expect(stepDifficulty('medium', true)).toBe('hard');
    expect(stepDifficulty('hard', true)).toBe('hard');
    expect(stepDifficulty('medium', false)).toBe('easy');
    expect(stepDifficulty('easy', false)).toBe('easy');
  });
  it('plan has 10 slots, at least 4 AI/ML, and spreads the rest', () => {
    for (let s = 1; s < 200; s++) {
      const plan = planCategories(mulberry32(s));
      expect(plan).toHaveLength(10);
      expect(plan.filter((c) => c === 'ai-ml').length).toBe(AI_COUNT);
      expect(AI_COUNT).toBeGreaterThanOrEqual(4);
      const rest = plan.filter((c) => c !== 'ai-ml');
      expect(new Set(rest).size).toBe(rest.length);
    }
  });
  it('a full adaptive run never repeats and honours category + difficulty', () => {
    for (let s = 1; s < 300; s++) {
      const rng = mulberry32(s);
      const used = new Set();
      let d = 'medium';
      for (const category of planCategories(rng)) {
        const qn = pickQuestion(bank, { category, difficulty: d, used, rng });
        expect(qn).toBeTruthy();
        expect(used.has(qn.id)).toBe(false);
        expect([qn.category, qn.difficulty]).toEqual([category, d]);
        used.add(qn.id);
        // swap must always be possible
        const sw = pickSwap(bank, qn, used, rng);
        expect(sw && [sw.category, sw.difficulty]).toEqual([category, d]);
        d = stepDifficulty(d, rng() < 0.5);
      }
    }
  });
  it('falls back to any unused question when the cell is exhausted', () => {
    const used = new Set(bank.filter((b) => b.category === 'os' && b.difficulty === 'hard').map((b) => b.id));
    const qn = pickQuestion(bank, { category: 'os', difficulty: 'hard', used, rng: mulberry32(1) });
    expect(used.has(qn.id)).toBe(false);
    expect(qn.difficulty).toBe('hard');
    expect(pickSwap(bank, bank.find((b) => b.id === 'os-hard-0'), used, mulberry32(1))).toBeNull();
  });
  it('shuffle does not mutate and moves the correct option around uniformly', () => {
    const rng = mulberry32(7);
    const counts = [0, 0, 0, 0];
    const src = ['a', 'b', 'c', 'd'];
    for (let i = 0; i < 8000; i++) counts[shuffle(src, rng).indexOf('a')]++;
    expect(src).toEqual(['a', 'b', 'c', 'd']);
    for (const c of counts) expect(c / 8000).toBeGreaterThan(0.22);
  });
});
