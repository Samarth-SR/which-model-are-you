import { describe, it, expect } from 'vitest';
import {
  BASE, QUESTION_SECONDS, readingFloor, scoreQuestion, totalScore, levelForScore, placeOnLadder,
} from '../src/scoring.js';

const q = (over = {}) => ({
  difficulty: 'medium', outcome: 'correct', timeLeft: 10, elapsed: 10, words: 10,
  lostFocus: false, lifelines: [], ...over,
});

describe('scoreQuestion', () => {
  it('base points by difficulty, no bonus when time ran down to 0', () => {
    for (const d of ['easy', 'medium', 'hard']) {
      expect(scoreQuestion(q({ difficulty: d, timeLeft: 0, elapsed: 20 }))).toBe(BASE[d]);
    }
  });
  it('speed bonus = base * 0.5 * timeLeft/20 when correct', () => {
    expect(scoreQuestion(q({ difficulty: 'hard', timeLeft: 20 * 0.5, elapsed: 10 }))).toBe(300 + 75);
  });
  it('wrong costs base/3; timeout costs 0', () => {
    expect(scoreQuestion(q({ difficulty: 'hard', outcome: 'wrong' }))).toBe(-100);
    expect(scoreQuestion(q({ outcome: 'timeout', timeLeft: 0, elapsed: 20 }))).toBe(0);
  });
  it('random guess on 4 options has expected value 0 (without speed bonus)', () => {
    for (const difficulty of ['easy', 'medium', 'hard']) {
      const t = { difficulty, timeLeft: 0, elapsed: 20 };
      const ev = 0.25 * scoreQuestion(q({ ...t })) + 0.75 * scoreQuestion(q({ ...t, outcome: 'wrong' }));
      expect(Math.abs(ev)).toBeLessThanOrEqual(1); // per-question rounding only
    }
  });
  it('no speed bonus faster than the reading floor', () => {
    expect(readingFloor(5)).toBe(1.5);
    expect(readingFloor(25)).toBeCloseTo(3);
    expect(scoreQuestion(q({ words: 25, elapsed: 2.9, timeLeft: 17.1 }))).toBe(200);
    expect(scoreQuestion(q({ words: 25, elapsed: 3.1, timeLeft: 16.9 }))).toBe(Math.round(200 + 100 * 16.9 / 20));
  });
  it('no speed bonus when the tab lost focus', () => {
    expect(scoreQuestion(q({ lostFocus: true }))).toBe(200);
  });
  it('lifeline costs: 50:50 -30%, hint -20%, swap -10% of base, freeze removes bonus', () => {
    const t = { timeLeft: 0, elapsed: 20 };
    expect(scoreQuestion(q({ ...t, lifelines: ['fifty'] }))).toBe(140);
    expect(scoreQuestion(q({ ...t, lifelines: ['hint'] }))).toBe(160);
    expect(scoreQuestion(q({ ...t, lifelines: ['swap'] }))).toBe(180);
    expect(scoreQuestion(q({ lifelines: ['freeze'] }))).toBe(200);
    expect(scoreQuestion(q({ outcome: 'wrong', lifelines: ['fifty', 'hint'] }))).toBe(Math.round(-200 / 3 - 100));
  });
});

describe('totalScore', () => {
  it('sums and floors at 0', () => {
    expect(totalScore([100, -50, 25])).toBe(75);
    expect(totalScore([-100, -100])).toBe(0);
  });
});

const ladder = Array.from({ length: 33 }, (_, i) => ({ id: `m${i + 1}`, rank: i + 1 }));
const N = ladder.length;
const stats = (over = {}) => ({ correct: 10, hardCorrect: 9, lifelinesUsed: 0, ...over });

describe('ladder placement', () => {
  it('levelForScore is monotonic and spans the ladder', () => {
    let prev = -1;
    for (let s = 0; s <= 6000; s += 25) {
      const l = levelForScore(s, N);
      expect(l).toBeGreaterThanOrEqual(prev);
      prev = l;
    }
    expect(levelForScore(0, N)).toBe(0);
    expect(levelForScore(1e6, N)).toBe(N - 1);
  });
  it('Mythos needs 10/10 and no lifelines', () => {
    expect(placeOnLadder(1e6, stats(), ladder).rank).toBe(1);
    expect(placeOnLadder(1e6, stats({ lifelinesUsed: 1 }), ladder).rank).toBe(2);
    expect(placeOnLadder(1e6, stats({ correct: 9 }), ladder).rank).toBe(2);
  });
  it('top 3 need >= 9 correct including >= 3 hard', () => {
    expect(placeOnLadder(1e6, stats({ correct: 8 }), ladder).rank).toBe(4);
    expect(placeOnLadder(1e6, stats({ correct: 9, hardCorrect: 2 }), ladder).rank).toBe(4);
  });
  it('below 5/10 correct caps the player in the bottom third', () => {
    const m = placeOnLadder(1e6, stats({ correct: 4, hardCorrect: 4 }), ladder);
    expect(m.rank).toBeGreaterThan(N - Math.floor(N / 3));
  });
});

it('QUESTION_SECONDS is 20', () => expect(QUESTION_SECONDS).toBe(20));
