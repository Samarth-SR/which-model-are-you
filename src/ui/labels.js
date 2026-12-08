import { h } from './dom.js';

export const CATEGORY_LABEL = {
  'ai-ml': 'AI/ML', cs: 'CS', coding: 'CODE', os: 'OS', dbms: 'DBMS', networking: 'NET', general: 'GENERAL',
};
export const CATEGORY_NAME = {
  'ai-ml': 'AI and machine learning', cs: 'computer science', coding: 'coding', os: 'operating systems',
  dbms: 'databases', networking: 'networking', general: 'general tech',
};
export const DIFF_SHORT = { easy: 'easy', medium: 'med', hard: 'hard' };
export const LIFELINES = [
  { id: 'fifty', label: '50:50', cost: '−30%', aria: '50:50: remove two wrong answers. Costs 30% of this question.' },
  { id: 'hint', label: 'Ask the AI', short: 'Ask AI', cost: '−20%', aria: 'Ask the AI: show a hint. Costs 20% of this question.' },
  { id: 'swap', label: 'Swap', cost: '−10%', aria: 'Swap: replace this question with another of the same level. Costs 10%.' },
  { id: 'freeze', label: 'Freeze', cost: 'no bonus', aria: 'Freeze: stop the timer. This question earns no speed bonus.' },
];
export const runLabel = (n) => `EVAL RUN #${String(n).padStart(4, '0')}`;
export const runLabelParts = (n) => [h('span', { class: 'hud-eval' }, 'EVAL '), `RUN #${String(n).padStart(4, '0')}`];
