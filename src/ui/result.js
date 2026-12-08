import { h, pad, reducedMotion } from './dom.js';
import { icon } from './icons.js';
import { runLabel, DIFF_SHORT } from './labels.js';

/** The ranked model list, best first; youId marks the player's row. */
export function ladderList(models, youId) {
  return h('ol', { class: 'ladder-list', role: 'list', tabindex: '0', 'aria-label': `Model ladder, ${models.length} models, best first` },
    models.map((m) => h('li', { class: m.id === youId ? 'you' : null, 'aria-current': m.id === youId ? 'true' : null },
      h('span', { class: 'num' }, pad(m.rank)),
      h('span', { class: 'l-name' }, m.name),
      h('span', { class: 'l-maker' }, m.maker),
      m.id === youId ? h('span', { class: 'you-tag' }, 'You') : null)));
}

const SIZE = { tiny: 'Tiny', small: 'Small', mid: 'Mid-size', large: 'Large', frontier: 'Frontier' };
const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';

export function renderResult({ model, models, score, results, runNumber, playerName, saved, onAgain, onBoard }) {
  const correct = results.filter((r) => r.outcome === 'correct');
  const hard = correct.filter((r) => r.difficulty === 'hard').length;
  const lifelines = [...new Set(results.flatMap((r) => r.lifelines))];
  const longestWord = Math.max(...model.name.split(/\s+/).map((w) => w.length));

  const nameEl = h('span', { class: 'model-name', 'aria-hidden': 'true', style: `--len:${longestWord}` }, model.name);
  const spec = (k, v) => h('div', { class: 'spec-row' }, h('dt', null, k), h('dd', null, v));
  const ladder = ladderList(models, model.id);

  const el = h('section', { class: 'screen result', 'aria-labelledby': 'result-h' },
    h('div', { class: 'hud' }, h('p', { class: 'hud-line' }, runLabel(runNumber), h('span', { class: 'sep', 'aria-hidden': 'true' }, '·'), 'Complete', h('span', { class: 'sep', 'aria-hidden': 'true' }, '·'), h('span', { class: 'hud-name' }, playerName))),
    h('div', { class: 'result-grid' },
      h('div', { class: 'result-head' },
        h('h1', { id: 'result-h', tabindex: '-1' },
          h('span', { class: 'you-are' }, 'You are '), nameEl, h('span', { class: 'visually-hidden' }, model.name))),
      h('article', { class: 'card', 'aria-label': `${model.name} spec sheet` },
        h('dl', { class: 'spec reveal', style: '--d:0' },
          spec('Maker', model.maker),
          spec('Weights', model.openWeights ? 'Open' : 'Closed'),
          spec('Size class', SIZE[model.sizeClass]),
          spec('Rank', `#${model.rank} of ${models.length}`)),
        h('p', { class: 'tagline reveal', style: '--d:1' }, model.tagline),
        h('dl', { class: 'stats reveal', style: '--d:2' },
          h('div', null, h('dt', null, 'Score'), h('dd', null, score.toLocaleString('en-US'))),
          h('div', null, h('dt', null, 'Accuracy'), h('dd', null, `${correct.length}/10`)),
          h('div', null, h('dt', null, 'Hard passed'), h('dd', null, String(hard))),
          h('div', null, h('dt', null, 'Lifelines'), h('dd', null, String(lifelines.length)))),
        h('p', { class: 'saved reveal muted', style: '--d:3', role: 'status' },
          saved.saved ? `Saved to the leaderboard at #${saved.rank}.` : 'This browser blocks storage, so the run could not be saved.'),
        h('div', { class: 'actions' },
          h('button', { type: 'button', class: 'btn primary', onclick: onAgain }, 'Run again', icon('arrow')),
          h('button', { type: 'button', class: 'btn', onclick: onBoard }, 'Leaderboard'))),
      h('section', { class: 'ladder', 'aria-labelledby': 'ladder-h' },
        h('div', { class: 'ladder-head' }, h('h2', { id: 'ladder-h', class: 'label' }, 'Model ladder'),
          h('p', { class: 'label muted' }, `as of ${model.asOf}`)),
        ladder),
      h('section', { class: 'runlog', 'aria-labelledby': 'log-h' },
        h('h2', { id: 'log-h', class: 'label' }, 'Run log'),
        h('ol', { class: 'log-list', role: 'list' }, results.map((r, i) => h('li', { class: `log-line ${r.outcome === 'correct' ? 'pass' : 'fail'}` },
          h('span', null, `Q${pad(i + 1)}`),
          h('span', { class: 'log-word' }, { correct: 'PASS', wrong: 'FAIL', timeout: 'TIME' }[r.outcome]),
          h('span', null, DIFF_SHORT[r.difficulty]),
          h('span', null, `${r.elapsed.toFixed(1)}s`),
          h('span', { class: 'log-pts' }, `${r.points > 0 ? '+' : ''}${r.points}`)))))));

  // Reveal: the ladder scrolls from the bottom and settles on the player's row, then the name decodes.
  function reveal() {
    const row = ladder.querySelector('li.you');
    // Centre the YOU row, snapped to a row boundary so no row is sliced at the top edge.
    const rows = [...ladder.children];
    const above = Math.floor((ladder.clientHeight / row.offsetHeight - 1) / 2);
    const target = rows[Math.max(0, rows.indexOf(row) - above)].offsetTop;
    let stopped = false;
    const settle = () => {
      if (stopped) return;
      stopped = true;
      ladder.scrollTop = target;
      nameEl.textContent = model.name;
      el.classList.add('revealed');
      removeEventListener('keydown', settle);
      removeEventListener('pointerdown', settle);
    };
    if (reducedMotion()) return settle();
    setTimeout(settle, 2600); // never leave the card hidden if a frame is dropped
    addEventListener('keydown', settle);
    addEventListener('pointerdown', settle);
    const from = ladder.scrollHeight;
    ladder.scrollTop = from;
    const t0 = performance.now();
    const SCROLL = 1100, DECODE = 420;
    const step = (now) => {
      if (stopped) return;
      const t = Math.min(1, (now - t0) / SCROLL);
      ladder.scrollTop = from + (target - from) * (1 - Math.pow(1 - t, 4));
      if (t < 1) return requestAnimationFrame(step);
      row.classList.add('lock');
      const d0 = performance.now();
      const decode = (n) => {
        if (stopped) return;
        const k = Math.min(1, (n - d0) / DECODE);
        const fixed = Math.floor(model.name.length * k);
        nameEl.textContent = model.name.slice(0, fixed) + [...model.name.slice(fixed)].map((c) => (c === ' ' ? ' ' : GLYPHS[(Math.random() * GLYPHS.length) | 0])).join('');
        if (k < 1) requestAnimationFrame(decode);
        else settle();
      };
      requestAnimationFrame(decode);
    };
    nameEl.textContent = '';
    requestAnimationFrame(step);
  }

  return { el, reveal };
}
