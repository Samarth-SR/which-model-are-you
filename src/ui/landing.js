import { h } from './dom.js';
import { icon } from './icons.js';
import { boardTable } from './board.js';
import { ladderList } from './result.js';
import { sanitizeName } from '../storage.js';

export function renderLanding({ name, board, models, notice, onStart, onBoard }) {
  const input = h('input', {
    id: 'run-name', name: 'run-name', type: 'text', maxlength: '20', autocomplete: 'nickname', spellcheck: 'false',
    'aria-describedby': 'name-help name-error', value: name ?? '',
  });
  const count = h('span', { class: 'count', 'aria-hidden': 'true' });
  const error = h('p', { id: 'name-error', class: 'field-error', 'aria-live': 'polite' });
  const syncCount = () => { count.textContent = `${String(input.value.length).padStart(2, '0')}/20`; };
  input.addEventListener('input', () => { syncCount(); if (error.textContent) { error.textContent = ''; input.removeAttribute('aria-invalid'); } });
  syncCount();

  const form = h('form', {
    class: 'start', novalidate: true,
    onsubmit: (e) => {
      e.preventDefault();
      const clean = sanitizeName(input.value);
      if (!clean) {
        error.textContent = 'Enter a name for your run (1–20 characters).';
        input.setAttribute('aria-invalid', 'true');
        input.focus();
        return;
      }
      onStart(clean);
    },
  },
  h('div', { class: 'field-head' }, h('label', { for: 'run-name', class: 'label' }, 'Run name'), count),
  input,
  h('p', { id: 'name-help', class: 'visually-hidden' }, 'Shown on the leaderboard. Up to 20 characters.'),
  error,
  h('button', { type: 'submit', class: 'btn primary' }, 'Start eval run', icon('arrow')));

  const preview = board.top.slice(0, 5);
  return h('section', { class: 'screen landing', 'aria-labelledby': 'title' },
    h('div', { class: 'landing-main' },
      h('h1', { id: 'title', class: 'title', tabindex: '-1' }, 'Which model', h('br'), 'are you?'),
      h('p', { class: 'lede' }, '10 questions on AI, code and systems. 20 seconds each. Speed and difficulty count; guessing doesn’t. Your score places you on a ladder of ',
        h('strong', null, `${models.length} real models`), '.'),
      form,
      notice ? h('p', { class: 'notice', role: 'status' }, notice) : null),
    h('div', { class: 'landing-board' },
      h('div', { class: 'board-title' }, h('h2', { class: 'label' }, 'Leaderboard · top 5'),
        preview.length ? h('button', { type: 'button', class: 'link', onclick: onBoard }, 'Full leaderboard', icon('arrow', 16)) : null),
      preview.length
        ? boardTable({ rows: preview, you: null, models, compact: true, caption: 'Top 5 runs' })
        : h('p', { class: 'empty' }, 'No runs yet. Be run #0001.'),
      h('div', { class: 'board-title ladder-preview-title' }, h('h2', { class: 'label' }, `The ladder · ${models.length} models`)),
      h('div', { class: 'ladder-preview' }, ladderList(models, null)),
      h('p', { class: 'source muted' }, `Ranked from Artificial Analysis and LMArena data, as of ${models[0].asOf}.`)));
}
