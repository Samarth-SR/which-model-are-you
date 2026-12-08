import { h, s, pad, codeText } from './dom.js';
import { icon } from './icons.js';
import { CATEGORY_LABEL, CATEGORY_NAME, DIFF_SHORT, LIFELINES, runLabelParts } from './labels.js';
import { planCategories, pickQuestion, pickSwap, stepDifficulty, shuffle, RUN_LENGTH } from '../draw.js';
import { scoreQuestion, BASE, QUESTION_SECONDS } from '../scoring.js';

const LOCK_MS = 400; // ignore clicks carried over from the previous question
const HOLD_MS = 950; // time to read the answer state before the next question
const MISS_HOLD_MS = 2600; // longer after a miss, so the correct answer can be read and announced
const RING_R = 15;
const RING_C = 2 * Math.PI * RING_R;
const KEYS = ['A', 'B', 'C', 'D'];

export function createQuiz({ bank, runNumber, sound, announce, onFinish }) {
  const plan = planCategories();
  const used = new Set();
  const left = new Set(LIFELINES.map((l) => l.id));
  const results = [];
  let difficulty = 'medium';
  let idx = 0;
  let cur = null; // { q, options, t0, frozenAt, lockedUntil, spent, lostFocus, answered, warned }
  let raf = 0;
  let holdTimer = 0;
  let dead = false;

  // --- static structure ---
  const ringFg = s('circle', { cx: 18, cy: 18, r: RING_R, class: 'ring-fg', 'stroke-dasharray': RING_C });
  const ring = s('svg', { viewBox: '0 0 36 36', width: 36, height: 36, class: 'ring', 'aria-hidden': 'true' },
    s('circle', { cx: 18, cy: 18, r: RING_R, class: 'ring-bg' }), ringFg);
  const clock = h('span', { class: 'clock-num' }, '00:20');
  const clockState = h('span', { class: 'clock-state' });
  const timer = h('div', { class: 'timer', role: 'timer', 'aria-label': 'Time left' }, ring, h('span', { class: 'clock-text' }, clock, clockState));
  const hudQ = h('span', { class: 'hud-q' });
  const pips = h('ol', { class: 'pips', 'aria-hidden': 'true', role: 'list' }, Array.from({ length: RUN_LENGTH }, () => h('li')));
  const tag = h('p', { class: 'qtag' });
  const qContext = h('span', { class: 'visually-hidden' });
  const qText = h('span', { class: 'q-text' });
  const heading = h('h1', { class: 'question', id: 'question', tabindex: '-1' }, qContext, qText);
  const options = h('div', { class: 'options', role: 'group', 'aria-labelledby': 'question' });
  const hint = h('p', { class: 'hint', hidden: true });
  const pending = h('li', { class: 'log-line pending', 'aria-hidden': 'true' });
  const log = h('ol', { class: 'log-list', role: 'list' }, pending);
  const lifelineBtns = Object.fromEntries(LIFELINES.map((l) => [l.id, h('button', {
    type: 'button', class: 'lifeline', 'aria-describedby': `ll-${l.id}`, onclick: () => useLifeline(l.id),
  }, h('span', { class: 'll-name' }, l.short ? [h('span', { class: 'll-long' }, l.label), h('span', { class: 'll-short' }, l.short)] : l.label), h('span', { class: 'll-cost' }, l.cost))]));

  const el = h('section', { class: 'screen quiz', 'aria-label': 'Quiz' },
    h('div', { class: 'hud' },
      h('p', { class: 'hud-line' }, h('span', null, runLabelParts(runNumber)), h('span', { class: 'sep', 'aria-hidden': 'true' }, '·'), hudQ),
      timer),
    pips,
    h('div', { class: 'quiz-grid' },
      h('div', { class: 'quiz-main' }, tag, heading, options, hint),
      h('aside', { class: 'log', 'aria-label': 'Run log' }, h('h2', { class: 'label' }, 'Run log'), log)),
    h('div', { class: 'lifelines', role: 'group', 'aria-label': 'Lifelines, one use each' }, Object.values(lifelineBtns),
      LIFELINES.map((l) => h('span', { id: `ll-${l.id}`, class: 'visually-hidden' }, l.aria))));

  // --- focus tracking: leaving the tab forfeits the speed bonus for this question ---
  const markLost = () => { if (cur && !cur.answered) cur.lostFocus = true; };
  const onVis = () => { if (document.visibilityState === 'hidden') markLost(); };
  document.addEventListener('visibilitychange', onVis);
  window.addEventListener('blur', markLost);

  function show(q, carried = []) {
    used.add(q.id);
    const now = performance.now();
    cur = { q, options: shuffle(q.options), t0: now, frozenAt: carried.includes('freeze') ? 0 : null, lockedUntil: now + LOCK_MS, spent: carried,
      lostFocus: document.hidden || !document.hasFocus(), // focus may have left during the hold, when blur can't fire again
      answered: false, warned: new Set(), lastTick: 99 };
    const mult = BASE[q.difficulty] / 100;
    tag.textContent = `[${CATEGORY_LABEL[q.category]} · ${q.difficulty.toUpperCase()} ×${mult}]`;
    qContext.textContent = `Question ${idx + 1} of ${RUN_LENGTH}, ${CATEGORY_NAME[q.category]}, ${q.difficulty}: `;
    qText.replaceChildren(...codeText(q.question));
    hudQ.textContent = `Q ${pad(idx + 1)}/${RUN_LENGTH}`;
    hint.hidden = true;
    hint.replaceChildren();
    options.replaceChildren(...cur.options.map((text, i) => h('button', {
      type: 'button', class: 'option', style: `--i:${i}`, 'aria-disabled': 'true', 'data-text': text,
      onclick: (e) => { if (!e.currentTarget.classList.contains('out')) answer(text); },
    }, h('span', { class: 'key', 'aria-hidden': 'true' }, KEYS[i]), h('span', { class: 'opt-text' }, codeText(text)), h('span', { class: 'opt-state' }))));
    setTimeout(() => { if (cur?.q === q) options.querySelectorAll('.option:not(.out)').forEach((b) => b.removeAttribute('aria-disabled')); }, LOCK_MS);
    timer.classList.remove('frozen', 'warn', 'timeout');
    clockState.textContent = '';
    if (cur.frozenAt != null) { timer.classList.add('frozen'); clockState.textContent = 'FROZEN'; }
    pips.children[idx].className = 'now';
    pending.replaceChildren(h('span', null, `Q${pad(idx + 1)}`), h('span', null, 'RUN'), h('span', null, DIFF_SHORT[q.difficulty]), h('span', { class: 'dots' }, '···'), h('span'));
    syncLifelines();
    heading.focus({ preventScroll: false });
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(tick);
  }

  const elapsedNow = () => (performance.now() - cur.t0) / 1000;

  function tick() {
    if (!cur || cur.answered) return;
    const e = cur.frozenAt ?? elapsedNow();
    const leftS = Math.max(0, QUESTION_SECONDS - e);
    ringFg.style.strokeDashoffset = String(RING_C * (1 - leftS / QUESTION_SECONDS));
    const whole = Math.ceil(leftS);
    const label = `00:${pad(whole)}`;
    if (clock.textContent !== label) clock.textContent = label;
    if (cur.frozenAt == null) {
      timer.classList.toggle('warn', whole <= 5);
      if (whole <= 5 && whole > 0 && whole < cur.lastTick) sound.tick();
      cur.lastTick = whole;
      for (const mark of [10, 5]) if (whole === mark && !cur.warned.has(mark)) { cur.warned.add(mark); announce(`${mark} seconds left.`); }
      if (leftS <= 0) return answer(null);
    }
    raf = requestAnimationFrame(tick);
  }

  function answer(choice) {
    if (!cur || cur.answered) return;
    if (choice !== null && performance.now() < cur.lockedUntil) return;
    // rAF pauses in background tabs: a click that lands before the first tick back must not beat the clock
    if (choice !== null && cur.frozenAt == null && elapsedNow() >= QUESTION_SECONDS) choice = null;
    cur.answered = true;
    cancelAnimationFrame(raf);
    const { q } = cur;
    const elapsed = Math.min(elapsedNow(), QUESTION_SECONDS);
    const outcome = choice === null ? 'timeout' : choice === q.correct ? 'correct' : 'wrong';
    const ok = outcome === 'correct';
    const points = scoreQuestion({
      difficulty: q.difficulty, outcome, elapsed, timeLeft: QUESTION_SECONDS - elapsed,
      words: q.question.split(/\s+/).length, lostFocus: cur.lostFocus, lifelines: cur.spent,
    });
    results.push({ id: q.id, category: q.category, difficulty: q.difficulty, outcome, elapsed, points, lifelines: [...cur.spent] });

    for (const b of options.children) {
      b.setAttribute('aria-disabled', 'true');
      const t = b.dataset.text;
      const st = b.querySelector('.opt-state');
      if (t === q.correct) {
        b.classList.add(t === choice ? 'is-pass' : 'is-answer');
        st.replaceChildren(icon('pass', 16), t === choice ? 'PASS' : 'ANSWER');
      } else if (t === choice) {
        b.classList.add('is-fail');
        st.replaceChildren(icon('fail', 16), 'FAIL');
      }
    }
    if (outcome === 'timeout') { timer.classList.add('timeout'); clockState.textContent = 'TIMEOUT'; }
    const word = { correct: 'PASS', wrong: 'FAIL', timeout: 'TIME' }[outcome];
    pips.children[idx].className = ok ? 'pass' : 'fail';
    pending.before(h('li', { class: `log-line ${ok ? 'pass' : 'fail'}` },
      h('span', null, `Q${pad(idx + 1)}`), h('span', { class: 'log-word' }, word), h('span', null, DIFF_SHORT[q.difficulty]),
      h('span', null, `${elapsed.toFixed(1)}s`), h('span', { class: 'log-pts' }, `${points > 0 ? '+' : ''}${points}`)));
    (ok ? sound.pass : sound.fail)();
    announce(ok ? `Pass. ${points > 0 ? '+' : ''}${points} points.`
      : `${outcome === 'timeout' ? 'Time is up' : 'Fail'}. The answer was ${q.correct}.`);

    difficulty = stepDifficulty(difficulty, ok);
    holdTimer = setTimeout(next, ok ? HOLD_MS : MISS_HOLD_MS);
  }

  function next() {
    if (dead) return;
    idx++;
    if (idx >= RUN_LENGTH) return finish();
    show(pickQuestion(bank, { category: plan[idx], difficulty, used }));
  }

  function syncLifelines() {
    for (const [id, b] of Object.entries(lifelineBtns)) {
      const spentHere = cur?.spent.includes(id) && !['fifty', 'hint', 'swap'].includes(id);
      // Used lifelines stay focusable (aria-disabled) so focus isn't dropped from the button just pressed.
      b.toggleAttribute('aria-disabled', !left.has(id));
      b.disabled = left.has(id) && id === 'swap' && !pickSwap(bank, cur.q, used);
      b.classList.toggle('used', !left.has(id));
      b.querySelector('.ll-cost').textContent = !left.has(id) ? (spentHere ? 'active' : 'used') : LIFELINES.find((l) => l.id === id).cost;
    }
  }

  function useLifeline(id) {
    if (!cur || cur.answered || !left.has(id)) return;
    const sw = id === 'swap' ? pickSwap(bank, cur.q, used) : null;
    if (id === 'swap' && !sw) return;
    left.delete(id);
    sound.select();
    if (sw) {
      announce('Question swapped.');
      // Only costs that still apply follow the swap: the new question shows no removed options or hint.
      return show(sw, [...cur.spent.filter((l) => l === 'freeze'), 'swap']);
    }
    cur.spent.push(id);
    if (id === 'fifty') {
      const wrong = shuffle([...options.children].filter((b) => b.dataset.text !== cur.q.correct)).slice(0, 2);
      for (const b of wrong) {
        b.classList.add('out');
        b.setAttribute('aria-disabled', 'true');
        b.querySelector('.opt-state').textContent = 'REMOVED';
      }
      announce('Two wrong answers removed.');
      heading.focus();
    }
    if (id === 'hint') {
      hint.replaceChildren(h('span', { class: 'label' }, 'Ask the AI'), h('span', null, cur.q.hint));
      hint.hidden = false;
      hint.scrollIntoView({ block: 'nearest' });
      announce(`Hint: ${cur.q.hint}`);
    }
    if (id === 'freeze') {
      cur.frozenAt = elapsedNow();
      timer.classList.remove('warn');
      timer.classList.add('frozen');
      clockState.textContent = 'FROZEN';
      announce('Timer frozen. No speed bonus on this question.');
    }
    syncLifelines();
  }

  function finish() {
    pending.remove();
    destroy();
    onFinish(results);
  }

  function destroy() {
    dead = true;
    cancelAnimationFrame(raf);
    clearTimeout(holdTimer);
    cur = null;
    document.removeEventListener('visibilitychange', onVis);
    window.removeEventListener('blur', markLost);
  }

  return { el, start: () => show(pickQuestion(bank, { category: plan[0], difficulty, used })), destroy };
}
