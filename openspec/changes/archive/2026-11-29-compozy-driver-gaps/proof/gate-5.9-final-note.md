# Gate after the second merge of main (3b4e19dd)

`gate-5.9-final.txt`: `suite: 67 files, 4369 tests, 4364 pass, 1 fail, 2579.0s, concurrency 2`
(`node scripts/test-suite.mjs --own-files --concurrency=2`, fnm openspec first on PATH, load 5.7 to 8.2
from other sessions).

The one failure was `guard.test.mjs`, "multi-roadmaps D-14 config: the ADRs line ends with the
multi-roadmaps entry": the merge left this change's `ADRs:` entry after main's last one. The same commit
moves this change's entry before the multi-roadmaps entry in `openspec/config.yaml` and adds a test in
`compozy-driver.test.mjs` for this side of the joined condition (the entry exists, amends 0023 and 0024,
and is not the last one). Rerun of the two files: `suite: 2 files, 212 tests, 212 pass, 0 fail`.
`python3 scripts/check.py`: all checks passed.
