# Which Model Are You?

A 10-question timed eval on AI/ML, CS, code, operating systems, databases, networking and general tech. Your speed, accuracy and the difficulty of what you answered place you on a ladder of **35 real AI models**, from TinyLlama 1.1B up to Claude Mythos 5.2. Results go on a leaderboard saved in your browser.

It's a static site: no backend, no accounts, no analytics.

![Quiz at 1440px](docs/screenshots/1440-05-quiz-fail.png)

## Run

Requires Node 20+.

```bash
npm install
npm run dev        # dev server at http://localhost:5173
npm test           # Vitest unit tests
npm run simulate   # 10,000 simulated runs per player type -> scripts/simulation-summary.md
npm run build      # static site in dist/
npm run preview    # serve dist/ at http://localhost:4173
```

### Deploy

`npm run build` outputs a self-contained static folder (`dist/`, relative asset paths, self-hosted fonts). Upload it to any static host (GitHub Pages, Netlify, Cloudflare Pages, S3), or serve it from a sub-path. No server config is needed, and there are no environment variables (`.env.example` is empty on purpose).

## How a run works

- **10 questions, 20 seconds each.** Each run has 5 AI/ML questions plus 5 from five different other categories, in random order.
- **Adaptive difficulty.** The run starts at medium. A correct answer makes the next question one step harder; a wrong answer or a timeout makes it one step easier.
- **Shuffled options.** Options are shuffled every time a question is shown, and the bank is tested so that no authored answer position (A–D) is above 30% and the correct option is the longest one in only 15–35% of questions.
- **Answer lock.** Answers are ignored for 400ms after a question appears, so a click carried over from the previous question can't land.
- **Lifelines, once each per run:**

| Lifeline | Effect | Cost |
|---|---|---|
| 50:50 | Removes two wrong options | −30% of the question's base |
| Ask the AI | Shows a hint | −20% |
| Swap | Replaces the question with an unused one of the same category and difficulty; the timer restarts | −10% |
| Freeze | Stops the timer | No speed bonus on that question |

## How scoring works

All rules live in [`src/scoring.js`](src/scoring.js) as pure functions, with unit tests in `tests/scoring.test.js`.

| Outcome | Points |
|---|---|
| Correct | base: easy 100, medium 200, hard 300 |
| Speed bonus (correct only) | `base × 0.5 × timeLeft / 20` |
| Wrong | `−base / 3`, so a random guess on 4 options has an expected value of 0 |
| Timeout | 0 |

- **Reading floor.** There is no speed bonus for answering faster than `max(1.5s, 0.12s × words in the question)`.
- **Leaving the tab.** If the tab loses focus or visibility at any point during a question (including the pause before it appears), that question earns no speed bonus.
- **Totals.** Lifeline costs are subtracted per question, and the run total is floored at 0.

### From score to model

The ladder is split into three bands. Within each band, the score needed for each model rises linearly between these anchors:

| Anchor | Score |
|---|---|
| Leave the bottom third | 1350 |
| Enter the top third | 2700 |
| #1 | 3600 |

Accuracy gates apply on top:

- Fewer than 5/10 correct keeps you in the bottom third, whatever your score.
- The top 3 models need ≥ 9/10 correct, including ≥ 3 hard questions.
- Claude Mythos (#1) needs 10/10 with no lifelines.

### Calibration

The anchors were tuned with `scripts/simulate.js`. It plays 10,000 runs per simulated player type through the real draw and scoring code ([full summary](scripts/simulation-summary.md)):

| Player | Median score | Median rank | In bottom third | Reaches Mythos |
|---|---|---|---|---|
| Always B, instant | 0 | 35 | 99.7% | 0% |
| Random, instant | 0 | 35 | 99.7% | 0% |
| Random, slow | 0 | 35 | 99.3% | 0% |
| Random at the reading floor + lifelines | 135 | 34 | 96.2% | 0% |
| Average (80/60/40% easy/med/hard) | 1627 | 22 | 37.2% | 0% |
| Strong (95/85/65%) | 2515 | 13 | 5.3% | 1.6% |
| Perfect, 3–6s per answer | 4023 | 1 | 0% | 100% |
| Perfect, 8–12s per answer | 3625 | 1 | 0% | 83% |

The fourth row is the hardest spam strategy to beat. Guessing just after the reading floor keeps most of the speed bonus on lucky answers, and a 6–7/10 lucky run earns real points. Tightening the bands to catch those runs would also push honest average players down, so the bands stay where they are. The test for this row requires ≥ 95%.

### Anti-cheat scope

Everything runs in the browser, so a determined user can always edit `localStorage` or the JavaScript. The goal is narrower: **playing badly fast never pays**. Spamming, random guessing and racing the timer all land in the bottom third, and the tests in `tests/antispam.test.js` check this on every run of `npm test`.

## Updating content

### Questions: `src/data/questions.json`

Each entry has this schema:

```json
{ "id": "ai-h-04", "category": "ai-ml", "difficulty": "hard", "question": "…", "options": ["…", "…", "…", "…"], "correct": "exact text of one option", "hint": "…" }
```

- `category` is one of `ai-ml`, `cs`, `coding`, `os`, `dbms`, `networking`, `general`. `difficulty` is one of `easy`, `medium`, `hard`.
- Keep about half the bank AI/ML. Keep at least 7 AI/ML and 2 of every other category in each difficulty, so adaptive draws and Swap never run out. The tests enforce both.
- Authoring rules: one clearly correct answer; plausible distractors of similar length; no "all/none of the above"; no trick wording; facts that stay true (or a date in the question); a hint that nudges without giving the answer.
- Every question has been checked by an independent reviewer. See [docs/fact-check.md](docs/fact-check.md), and add to it when you change questions.
- Run `npm test`. The data tests check the schema, counts, answer-position bias and the share of longest-option answers.

### Model roster: `src/data/models.json`

```json
{ "id": "claude-mythos-5-2", "name": "Claude Mythos 5.2", "maker": "Anthropic", "openWeights": false, "sizeClass": "frontier", "rank": 1, "tagline": "…", "asOf": "2026-12-08", "source": "…" }
```

1. Check names and order against the [Artificial Analysis](https://artificialanalysis.ai/leaderboards/models) Intelligence Index (primary) and [LMArena](https://lmarena.ai/leaderboard/text) (secondary) on the day you update. Never take names from third-party blog leaderboards.
2. Keep `rank` contiguous from 1 (best), with Claude Mythos at #1. Set `asOf` to today and `source` to what decided each model's place.
3. Run `npm test` (roster schema) and `npm run simulate`. The bands scale to any roster of 30 or more models, but check that the summary still holds.

## Project layout

| Path | What |
|---|---|
| `src/main.js` | App controller: screens, storage, sound toggle, live region |
| `src/ui/` | Screens (`landing`, `quiz`, `result`, `board`), `dom.js` (text-only element builder), icons, labels |
| `src/scoring.js` | Scoring rules and ladder placement |
| `src/draw.js` | Category plan, adaptive difficulty, swap, option shuffle |
| `src/storage.js` | Leaderboard and settings in localStorage under `wmay:v1`; validates all stored data and resets gracefully if it's corrupt |
| `src/sound.js` | Web Audio blips, muted by default |
| `src/styles/` | `tokens.css` (design tokens), `base.css`, `app.css` |
| `scripts/` | Simulation (`sim-lib.js`, `simulate.js`) and its committed summary |
| `tests/` | Vitest: scoring, draw, storage, data schema and bias, anti-spam |
| `docs/` | Fact-check report, screenshots, Lighthouse report |
| `DESIGN.md`, `PRODUCT.md` | Visual system and product truth |
| `legacy/` | The earlier prototype, kept for reference only |

## Quality

- **Lighthouse** (production build): mobile Performance 98, Accessibility 100, Best Practices 100; desktop 100 / 100 / 100. Reports are in `docs/lighthouse/`.
- **Keyboard and screen reader.** A full run works by keyboard alone. Focus moves to each new question, and a polite live region announces results and the timer at 10s and 5s.
- **Reduced motion.** `prefers-reduced-motion` turns motion into short fades. The ladder doesn't scroll and the model name doesn't scramble.
- **Responsive.** Works from 320px to desktop.
- **Timing.** The 20s limit is essential to the game (WCAG 2.2.1 essential exception). Freeze lets a player stop the clock once per run.
