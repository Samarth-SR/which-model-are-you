# PRODUCT.md

## What it is
"Which Model Are You?": a free, static, single-player web quiz. A player enters a name and takes a 10-question timed skill test on AI/ML, CS, coding, OS, databases, networking and general tech. Their score places them on a ladder of 30+ real AI models, ordered by real capability (sourced from Artificial Analysis and LMArena, with an as-of date), from tiny local models up to Claude Mythos.

## Who it's for
Developers, students and tech-curious people, mostly on laptops and phones, often sharing the result verbally or by screenshot with friends and coworkers. They play in short sessions and replay to beat their score.

## What makes it different
It's a real skill test, not a personality quiz. There are right answers, adaptive difficulty, speed and difficulty weighting, four lifelines with costs, and scoring that can't be gamed by spamming answers. Results go on a local leaderboard.

## Product truths (never invent around these)
- 10 questions, 20s each, 4 lifelines (50:50, Ask the AI, Swap, Freeze), each usable once per run.
- Model names and order come only from `src/data/models.json` (sourced, dated).
- Local only: no accounts, backend or analytics. The leaderboard lives in this browser.

## Tone
Dry, technical, a little smug: the site is a benchmark harness and the player is the model under evaluation.

## Out of scope
Online leaderboard, accounts, share images, answer review, light theme, i18n, mascot.
