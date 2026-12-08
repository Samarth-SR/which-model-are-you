---
version: 1
slug: "index-html"
primary_target: "index.html"
related_targets: []
---

Scope: the whole app (landing, quiz, result, leaderboard), one page. Mode: Experience during the quiz (the player is inside the eval), Operate on landing/leaderboard.
Audience/job: developers and tech-curious players; enter a name, take the run, see where they land, compare.
Constraints: Vite vanilla JS, no runtime deps, WCAG 2.2 AA, Lighthouse a11y >= 95 / perf >= 90, 360px up, reduced motion.

## Direction contract
THESIS: You are the model under evaluation. The site is a benchmark harness, not a quiz app: results are a placement on a ranked list of real models, never a badge. Refuses the centred quiz card, trophy screen and personality-result template.
OWN-WORLD: Near-black #0B0B0C ground, warm off-white text, one acid #C6FF3D for you/now/act. 1px graphite rules, square corners, no shadows. JetBrains Mono for HUD, log and tables; Bricolage Grotesque for questions and a giant condensed model name. Pass/fail always icon + word.
STORY: The player understands it measures skill and speed, believes guessing won't pay, enters a name, runs 10 questions, sees their row lock onto the model ladder, then checks the leaderboard and runs again.
FIRST VIEWPORT: Landing: left, huge two-line display title, one sentence of rules, name field and START EVAL RUN as the primary action, visible without scrolling at 360px; right (desktop) or below (mobile), the top-5 leaderboard table. A thin HUD bar on top with the app id and sound toggle.
FORM: Eval-runner terminal with a ranked ladder; position 1 of 1 on the list; seed: none (pinned) "Eval lab / terminal: taking the quiz should feel like running a model benchmark."
Signature interaction: the run log adds a line per answer; on the result the ladder scrolls from the bottom and decelerates onto the player's row.
FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
