# Simulation summary

10000 runs per player type, seed 42, 105 questions, 35 models.
Ladder anchors: EXIT_BOTTOM=1350, ENTER_TOP=2700, TOP=3600. Rank 1 = best. Bottom third = rank > 24.

| type | meanScore | p10 | p50 | p90 | medianRank | bestRankP90 | bottomThirdPct | top3Pct | mythosPct |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| spam-B-instant | 110 | 0 | 0 | 400 | 35 | 32 | 99.7 | 0 | 0 |
| random-instant | 108 | 0 | 0 | 400 | 35 | 32 | 99.7 | 0 | 0 |
| random-slow | 161 | 0 | 0 | 546 | 35 | 31 | 99.3 | 0 | 0 |
| random-floor | 333 | 0 | 135 | 962 | 34 | 28 | 96.2 | 0 | 0 |
| average | 1615 | 710 | 1627 | 2413 | 22 | 14 | 37.2 | 0.7 | 0 |
| strong | 2569 | 1765 | 2515 | 3301 | 13 | 5 | 5.3 | 9.6 | 1.6 |
| perfect | 4024 | 3998 | 4023 | 4049 | 1 | 1 | 0 | 100 | 100 |
| perfect-careful | 3625 | 3591 | 3625 | 3659 | 1 | 1 | 0 | 100 | 83 |

medianRank / bestRankP90: the median rank, and the rank the best 10% of runs reach or beat.
