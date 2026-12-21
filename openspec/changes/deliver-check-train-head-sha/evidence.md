<!-- devkit-stage evidence result=passed attempt=2 commit=70317af76b1f645b5dd92e2d25da1b118e8aab80 -->
Commit: 70317af76b1f645b5dd92e2d25da1b118e8aab80

# Evidence: deliver-check-train-head-sha

## Verification

How this file was made: the verifier ran no test suite and no gate, because the conducting session holds
the machine's test slot. Each gate row is read from the saved output under `proof/`; the verifier ran
only `python3 scripts/check.py` (cheap) and `grep` to see that the named tests exist. The suite runs
used `TMPDIR=/var/tmp/d`, `--concurrency=3` and the fake git. The last commit that changed a product
file is `0a9ce681`; since then only the ADR `docs/adr/0062-deliver-check-train-head-sha.md` (commits `c1bf0907`,
`1511a503`) and files under `openspec/` changed, and `70317af7` (HEAD) is the last of them. The base
`c634d7a0` is unmoved. The change adds an ADR that amends ADR 0046 decision 5, so a `train head` row is
recorded below, read from `proof/train-head.txt`.

### Gates

| Gate | Command | Result |
|---|---|---|
| 1.8 phase-1 gate, part 1 | `node scripts/test-suite.mjs --own-files --direct` | pass: `tier: direct`, 28 `selected` lines (they name `deliver-check-items`, `train-head-gate`, `guard`, `refused-commit`, `status-line` and 23 more files), `suite: 28 files, 2576 tests, 2576 pass, 0 fail, 436.1s, concurrency 3`, `# exit 0`; proof/gate-phase1.txt |
| 1.8 phase-1 gate, part 2 | `python3 scripts/check.py` | pass: `all checks passed`, exit 0, run by the verifier at HEAD `70317af7` |
| 2.9 evidence gate, part 1 | `node scripts/test-suite.mjs --own-files` | pass: 75 `selected` lines, `suite: 75 files, 5526 tests, 5526 pass, 0 fail, 1415.9s, concurrency 3`, `# exit 0`; proof/gate-evidence.txt |
| 2.9 evidence gate, part 2 | `python3 scripts/check.py` | pass: `all checks passed`, exit 0, run by the verifier at HEAD `70317af7` |
| train head | `node scripts/test-suite.mjs --own-files` | pass: proof/train-head.txt, `result: passed`, `exit: 0`, `head: 9b853b21f8f1b9bb0d35b4bfda9b02dab2c34801`, numbered `docs/adr/0062-deliver-check-train-head-sha.md` -> `docs/adr/0062-deliver-check-train-head-sha.md` (as the hand-off states; the proof file records the head line and no numbering line), its 75 `selected` lines and 75 `pass` file lines (no `FAIL`, no `LEFT`), `suite: 75 files, 5526 tests, 5526 pass, 0 fail, 1317.7s, concurrency 3` (base c634d7a01321a59a65a02b45d3c9ebacf45c6818, branch 83c400762622f837f2c3f5e7fcd19df1482c46e1) |

### Named runs (not gates)

| Run | Command (prefix `env TMPDIR=/var/tmp/d`, flag `--concurrency=3`) | Result |
|---|---|---|
| 1.3 red, phase 1 | `node scripts/test-suite.mjs --test-name-pattern="^deliver-check-train-head-sha AC-" plugins/openspec/hooks/train-head-gate.test.mjs` | pass: red on the base as the plan expects. `suite: 1 files, 8 tests, 4 pass, 4 fail`, `# exit 1`. The stale-row test (T-1), the unresolvable-sha test (T-5), the several-rows test (T-6) and the AC-4 phase-1 flow-page test (T-8) fail; T-2, T-3, T-4 and T-7 pass; proof/red-phase1.txt |
| 1.6 green, phase 1 (new tests) | same command | pass: `suite: 1 files, 8 tests, 8 pass, 0 fail, 2.3s, concurrency 3`, `# exit 0`; proof/green-phase1.txt |
| 1.6 green, phase 1 (whole files) | `node scripts/test-suite.mjs plugins/openspec/hooks/train-head-gate.test.mjs plugins/openspec/hooks/deliver-check-items.test.mjs` | pass: `suite: 2 files, 293 tests, 293 pass, 0 fail, 15.2s, concurrency 3`, `# exit 0`; proof/green-phase1.txt |
| 2.2 red, phase 2 | `node scripts/test-suite.mjs --test-name-pattern="^deliver-check-train-head-sha AC-" plugins/openspec/hooks/deliver-check-archive-summary.test.mjs plugins/openspec/hooks/delivery-train-archives.test.mjs plugins/openspec/hooks/train-head-gate.test.mjs` | pass: red on the base as the plan expects (the phase-1 code). `suite: 3 files, 13 tests, 10 pass, 3 fail`, `# exit 1`. T-9 (`archiveIdOfHead`), T-10 (`state.archive.branch` is `chore/archive-gamma`, expected `archive-gamma`) and T-13 (flow page, either archive head) fail; T-11, T-12 and T-1 to T-8 pass; proof/red-phase2.txt |
| 2.5 green, phase 2 (new tests) | the command of 2.2 (the proof file records `suite: 3 files`) | pass: `suite: 3 files, 13 tests, 13 pass, 0 fail, 4.9s, concurrency 3`, `# exit 0`; proof/green-phase2.txt |
| 2.5 green, phase 2 (whole files) | `node scripts/test-suite.mjs plugins/openspec/hooks/deliver-check-archive-summary.test.mjs plugins/openspec/hooks/delivery-train-archives.test.mjs plugins/openspec/hooks/delivery-train-depart.test.mjs` and one more file, as proof/green-phase2.txt lists | pass: `suite: 4 files, 236 tests, 236 pass, 0 fail, 63.5s, concurrency 3`, `# exit 0`; proof/green-phase2.txt |

### Greps and scope

| Check | Command | Result |
|---|---|---|
| 1.7 (a) | `git grep -lE "trainHeadRow\|judgedTrainHead\|setAside\|trainHead\b" -- '*.test.mjs' '*-fixtures.mjs'` | pass: names `deliver-check-items`, `delivery-train-after-citations` and `train-head-gate` tests; proof/greps-phase1.txt |
| 1.7 (b) | `git grep -n "no passing simulated train head row" -- '*.test.mjs' '*.md' ':!openspec/changes'` | pass: only `train-head-gate.test.mjs` (the `NO_ROW` constant); proof/greps-phase1.txt |
| 2.6 (a) | `git grep -nE "an archive when its head is\|but this is not .chore/archive-<id>." -- '*.test.mjs' '*.py'` | pass: only `train-head-gate.test.mjs` line 662 (T-13); proof/greps-phase2.txt |
| 2.6 (b) | `git grep -nE "archive-\(\.\+\)" -- plugins/openspec/hooks/train-loop.mjs plugins/openspec/hooks/deliver-check.mjs` | pass: one regex, in `archiveIdOfHead` (`deliver-check.mjs` line 1082); proof/greps-phase2.txt |
| 2.6 (c) | `git grep -lE "archiveHeads\|isArchiveHead\|foreignArchiveHead\|archiveIdOfHead\|boardedSet" -- '*.test.mjs' '*-fixtures.mjs'` | pass: lists the six readers' tests; each ran in the 75-file evidence gate; proof/greps-phase2.txt |
| 2.7 scope | `git diff --name-only origin/main`, `git status --short` | pass: outside the change folder exactly eight files: the ADR `docs/adr/0062-deliver-check-train-head-sha.md`, `docs/openspec-flow.md`, `deliver-check.mjs`, `train-loop.mjs`, `delivery-train-fixtures.mjs`, `train-head-gate.test.mjs`, `deliver-check-archive-summary.test.mjs`, `delivery-train-archives.test.mjs`; inside the folder `decisions.md` is listed beside the other plan files; `scripts/test-map.json` not edited; proof/scope.txt (remade after the decision record, taken before its own commit) |

### Acceptance criteria

| AC | Criterion | Proof | Result |
|---|---|---|---|
| AC-1 | With the train head needed, a `pass` row whose recorded branch sha is older than the last commit that changed a file outside `openspec/` makes item 1 open and `next` hands `verify` | Tests in `plugins/openspec/hooks/train-head-gate.test.mjs`: `deliver-check-train-head-sha AC-1 a passing row recorded before a later product commit counts as missing, item 1 names why, and next hands verify carrying the step` (T-1, line 565); `AC-1 AC-2 of several passing rows one current or one without commits meets item 1, all stale gives the last reason, and a failing row beside them is not read` (T-6, line 627); `AC-1 nextStep hands verify carrying the step for a row set aside as stale, in a change, a boarding and a draft state` (T-7, line 644; a change, a boarding and a draft state each tested). T-1 and T-6 fail on the base (proof/red-phase1.txt) and pass after phase 1 (proof/green-phase1.txt); T-7 passes on both. Both gates ran the file green (proof/gate-phase1.txt, proof/gate-evidence.txt, `train-head-gate.test.mjs` selected). The rule amends ADR 0046 decision 5 through the ADR `docs/adr/0062-deliver-check-train-head-sha.md` (`Status: accepted`, accepted by the owner on 2026-12-21 in their own words `aceito o ADR`, line 4 of the ADR; recorded in decisions.md; plan approval in approval.md). The simulated train head ran the 75-file selection green on head `9b853b21` (proof/train-head.txt) | pass |
| AC-2 | A `pass` row whose recorded branch sha holds the last such commit, or a branch that changed only under `openspec/` since it, stays met; a `pass` row with no recorded shas stays met; an unresolvable sha is refused | Variants, each a test in `train-head-gate.test.mjs`: (1) sha holds the last product commit, and a later commit under `openspec/` only: `AC-2 a passing row recorded on the head that holds the last product commit stays met, and so it stays after commits under openspec/ only` (T-2, line 583); (2) a merge of the base that leaves the change's own lines: `AC-2 a merge of the base that leaves the change's own lines keeps the passing row` (T-3, line 593); (3) no recorded shas: `AC-2 a passing row with no recorded commits stays met after a product commit` (T-4, line 601); (4) unresolvable sha or not an ancestor: `AC-2 a passing row whose recorded branch sha does not resolve, or is not an ancestor of the head, counts as missing` (T-5, line 611); and T-6 for several rows. T-5 and T-6 fail on the base and pass after phase 1 (proof/red-phase1.txt, proof/green-phase1.txt); T-2, T-3 and T-4 pass on both, as the plan says, because they pin rules kept as before. Gates: proof/gate-phase1.txt, proof/gate-evidence.txt | pass |
| AC-3 | `boardedSet` boards an archive PR from `archive-<id>` as it does one from `chore/archive-<id>`, through one shared helper; `chore/archive-<id>` still works | Variants: (1) the helper: `deliver-check-train-head-sha AC-3 archiveIdOfHead reads the id of both archive heads and nothing else, and agrees with isArchiveHead and archiveHeads` (T-9, `deliver-check-archive-summary.test.mjs` line 613); (2) `archive-<id>` boarded and `chore/archive-<id>` still boarded: `AC-3 an archive pull request from archive-<id> is read by its own head and boarded, as one from chore/archive-<id> is` (T-10, `delivery-train-archives.test.mjs` line 507); (3) a change whose id starts with `archive-`: `AC-3 a change whose id starts with archive- boards from its own branch as a change, never as an archive` (T-11, line 523); (4) another branch: `AC-3 an archive checked from any other branch is read on chore/archive-<id> and stops as before` (T-12, line 534). T-9 and T-10 fail on the phase-1 code (proof/red-phase2.txt: `state.archive.branch` was `chore/archive-gamma`, expected `archive-gamma`) and pass after phase 2 (proof/green-phase2.txt, 13 of 13); T-11 and T-12 pass on both. One helper: `git grep -nE "archive-\(\.\+\)"` finds the single regex in `archiveIdOfHead` (proof/greps-phase2.txt). Gate: proof/gate-evidence.txt | pass |
| AC-4 | `docs/openspec-flow.md` states both rules | Two tests read the page: `AC-4 the flow page states that a stale passing row is set aside and that a row with no commits is read as before` (T-8, `train-head-gate.test.mjs` line 652; fails on the base, passes after phase 1) and `AC-4 the flow page states that the train boards an archive from either archive head` (T-13, line 660; fails on the phase-1 code, passes after phase 2; proof/red-phase1.txt, proof/red-phase2.txt, proof/green-phase2.txt). `python3 scripts/check.py` prints `all checks passed`, exit 0, at HEAD `70317af7`; | pass |

### Observations for the human

- The plan names T-1 to T-13; the test file titles carry the `deliver-check-train-head-sha AC-` prefix and no T number. The mapping above is by file order and by the red/green sets the tasks predict (T-1, T-5, T-6, T-8 red in phase 1; T-9, T-10, T-13 red in phase 2). Nine tests are in `train-head-gate.test.mjs`, one in `deliver-check-archive-summary.test.mjs` and three in `delivery-train-archives.test.mjs`.
- proof/gate-phase1.txt and proof/gate-evidence.txt carry no `head:` line; the evidence gate ran after phase 2 with the base unmoved, as the conducting session states, and only `openspec/` files changed after the last product commit `0a9ce681`.
- proof/scope.txt was taken before the commit, so its `git status --short` shows files modified then.
- proof/gate-evidence.txt ran before the ADR commits (`c1bf0907`, `1511a503`), which added only the ADR file under `docs/`; the train head run (proof/train-head.txt) covers the same 75 selected files after them.
- The numbering `0062` is stated by the hand-off; `proof/train-head.txt` has no line that names it, and `docs/adr/` on this branch still holds the unnumbered file.
- No defect found.
