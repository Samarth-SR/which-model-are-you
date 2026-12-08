// Question drawing: category plan, adaptive difficulty, swap and option shuffle. Pure given an rng.

export const CATEGORIES = ['ai-ml', 'cs', 'coding', 'os', 'dbms', 'networking', 'general'];
export const DIFFICULTIES = ['easy', 'medium', 'hard'];
export const RUN_LENGTH = 10;
export const AI_COUNT = 5;

export function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function shuffle(arr, rng = Math.random) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** 10 category slots: AI_COUNT AI/ML, the rest distinct non-AI categories, in random order. */
export function planCategories(rng = Math.random) {
  const others = shuffle(CATEGORIES.slice(1), rng).slice(0, RUN_LENGTH - AI_COUNT);
  return shuffle([...Array(AI_COUNT).fill('ai-ml'), ...others], rng);
}

export function stepDifficulty(d, correct) {
  const i = DIFFICULTIES.indexOf(d) + (correct ? 1 : -1);
  return DIFFICULTIES[Math.max(0, Math.min(DIFFICULTIES.length - 1, i))];
}

const pick = (list, rng) => (list.length ? list[Math.floor(rng() * list.length)] : null);

/** Unused question for the slot; falls back to same difficulty in any category, then anything unused. */
export function pickQuestion(bank, { category, difficulty, used, rng = Math.random }) {
  const free = bank.filter((q) => !used.has(q.id));
  return (
    pick(free.filter((q) => q.category === category && q.difficulty === difficulty), rng) ||
    pick(free.filter((q) => q.difficulty === difficulty), rng) ||
    pick(free, rng)
  );
}

/** Unused question of the same category and difficulty, or null. */
export function pickSwap(bank, current, used, rng = Math.random) {
  return pick(
    bank.filter((q) => !used.has(q.id) && q.id !== current.id && q.category === current.category && q.difficulty === current.difficulty),
    rng,
  );
}
