# The second real run (AC-5)

2026-12-13, avel, the same scratch, packs and envelope as `setup.md` and `run.md`, with the same two deviations. The first
run's file was moved aside, a second item `obh-item2` was seeded on its own branch, and `roadmap-loop.mjs run` plus the same
hand edit of `task` and `items` started a fresh run. One tick.

| Case | Call | Result | File |
| --- | --- | --- | --- |
| 1, first call | `request --change obh-item2 --gate by-hand` | exit 3, `missing-heading` (no `# Request:` title line) | `tick-2-request-call.txt` |
| 1, second call | the same, with the title line | exit 0, `1-by-hand`, `delegated: false` | `tick-2-request-call.txt`, `tick-2-1-by-hand.md`, `tick-2-run-file.json` |
| 2 | `owner-waits --session <conducting session>` | one line: `obh-item2`, `by-hand`, `1-by-hand`, `new: true` | `tick-2-owner-waits.json` |
| 3 | `answer --change obh-item2 --request 1 --by owner` | exit 0, the answer file | `tick-2-answer.txt` |

Then `roadmap stop` printed `"why": "stopped"` and no further tick was fired.
