# The real run (AC-5)

One tick, `claude -p` with `envelope-prompt.txt`, `--permission-mode acceptEdits`, cwd the scratch, the login probed first
(`probe.txt`). Extracted lines only.

| Case | Who | Call | Result | File |
| --- | --- | --- | --- | --- |
| 1 | the tick | `request --change obh-item --gate by-hand` | drive ended `waiting-for-owner` / `waiting-by-hand`; `request` `1-by-hand`, `delegated: false` | `tick-result.txt`, `request-call.txt`, `1-by-hand.md`, `run-file-after-tick.json` |
| 2 | the conducting session | `owner-waits --session <conducting session>` | one line: `obh-item`, `by-hand`, request `1-by-hand`, `new: true` | `owner-waits.json` |
| 3 | the conducting session | `answer --change obh-item --request 1 --by owner` | exit 0, `requests/1-by-hand.answer.md` | `answer.txt` |

The tick's first `request` exited 3 (`missing-heading`: the draft had no `# Request:` title line); it added the line and the
second call passed (`request-call.txt`). Then `roadmap stop` was recorded and no further tick was fired.
