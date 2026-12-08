import { describe, it, expect } from 'vitest';
import { KEY, sanitizeName, load, saveRun, setMuted, leaderboard } from '../src/storage.js';

const mem = (init = {}) => {
  const m = new Map(Object.entries(init));
  return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k), m };
};
const entry = (i, score) => ({ name: `p${i}`, score, modelId: 'x', correct: 5 });

describe('storage', () => {
  it('sanitizeName trims, collapses spaces, strips control chars, caps at 20', () => {
    expect(sanitizeName('  ada  lovelace ')).toBe('ada lovelace');
    expect(sanitizeName('a\u0000b\nc')).toBe('ab c');
    expect(sanitizeName('x'.repeat(40))).toHaveLength(20);
    expect(sanitizeName('   ')).toBe('');
    expect(sanitizeName(null)).toBe('');
    expect(sanitizeName('ad‮a')).toBe('ada');
  });
  it('fresh storage: empty, muted by default', () => {
    const s = load(mem());
    expect(s).toMatchObject({ entries: [], muted: true, status: 'ok' });
  });
  it('corrupt JSON or wrong shape resets gracefully', () => {
    for (const bad of ['{nope', '"str"', '{"v":1,"entries":"x"}', 'null']) {
      const st = mem({ [KEY]: bad });
      expect(load(st)).toMatchObject({ entries: [], status: 'reset' });
    }
  });
  it('drops invalid entries but keeps valid ones', () => {
    const good = { id: 'a', name: 'ok', score: 10, modelId: 'm', correct: 3, date: '2026-01-01T10:00:00.000Z' };
    const st = mem({ [KEY]: JSON.stringify({ v: 1, muted: false, entries: [good, { name: '<b>', score: 'NaN' }, { ...good, id: 'b', date: 'garbage' }, { ...good, id: 'c', name: ' x ' }, { ...good, id: 'd', score: 1e308 }] }) });
    const s = load(st);
    expect(s.entries).toEqual([good]);
    expect(s.muted).toBe(false);
  });
  it('saveRun persists, returns rank, survives reload', () => {
    const st = mem();
    saveRun(st, entry(1, 100));
    const r = saveRun(st, entry(2, 300));
    expect(r.rank).toBe(1);
    const again = load(st);
    expect(again.entries).toHaveLength(2);
    expect(again.lastId).toBe(r.entry.id);
  });
  it('leaderboard shows top 20 and the latest run even outside it', () => {
    const st = mem();
    for (let i = 0; i < 25; i++) saveRun(st, entry(i, 1000 + i));
    const last = saveRun(st, entry(99, 5)).entry;
    const lb = leaderboard(load(st));
    expect(lb.top).toHaveLength(20);
    expect(lb.top[0].score).toBe(1024);
    expect(lb.you).toMatchObject({ id: last.id, rank: 26, inTop: false });
  });
  it('setMuted persists the toggle', () => {
    const st = mem();
    setMuted(st, false);
    expect(load(st).muted).toBe(false);
  });
  it('unavailable storage still works in memory', () => {
    const broken = { getItem() { throw new Error('denied'); }, setItem() { throw new Error('denied'); } };
    expect(load(broken).status).toBe('unavailable');
    expect(saveRun(broken, entry(1, 10)).rank).toBe(1);
  });
});
