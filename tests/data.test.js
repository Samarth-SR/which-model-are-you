import { describe, it, expect } from 'vitest';
import { readFileSync, existsSync } from 'node:fs';
import { CATEGORIES, DIFFICULTIES } from '../src/draw.js';

const json = (p) => JSON.parse(readFileSync(new URL(`../src/data/${p}`, import.meta.url), 'utf8'));
const models = json('models.json');
const hasQuestions = existsSync(new URL('../src/data/questions.json', import.meta.url));

describe('models.json', () => {
  it('has 30+ real models with all fields, contiguous ranks, Mythos at #1', () => {
    expect(models.length).toBeGreaterThanOrEqual(30);
    const ids = new Set();
    models.forEach((m, i) => {
      expect(m).toEqual(expect.objectContaining({
        id: expect.any(String), name: expect.any(String), maker: expect.any(String),
        openWeights: expect.any(Boolean), rank: i + 1, tagline: expect.any(String),
        asOf: expect.stringMatching(/^\d{4}-\d{2}-\d{2}$/), source: expect.any(String),
      }));
      expect(['tiny', 'small', 'mid', 'large', 'frontier']).toContain(m.sizeClass);
      ids.add(m.id);
    });
    expect(ids.size).toBe(models.length);
    expect(models[0].name).toMatch(/^Claude Mythos/);
  });
});

describe.runIf(hasQuestions)('questions.json', () => {
  const qs = hasQuestions ? json('questions.json') : [];

  it('schema: 90+ questions, valid fields, correct is one of 4 distinct options', () => {
    expect(qs.length).toBeGreaterThanOrEqual(90);
    expect(new Set(qs.map((q) => q.id)).size).toBe(qs.length);
    for (const q of qs) {
      expect(CATEGORIES).toContain(q.category);
      expect(DIFFICULTIES).toContain(q.difficulty);
      expect(q.question.length).toBeGreaterThan(5);
      expect(q.hint.length).toBeGreaterThan(5);
      expect(q.options).toHaveLength(4);
      expect(new Set(q.options).size).toBe(4);
      expect(q.options.filter((o) => o === q.correct)).toHaveLength(1);
      expect(q.options.join(' ')).not.toMatch(/(all|none) of the above/i);
    }
  });

  it('about half AI/ML, roughly a third per difficulty, every cell can feed a draw + swap', () => {
    const ai = qs.filter((q) => q.category === 'ai-ml').length / qs.length;
    expect(ai).toBeGreaterThan(0.4);
    expect(ai).toBeLessThan(0.6);
    for (const d of DIFFICULTIES) {
      const share = qs.filter((q) => q.difficulty === d).length / qs.length;
      expect(share).toBeGreaterThan(0.25);
      expect(share).toBeLessThan(0.42);
    }
    for (const c of CATEGORIES) for (const d of DIFFICULTIES) {
      const n = qs.filter((q) => q.category === c && q.difficulty === d).length;
      expect(n, `${c}/${d}`).toBeGreaterThanOrEqual(c === 'ai-ml' ? 7 : 2);
    }
  });

  it('bias: no authored correct position above 30%', () => {
    const pos = [0, 0, 0, 0];
    for (const q of qs) pos[q.options.indexOf(q.correct)]++;
    for (const p of pos) expect(p / qs.length).toBeLessThanOrEqual(0.3);
  });

  it('bias: correct option is the (strictly) longest in at most 35% of questions', () => {
    const longest = qs.filter((q) => q.options.every((o) => o === q.correct || o.length < q.correct.length)).length;
    expect(longest / qs.length).toBeLessThanOrEqual(0.35);
    // the reverse tell: if the answer is never the longest, "skip the longest" becomes a strategy
    expect(longest / qs.length).toBeGreaterThanOrEqual(0.15);
  });
});
