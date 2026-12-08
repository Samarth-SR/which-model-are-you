# Which Model Are You?

A 10-question timed eval on AI/ML, CS, code, OS, databases and networking. Your speed, accuracy and question difficulty place you on a ladder of 30+ real AI models, from a tiny local model up to Claude Mythos. Static site, no backend.

## Run

```bash
npm install
npm run dev       # local dev server
npm test          # unit tests (Vitest)
npm run build     # static site in dist/
npm run preview   # serve dist/
```

## Docs

- [DESIGN.md](DESIGN.md): visual direction, tokens, motion and screen specs.
- `legacy/`: the earlier prototype, kept for reference only.

## Project layout

| Path | What |
|---|---|
| `src/scoring.js` | Pure scoring rules and ladder placement |
| `src/draw.js` | Category plan, adaptive difficulty, swap, option shuffle |
| `src/storage.js` | Leaderboard and settings in localStorage (`wmay:v1`) |
| `src/data/questions.json` | 105 questions (fact-checked: [docs/fact-check.md](docs/fact-check.md)) |
| `src/data/models.json` | 35 real models, ranked, with `asOf` and `source` |
| `scripts/simulate.js` | Simulates 10,000 runs per player type; writes `scripts/simulation-summary.md` |
| `tests/` | Vitest: scoring, draw, storage, data schema + bias, anti-spam |
