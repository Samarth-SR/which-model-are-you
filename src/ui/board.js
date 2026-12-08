import { h } from './dom.js';
import { icon } from './icons.js';

const fmtDate = (iso) => new Date(iso).toLocaleDateString(undefined, { day: '2-digit', month: 'short' });

/** Leaderboard table. rows: entries with rank; you: latest run ({ id, rank, inTop }) or null. */
export function boardTable({ rows, you, models, compact = false, caption }) {
  const name = (id) => models.find((m) => m.id === id)?.name ?? 'Unknown model';
  const row = (e) => h('tr', { class: you && e.id === you.id ? 'you' : null },
    h('td', { class: 'num' }, String(e.rank).padStart(2, '0')),
    h('td', { class: 'name' }, e.name, you && e.id === you.id ? h('span', { class: 'you-tag' }, 'You') : null),
    h('td', { class: 'num' }, e.score.toLocaleString('en-US')),
    compact ? null : h('td', { class: 'num wide-only' }, `${e.correct}/10`),
    h('td', { class: 'model' }, name(e.modelId)),
    compact ? null : h('td', { class: 'wide-only' }, h('time', { datetime: e.date }, fmtDate(e.date))));
  const body = rows.map(row);
  if (you && !you.inTop) {
    body.push(h('tr', { class: 'gap', 'aria-hidden': 'true' }, h('td', { colspan: compact ? 4 : 6 }, '⋯')), row(you));
  }
  return h('table', { class: `board${compact ? ' compact' : ''}` },
    h('caption', { class: 'visually-hidden' }, caption),
    h('thead', null, h('tr', null,
      h('th', { scope: 'col', class: 'num' }, '#'), h('th', { scope: 'col' }, 'Name'), h('th', { scope: 'col', class: 'num' }, 'Score'),
      compact ? null : h('th', { scope: 'col', class: 'num wide-only' }, 'Correct'),
      h('th', { scope: 'col' }, 'Model'),
      compact ? null : h('th', { scope: 'col', class: 'wide-only' }, 'Date'))),
    h('tbody', null, body));
}

export function renderBoard({ board, models, onStart }) {
  const empty = board.top.length === 0;
  return h('section', { class: 'screen board-screen', 'aria-labelledby': 'board-h' },
    h('div', { class: 'board-head' },
      h('h1', { id: 'board-h', tabindex: '-1' }, 'Leaderboard'),
      h('p', { class: 'muted' }, 'Top 20 runs in this browser.')),
    empty
      ? h('p', { class: 'empty' }, 'No runs yet. Be run #0001.')
      : boardTable({ rows: board.top, you: board.you, models, caption: 'Top 20 runs by score' }),
    h('button', { type: 'button', class: 'btn primary', onclick: onStart }, 'Start a new run', icon('arrow')));
}
