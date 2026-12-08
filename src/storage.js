// Leaderboard + settings in localStorage under one versioned key. Never trusts stored data.

export const KEY = 'wmay:v1';
const fresh = () => ({ v: 1, muted: true, runs: 0, lastId: null, entries: [] });
let memory = null; // used when localStorage is unavailable (private mode, blocked)

export function sanitizeName(raw) {
  return String(raw ?? '')
    .replace(/[\u0000-\u0009\u000B-\u001F\u007F\u200B-\u200F\u202A-\u202E\u2066-\u2069]/g, '') // control, zero-width, bidi overrides
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 20)
    .trim();
}

const validEntry = (e) =>
  e && typeof e === 'object' &&
  typeof e.id === 'string' &&
  typeof e.name === 'string' && e.name.length > 0 && e.name === sanitizeName(e.name) &&
  Number.isFinite(e.score) && e.score >= 0 && e.score <= 1e5 &&
  typeof e.modelId === 'string' &&
  Number.isInteger(e.correct) && e.correct >= 0 && e.correct <= 10 &&
  typeof e.date === 'string' && /^\d{4}-\d\d-\d\dT/.test(e.date) && !Number.isNaN(Date.parse(e.date));

export function load(storage = globalThis.localStorage) {
  if (memory) return { ...memory, status: 'unavailable' }; // a write failed earlier (quota or blocked)
  let raw;
  try {
    raw = storage.getItem(KEY);
  } catch {
    return { ...fresh(), status: 'unavailable' };
  }
  if (raw == null) return { ...fresh(), status: 'ok' };
  try {
    const d = JSON.parse(raw);
    if (!d || typeof d !== 'object' || !Array.isArray(d.entries)) throw new Error('shape');
    const entries = d.entries.filter(validEntry);
    return {
      v: 1,
      muted: d.muted !== false,
      runs: Number.isInteger(d.runs) && d.runs >= 0 ? d.runs : entries.length,
      lastId: entries.some((e) => e.id === d.lastId) ? d.lastId : null,
      entries,
      status: 'ok',
    };
  } catch {
    write(storage, fresh());
    return { ...fresh(), status: 'reset' };
  }
}

function write(storage, state) {
  const { status, ...data } = state;
  try {
    storage.setItem(KEY, JSON.stringify(data));
    return true;
  } catch {
    memory = data;
    return false;
  }
}

const byScore = (a, b) => b.score - a.score || a.date.localeCompare(b.date);

/** Adds a finished run. entry: { name, score, modelId, correct }. Returns { entry, rank, saved }. */
export function saveRun(storage, { name, score, modelId, correct }) {
  const state = load(storage);
  const runs = state.runs + 1;
  const entry = {
    id: `${Date.now().toString(36)}-${runs}`,
    name: sanitizeName(name) || 'anonymous',
    score: Math.max(0, Math.round(score)),
    modelId,
    correct,
    date: new Date().toISOString(),
  };
  // Cap storage at 500 runs, never evicting the top 20 scores.
  let entries = [...state.entries, entry];
  if (entries.length > 500) {
    const keep = new Set([...entries].sort(byScore).slice(0, 20).map((e) => e.id));
    entries = [...entries.filter((e) => keep.has(e.id)), ...entries.filter((e) => !keep.has(e.id)).slice(-480)]
      .sort((a, b) => a.date.localeCompare(b.date));
  }
  const saved = write(storage, { ...state, runs, lastId: entry.id, entries });
  const rank = [...entries].sort(byScore).findIndex((e) => e.id === entry.id) + 1;
  return { entry, rank, saved };
}

export function setMuted(storage, muted) {
  write(storage, { ...load(storage), muted });
}

/** Top `n` by score, plus the latest run's rank (even outside the top). */
export function leaderboard(state, n = 20) {
  const sorted = [...state.entries].sort(byScore);
  const i = sorted.findIndex((e) => e.id === state.lastId);
  return {
    top: sorted.slice(0, n).map((e, k) => ({ ...e, rank: k + 1 })),
    you: i < 0 ? null : { ...sorted[i], rank: i + 1, inTop: i < n },
  };
}
