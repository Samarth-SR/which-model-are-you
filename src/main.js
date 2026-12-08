import '@fontsource-variable/jetbrains-mono';
import '@fontsource-variable/bricolage-grotesque/standard.css';
import './styles/tokens.css';
import './styles/base.css';
import './styles/app.css';

import questions from './data/questions.json';
import models from './data/models.json';
import { h } from './ui/dom.js';
import { icon } from './ui/icons.js';
import { renderLanding } from './ui/landing.js';
import { createQuiz } from './ui/quiz.js';
import { renderResult } from './ui/result.js';
import { renderBoard } from './ui/board.js';
import { load, saveRun, setMuted, leaderboard } from './storage.js';
import { totalScore, placeOnLadder } from './scoring.js';
import { sound, setSoundMuted } from './sound.js';

// Reading localStorage itself can throw when storage is blocked; storage.js then falls back to memory.
const store = (() => {
  try { return globalThis.localStorage; } catch { return { getItem() { throw new Error('blocked'); }, setItem() { throw new Error('blocked'); } }; }
})();
let state = load(store);
let playerName = '';
let quiz = null;

const NOTICES = {
  reset: 'Saved runs were unreadable, so the leaderboard was reset.',
  unavailable: 'This browser blocks storage: you can play, but runs won’t be saved.',
};
let notice = NOTICES[state.status] ?? null;

// --- persistent chrome ---
const announcer = h('div', { class: 'visually-hidden', 'aria-live': 'polite', 'aria-atomic': 'true' });
const announce = (msg) => { announcer.textContent = ''; requestAnimationFrame(() => { announcer.textContent = msg; }); };
const soundBtn = h('button', { type: 'button', class: 'icon-btn', onclick: toggleSound });
const main = h('main', { id: 'main', class: 'main' });
const header = h('header', { class: 'topbar' },
  h('button', { type: 'button', class: 'brand', onclick: () => go('landing'), 'aria-describedby': 'brand-desc' }, 'WMAY', h('span', { class: 'brand-v' }, '/v1')),
  h('span', { id: 'brand-desc', class: 'visually-hidden' }, 'Which Model Are You? Back to start'),
  h('nav', { class: 'topnav', 'aria-label': 'Main' },
    h('button', { type: 'button', class: 'link', onclick: () => go('board') }, 'Leaderboard'),
    soundBtn));
document.querySelector('#app').replaceWith(h('div', { class: 'shell' }, header, main, announcer));

function syncSound() {
  setSoundMuted(state.muted);
  soundBtn.replaceChildren(icon(state.muted ? 'soundOff' : 'soundOn'), h('span', { class: 'sound-label' }, 'Sound'));
  soundBtn.setAttribute('aria-pressed', String(!state.muted));
}
function toggleSound() {
  state = { ...state, muted: !state.muted };
  setMuted(store, state.muted);
  syncSound();
  sound.select();
}
syncSound();

const TITLES = { landing: 'Which Model Are You?', quiz: 'Eval run · Which Model Are You?', result: 'Result · Which Model Are You?', board: 'Leaderboard · Which Model Are You?' };

function mount(node, screen) {
  document.title = TITLES[screen];
  document.body.dataset.screen = screen;
  main.replaceChildren(node);
  window.scrollTo(0, 0);
  node.querySelector('h1')?.focus({ preventScroll: true });
}

function go(screen, data) {
  if (quiz && screen !== 'quiz') {
    if (!window.confirm('Leave this run? It won’t be saved.')) return;
    quiz.destroy();
    quiz = null;
  }
  state = { ...load(store), muted: state.muted };
  const board = leaderboard(state);
  if (screen === 'landing') {
    mount(renderLanding({ name: playerName, board, models, notice, onStart: startRun, onBoard: () => go('board') }), screen);
    notice = null;
  } else if (screen === 'board') {
    mount(renderBoard({ board, models, onStart: () => go('landing') }), screen);
  } else if (screen === 'result') {
    const view = renderResult({ ...data, models, playerName, onAgain: () => startRun(playerName), onBoard: () => go('board') });
    mount(view.el, screen);
    view.reveal();
  }
}

function startRun(name) {
  playerName = name;
  const runNumber = state.runs + 1;
  quiz = createQuiz({ bank: questions, runNumber, sound, announce, onFinish: (results) => finishRun(results, runNumber) });
  mount(quiz.el, 'quiz');
  quiz.start();
}

function finishRun(results, runNumber) {
  quiz = null;
  const score = totalScore(results.map((r) => r.points));
  const correct = results.filter((r) => r.outcome === 'correct');
  const model = placeOnLadder(score, {
    correct: correct.length,
    hardCorrect: correct.filter((r) => r.difficulty === 'hard').length,
    lifelinesUsed: results.reduce((n, r) => n + r.lifelines.length, 0),
  }, models);
  const saved = saveRun(store, { name: playerName, score, modelId: model.id, correct: correct.length });
  go('result', { model, score, results, runNumber, saved });
}

go('landing');
