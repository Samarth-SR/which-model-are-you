# Question bank fact-check

All 105 questions checked. Code snippets run (node/python): `typeof null` = "object", `"5"+3` = "53", `0.1+0.2===0.3` = false, `3//2` = 1, `f(1); f(2)` = [1, 2], `[1,2,3].map(parseInt)` = [1, NaN, NaN], `[[0]*2]*2` aliasing = [[1, 0], [1, 0]]. No marked-correct answer was wrong. Correct-option positions unchanged.

"LT" = length tell fix: the correct option was never the strictly longest; wording adjusted so it is (28 of 105 = 26.7%).

| id | problem found | fix |
|---|---|---|
| ai-e-07 | LT | correct reworded ("more random and more varied") |
| ai-e-10 | LT | correct reworded ("maximum number of tokens") |
| ai-e-11 | LT | correct reworded ("Fluent, confident output...") |
| ai-e-13 | hint named "rectifier" (gives away ReLU) | hint rewritten |
| ai-m-02 | hint stated "squares" | hint rewritten; LT |
| ai-m-06 | hint echoed "low-rank adaptation" | hint rewritten |
| ai-m-07 | hint restated the answer | hint rewritten |
| ai-m-08 | weak hint | hint rewritten; LT |
| ai-m-09 | "different from SGD" arguable (momentum SGD tracks moments); hint gave answer | question and correct narrowed to per-weight adaptive step sizes; hint rewritten |
| ai-m-12 | wording loose; LT | "ranked above"; distractor shortened |
| ai-m-15 | hint gave answer; LT | hint rewritten; distractor shortened |
| ai-m-17 | hint gave answer; LT | hint rewritten; distractor shortened |
| ai-h-02 | LT | distractor shortened (DPO wording itself is correct) |
| ai-h-03 | LT | distractor shortened |
| ai-h-04 | question did not say compute is fixed (ambiguous) | question now states fixed compute budget |
| ai-h-05 | LT | distractor shortened |
| ai-h-07 | hint gave formula | hint rewritten |
| ai-h-09 | weak hint | hint now compares slopes of \|w\| and w^2 near 0 |
| ai-h-11 | hint restated answer; LT | hint rewritten; distractor shortened |
| ai-h-12 | distractor "Rank the true class first" is accuracy-like, off-topic; hint restated answer | replaced distractor; hint rewritten; LT |
| ai-h-13 | hint gave answer | hint rewritten |
| ai-h-15 | hint said "graph" | hint rewritten |
| ai-h-17 | LT | distractor shortened |
| cs-e-03 | hint gave the sum | hint rewritten |
| cs-m-01 | LT | correct reworded ("constant-time random access") |
| cs-m-02 | LT | correct reworded |
| cs-h-02 | hint named merge sort (gave answer) | hint rewritten |
| code-e-02 | hint stated "floors" | hint rewritten |
| code-e-03 | hint stated "concatenate" | hint rewritten |
| os-e-01 | LT; distractor "home folder path" overlapped correct's wording | correct and distractor reworded |
| os-e-02 | LT | distractor shortened |
| os-m-02 | hint restated answer; LT | hint rewritten; distractor shortened |
| os-m-03 | hint restated answer | hint rewritten |
| os-h-01 | "Second-chance with no reference bits" degenerates to FIFO, arguably also correct | replaced with "Most-recently-used page replacement" (a stack algorithm, no anomaly) |
| db-e-03 | LT | distractor shortened |
| db-m-02 | LT | distractor shortened |
| db-h-02 | LT | distractor shortened |
| net-e-03 | LT | distractor shortened |
| net-m-03 | LT | correct "IPv4 addresses to MAC addresses"; distractor shortened |
| net-h-01 | LT | distractor shortened |
| gen-e-01 | hint restated answer | hint rewritten |
| gen-e-02 | hint restated answer | hint rewritten |
| gen-m-02 | LT | distractor shortened |
| gen-m-03 | LT | distractor shortened |
| gen-h-03 | unverifiable placemat anecdote in hint | hint now "Two Plan 9 colleagues designed it in 1992" |

Verified unchanged: 60 questions (45 changed of 105)

Open issues: 0
