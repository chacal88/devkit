<!-- devkit-stage evidence result=passed attempt=1 commit=cff7ba93c453fd98cd0d54c3cd495f469e1c82b3 -->
Commit: cff7ba93c453fd98cd0d54c3cd495f469e1c82b3

# Evidence

Change: `test-map-adr-amendments`. Script `devkit-lite`. The gate ran after the merge of `origin/main` into the branch. No whole-suite run was made.

### Gates

| Gate | Command | Result |
|---|---|---|
| 1.9 | `node scripts/test-suite.mjs --own-files` | pass: 6 selected files, `suite: 6 files, 459 tests, 459 pass, 0 fail, 57.2s, concurrency 10`; the `selected` lines and the `suite:` line are in `proof/gate-own-files.txt`: `selected plugins/openspec/hooks/git-seam.test.mjs by plugins/openspec/hooks/test-suite.test.mjs`; `selected plugins/openspec/hooks/guard.test.mjs by plugins/openspec/hooks/test-suite.test.mjs`; `selected plugins/openspec/hooks/test-map-skills.test.mjs by scripts/test-map.json`; `selected plugins/openspec/hooks/test-suite.test.mjs by plugins/openspec/hooks/test-suite.test.mjs, scripts/test-map.json`; `selected plugins/openspec/hooks/test-tmp.test.mjs by plugins/openspec/hooks/test-suite.test.mjs`; `selected plugins/openspec/hooks/unnumbered-adr-citations.test.mjs by plugins/openspec/hooks/test-suite.test.mjs` |
| 1.9 | `python3 scripts/check.py` | pass: `all checks passed` (run again by the verifier at this commit, and in `proof/gate-own-files.txt`) |

### Acceptance criteria

| Id | Criterion | What was observed | Result |
|---|---|---|---|
| AC-1 | `scripts/test-map.json` lists `roadmap-board.test.mjs`, and no slow test, under the ADR 0017 key | `grep` of `scripts/test-map.json` shows `files["docs/adr/0017-a-change-state-is-derived-in-one-place.md"]` with the one item `plugins/openspec/hooks/roadmap-board.test.mjs` (3 added lines, 0 deleted, in `proof/diff-check.txt`); the existing `test-map-hub-links AC-1 AC-2 AC-3 AC-4` case (slow tests under a document key) passed in the gate's `test-suite.test.mjs` run | pass |
| AC-2 | a case selects that test for the own path in the full and the `direct` tier | case `test-map-adr-amendments AC-1 AC-2 AC-3 ...` of `test-suite.test.mjs` asserts both tiers; `proof/red.txt`: fails before the key (tests 153, pass 152, fail 1); `proof/green.txt`: the whole file passes after it (tests 153, pass 153, fail 0) | pass |
| AC-3 | the same case fails on the map without the key | `proof/red.txt` shows the case `not ok` on the map without the key; the same case asserts `none` for each tier without the key | pass |
| AC-4 | no behaviour of `scripts/test-suite.mjs` changes; existing cases pass unedited | `git diff origin/main -- scripts/test-suite.mjs` printed nothing; `git diff origin/main --numstat` on `plugins/openspec/hooks/test-suite.test.mjs` and `scripts/test-map.json` shows `24 0` and `3 0` (lines added only, none deleted); the gate's 459 tests pass | pass |
