# DESIGN.md — Which Model Are You?

## 1. Direction: "Eval lab"

**Purpose.** A 10-question timed skill test that ranks the player against real AI models.
**Audience.** Developers and tech-curious people. They play once or twice, compare scores with friends, and come back to beat their own run.
**Tone.** Technical, dry, a bit smug. It should feel like you are *the model under evaluation*: the site is the benchmark harness and you are the run.
**One memorable detail.** **The run log + model ladder.** Every answer adds one line to a live, test-runner style log (`Q04  PASS  hard  3.2s  +412`). On the result screen the log stays as the record, and next to it the **model ladder** (all 30+ models, one row each) scrolls and locks onto your row. You don't get a badge. You get *placed* on a ranked list of real models.

What it is not: no gradient hero, no glass, no glow, no mascot, no confetti, no centred card on a blurred background, no emoji. Corners are sharp (0–2px). Structure comes from 1px rules, grids and monospace alignment, not from boxes with shadows.

**Reference observations**
| Reference | What we take |
|---|---|
| Test runners (Vitest/pytest output), `htop` | Aligned columns, status words (`PASS`/`FAIL`/`TIMEOUT`), dense but calm |
| Hugging Face model cards, datasheets | Key-value spec table, small uppercase labels, one big identifier |
| LMArena / Artificial Analysis tables | A ranked list with a rank column is the "result", not a trophy |
| Awwwards interactive quizzes | Large question type, fast staggered option entry, strong answer feedback |
| Mobbin web quiz screens | Options as full-width rows with a letter key, lifelines in a fixed bar |

## 2. Tokens

All tokens live in `src/styles/tokens.css`. No component uses a raw hex value.

### Colour
| Token | Value | Use | Contrast on `--bg` |
|---|---|---|---|
| `--bg` | `#0B0B0C` | page | — |
| `--bg-raised` | `#141415` | option rows, inputs, spec card | — |
| `--bg-hover` | `#1C1C1E` | row hover | — |
| `--line` | `#2A2A2C` | 1px rules | decorative |
| `--line-strong` | `#707075` | input borders, key boxes, ring track | ~4:1 (UI ≥ 3:1) |
| `--fg` | `#EDEDE6` | body, headings | ~17:1 |
| `--fg-muted` | `#9A9A92` | labels, meta | ~7:1 |
| `--fg-faint` | `#8A8A84` | disabled, removed options, separators | ~5.7:1 |
| `--accent` | `#C6FF3D` | the one accent: primary button, timer, "you" row, focus | ~17:1 |
| `--on-accent` | `#0B0B0C` | text on accent fill | ~17:1 |
| `--pass` | `#3EE08F` | correct state only (✓ icon + "PASS") | ~11:1 |
| `--fail` | `#FF5C4D` | wrong / timeout only (✕ icon + "FAIL"/"TIMEOUT") | ~6:1 |
| `--warn` | `#FFB547` | timer in the last 5s (the number also changes weight) | ~10:1 |

Rule: **one accent per region.** Acid green means "you / now / act". `--pass` is a cooler, bluer green so it never reads as the accent. State is never colour alone: always an icon plus a word.

### Type
- **Mono (HUD, labels, log, buttons, data):** JetBrains Mono Variable, self-hosted via `@fontsource-variable`, `font-display: swap`, tabular numbers.
- **Display (questions, headline, model name):** Bricolage Grotesque Variable, self-hosted. It has `wdth` (75–100) and `opsz` axes. Questions use normal width. The model name on the spec card is **condensed (wdth 75), weight 800, huge**: the single typographic moment of the site.

| Token | Size | Font | Use |
|---|---|---|---|
| `--fs-xs` | 0.75rem | mono | tags, table meta |
| `--fs-sm` | 0.875rem | mono | HUD, labels, log, buttons |
| `--fs-md` | 1rem | mono / display | option text, body |
| `--fs-lg` | clamp(1.25rem, 1rem + 1.2vw, 1.625rem) | display | sub-headings |
| `--fs-q` | clamp(1.5rem, 1.1rem + 2vw, 2.5rem) | display 600 | the question |
| `--fs-xl` | clamp(2.75rem, 1.5rem + 5.5vw, 5.5rem) | display 800 | landing title |
| `--fs-hero` | clamp(3rem, 1rem + 9vw, 8.5rem) | display 800, wdth 75 | model name |

Line height 1.05 for display, 1.5 for body and mono. Mono labels: uppercase, `0.08em` tracking. Display: `-0.02em`; condensed display (title 85%, model name 75%) uses `-0.015em` so glyphs never touch.
Mono is for data only (HUD, log, tables, labels, keys). Prose, such as the landing lede, the hint and options, is set in the display face. Inline `` `code` `` in questions renders as mono `<code>`.

### Space, size, shape
- Spacing (4px base): `--s-1` 4 · `--s-2` 8 · `--s-3` 12 · `--s-4` 16 · `--s-5` 24 · `--s-6` 32 · `--s-7` 48 · `--s-8` 64 · `--s-9` 96.
- Widths: `--w-quiz` 46rem, `--w-wide` 76rem. Gutter `clamp(16px, 4vw, 48px)`.
- Radius: `--r-0` 0 (default), `--r-1` 2px (buttons, inputs). Nothing pill-shaped.
- Touch targets ≥ 44px; option rows ≥ 56px.
- Focus: `2px solid var(--accent)`, offset 3px, via `:focus-visible`, on everything interactive.
- No shadows. Depth = `--bg-raised` + `--line`.

### Motion
| Token | Value | Use |
|---|---|---|
| `--dur-1` | 120ms | hover, press |
| `--dur-2` | 180ms | option enter, state flash |
| `--dur-3` | 240ms | screen swap, card sections |
| `--ease-out` | cubic-bezier(.2,.8,.2,1) | entries |
| `--ease-in-out` | cubic-bezier(.6,0,.2,1) | screen swaps |
| `--stagger` | 40ms | per option / log line |

- **Option entry:** translateY(6px) + fade, staggered A→D 40ms apart, done ≤ 300ms, inside the 400ms input lock.
- **Answer:** the chosen row's left bar sweeps full width in `--pass`/`--fail` (180ms); the correct row is always revealed; 900ms hold, then next question.
- **Timer:** SVG ring via `stroke-dashoffset`, driven by real elapsed time in rAF (not a CSS duration), so Freeze stops it exactly.
- **Reveal (~1.6s, skippable by any key/click):** the ladder scrolls from the bottom model, decelerates onto your row → row locks with an accent flash → model name decodes (character scramble, 400ms) → spec rows stagger in.
- **Reduced motion:** no translate, scramble or ladder scroll; everything becomes a ≤120ms fade. The timer ring still updates (it is information), without easing.

## 3. Screens

### 3.1 Landing
```
360px                          1440px
┌──────────────────────┐  ┌─────────────────────────────────────────────────────────┐
│ WMAY/v1      [♪ OFF] │  │ WMAY/v1 · eval harness                          [♪ OFF] │
│──────────────────────│  │─────────────────────────────────────────────────────────│
│ Which model          │  │ Which model                   │ LEADERBOARD · TOP 5     │
│ are you?             │  │ are you?                      │ #  NAME     SCORE MODEL │
│                      │  │                               │ 01 ada      3912  Opus  │
│ 10 questions. 20s    │  │ 10 questions · 20s each ·     │ 02 linus    3410  GPT-… │
│ each. Speed counts.  │  │ 4 lifelines. Speed counts.    │ …                       │
│ Guessing doesn't.    │  │ Guessing doesn't.             │ [ FULL LEADERBOARD → ]  │
│                      │  │                               │                         │
│ RUN NAME      07/20  │  │ RUN NAME              07/20   │                         │
│ [ ada_____________ ] │  │ [ ada______________ ][ RUN ▸ ]│                         │
│ [ START EVAL RUN ▸ ] │  │                               │                         │
│──────────────────────│  │ 32 models · ranked as of …    │                         │
│ LEADERBOARD · TOP 5  │  └─────────────────────────────────────────────────────────┘
└──────────────────────┘
```
States: empty leaderboard → "No runs yet. Be run #0001." Blank name → inline error linked by `aria-describedby`, focus returns to the input.

### 3.2 Quiz
```
┌────────────────────────────────────────────┐
│ EVAL RUN #0042 · Q 04/10        (◔ 00:14) │  HUD (mono) + timer ring
│ ■■■□□□□□□□  progress pips (pass/fail/now)  │
│────────────────────────────────────────────│
│ [AI/ML · HARD ×3]                          │
│ Which component lets a transformer weigh   │  display, --fs-q
│ every token against every other token?     │
│                                            │
│ ┃A  Self-attention                         │  full-width rows, letter key
│ ┃B  Layer normalisation                    │
│ ┃C  Positional encoding                    │
│ ┃D  Residual connection                    │
│                                            │
│ ASK THE AI › hint text (if used)           │
│────────────────────────────────────────────│
│ [50:50 −30%] [ASK −20%] [SWAP −10%] [FREEZE]│  lifeline bar (sticky bottom on mobile)
└────────────────────────────────────────────┘
desktop ≥ 1024px: the RUN LOG is a right rail
   Q01  PASS  easy  2.1s  +187
   Q02  FAIL  med   6.0s   −67
   Q03  PASS  med   4.4s  +356
```
Option rows have a boxed letter key, not a coloured side bar (a craft-floor ban). State changes the key fill, the full border and a full-row tint.
Option states: idle · hover (`--bg-hover`, key turns accent) · focus-visible · locked (first 400ms, `aria-disabled`) · eliminated by 50:50 (struck, faint, disabled) · chosen-correct (✓ PASS) · chosen-wrong (✕ FAIL, and the correct row is revealed with ✓) · timeout (HUD shows TIMEOUT, correct row revealed).
Lifeline: label + cost → after use `USED`, disabled, struck. Freeze active: ring turns `--fg-muted` with `FROZEN`.

### 3.3 Result: spec card + ladder
```
┌──────────────────────────────────────────────────────────────────────┐
│ EVAL RUN #0042 · COMPLETE                                             │
│──────────────────────────────────────────────────────────────────────│
│ YOU ARE                              │ MODEL LADDER · as of 2026-12-08│
│ CLAUDE                               │ 32 Claude Mythos               │
│ SONNET 4.5                           │ …                              │
│ ──────────────────────────────────── │▶07 Claude Sonnet …     ◀ YOU  │
│ maker        Anthropic               │ …                              │
│ weights      closed                  │ 01 TinyLlama 1.1B              │
│ size class   frontier                │                                │
│ rank         #7 of 32                │                                │
│ ──────────────────────────────────── │                                │
│ "tagline"                            │                                │
│ score 3412 · accuracy 8/10 (2 hard)  │                                │
│ [ RUN AGAIN ]  [ LEADERBOARD → ]     │                                │
└──────────────────────────────────────────────────────────────────────┘
```
Mobile: heading, then the ladder (a 15rem scroll box centred on your row, so the reveal happens on screen), then the spec card and the run log. "You are" is part of the h1, not a kicker.
(Model names above are placeholders; the real roster comes from `models.json`.)

### 3.4 Leaderboard
Mono table: `# · NAME · SCORE · CORRECT · MODEL · DATE`, top 20. The current player's latest run has an accent left bar and a `YOU` tag. If it is outside the top 20: a `⋯` separator row, then their row with its real rank. On mobile, DATE and CORRECT hide; no sideways scroll.

## 4. Content states
| State | Applies to | Behaviour |
|---|---|---|
| Loading | Fonts only (data is bundled) | Fallback mono/sans with `font-display: swap`; no spinner |
| Empty | Leaderboard | "No runs yet. Be run #0001." + start |
| Error | Corrupt localStorage | Reset to empty, one-line notice "Saved runs were unreadable and were reset." |
| Partial | Reload mid-quiz | Run discarded, not saved; landing shows normally |
| Success | Result | Spec card + "Saved to leaderboard as #n" |
| Permission | localStorage blocked | Game still plays; notice "Leaderboard can't be saved in this browser." |

### 3.5 Built additions
- The landing's right column shows the top-5 table and a muted, scrollable preview of the full ladder under it.
- The run log keeps a dashed "pending" line for the current question (`Q04 RUN hard ···`).
- On desktop the quiz column fills the space next to the 19rem log rail.

## 5. Accessibility
- WCAG 2.2 AA: all text pairs ≥ 4.5:1; `--fg-faint` never carries required info.
- Real `<button>`s for options, lifelines and toggles. Options sit in `role="group"` labelled by the question.
- One `aria-live="polite"` region: "Question 4 of 10, AI/ML, hard." The timer is announced only at 10s, 5s and timeout. Results: "Pass." / "Fail. Correct answer: …".
- On each new question, focus moves to the question heading (`tabindex="-1"`).
- Sound toggle uses `aria-pressed`. Lifeline buttons are named by their visible text; the explanation is in `aria-describedby`.
- Used lifelines are `aria-disabled` (still focusable) so focus never drops to the body.
- After a miss, the answer state is held 2.6s (0.95s after a pass) so the correct answer can be read and announced.
- Leaving mid-run asks for confirmation; the run is discarded.
- Timing: the 20s per-question limit is essential to the game (WCAG 2.2.1 essential exception). Freeze stops the clock once per run.

## 6. Sound
Web Audio, generated in code, **muted by default**: select (short sine ~660Hz), pass (two notes up), fail (low square, short), tick (last 5s, 30ms click). The toggle is saved in localStorage under the app key.
