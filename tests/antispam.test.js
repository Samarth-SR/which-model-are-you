import { describe, it, expect } from 'vitest';
import { readFileSync, existsSync } from 'node:fs';
import { mulberry32 } from '../src/draw.js';
import { summarize } from '../scripts/sim-lib.js';

const path = new URL('../src/data/questions.json', import.meta.url);
const read = (u) => JSON.parse(readFileSync(u, 'utf8'));

describe.runIf(existsSync(path))('anti-spam (simulated, 2000 runs each)', () => {
  const bank = read(path);
  const models = read(new URL('../src/data/models.json', import.meta.url));
  for (const type of ['spam-B-instant', 'random-instant', 'random-slow']) {
    it(`${type} lands in the bottom third`, () => {
      const s = summarize(type, bank, models, mulberry32(7), 2000);
      expect(s.bottomThirdPct).toBeGreaterThanOrEqual(99);
      expect(s.top3Pct).toBe(0);
    });
  }
  it('the best fast-bad strategy (guess at the reading floor, burn lifelines) still lands in the bottom third', () => {
    // Not one of the spec's three spam types; measured 96.2% (10k runs). Lucky 5-7/10 runs earn real points,
    // and tightening the bands to catch them pushes honest average players down (see README).
    expect(summarize('random-floor', bank, models, mulberry32(7), 4000).bottomThirdPct).toBeGreaterThanOrEqual(95);
  });
  it('perfect play reaches Mythos, fast or careful; strong play mostly does not', () => {
    expect(summarize('perfect', bank, models, mulberry32(7), 2000).mythosPct).toBeGreaterThan(50);
    expect(summarize('perfect-careful', bank, models, mulberry32(7), 2000).mythosPct).toBeGreaterThan(50);
    expect(summarize('strong', bank, models, mulberry32(7), 2000).mythosPct).toBeLessThan(5);
  });
});
