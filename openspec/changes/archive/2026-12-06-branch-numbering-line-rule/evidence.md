<!-- devkit-stage evidence result=passed attempt=1 commit=9ba636c700de80a58abd5dce0d7751604fd55ebe -->
Commit: 9ba636c700de80a58abd5dce0d7751604fd55ebe

# Evidence: branch-numbering-line-rule

Base: the branch merged `origin/main` at train 66 (`b677d6f2` is the merge). Phase 1 ran on the tree before that merge; the merge brought only `docs/openspec-flow.md` hunks and other changes, none in `plugins/openspec/hooks/deliver-check.mjs`.

## Verification

### Gates

All runs are on the fake git, on a machine at load 13 to 24 on 8 cores.

| Gate | Command | Result |
| --- | --- | --- |
| red 1a | `node scripts/test-suite.mjs plugins/openspec/hooks/deliver-check-records.test.mjs` | red as planned: `suite: 1 files, 55 tests, 53 pass, 2 fail` (R1 and R2 on their positive case), `proof/red-1a.txt` |
| red 1b | `node scripts/test-suite.mjs plugins/openspec/hooks/deliver-check-archive-review-fix.test.mjs` | red as planned: `suite: 1 files, 130 tests, 129 pass, 1 fail` (R3), `proof/red-1b.txt` |
| phase 1 (1.6) | `node scripts/test-suite.mjs --own-files --direct` | pass: 22 `selected` lines in `proof/gate-phase-1.txt`, including `selected plugins/openspec/hooks/deliver-check-records.test.mjs by plugins/openspec/hooks/deliver-check-records.test.mjs, plugins/openspec/hooks/deliver-check.mjs` and `selected plugins/openspec/hooks/deliver-check-archive-review-fix.test.mjs by plugins/openspec/hooks/deliver-check-archive-review-fix.test.mjs, plugins/openspec/hooks/deliver-check.mjs`; `suite: 22 files, 1810 tests, 1810 pass, 0 fail, 1613.7s, concurrency 6`; exit 0 |
| phase 1 (1.6) | `python3 scripts/check.py` | pass: `all checks passed` |
| touched file alone (2.2) | `node scripts/test-suite.mjs plugins/openspec/hooks/deliver-check-records.test.mjs` | pass: `suite: 1 files, 58 tests, 58 pass, 0 fail, 21.1s`, `proof/alone-records.txt` |
| touched file alone (2.2) | `node scripts/test-suite.mjs plugins/openspec/hooks/deliver-check-archive-review-fix.test.mjs` | pass: `suite: 1 files, 130 tests, 130 pass, 0 fail, 64.3s`, `proof/alone-review-fix.txt` |
| evidence gate (2.4) | `node scripts/test-suite.mjs --own-files` | pass: 63 `selected` lines in `proof/gate-own.txt` (the first of them `selected plugins/openspec/hooks/change-loop-compozy-record.test.mjs by plugins/openspec/hooks/deliver-check.mjs`); `suite: 63 files, 4348 tests, 4346 pass, 2 fail, 4319.9s, concurrency 6`; the 2 failing tests are timing tests of `plugins/openspec/hooks/status-line.test.mjs` ("a state that passes the bound is killed", 419 ms) that failed under load 20 and passed alone, at load 13, `suite: 1 files, 184 tests, 184 pass, 0 fail, 39.4s`, in `proof/alone-status-line.txt` (the coordinator ruled on 2026-12-06 that the whole gate is not run again for them) |
| evidence gate (2.4) | `python3 scripts/check.py`, `python3 scripts/gen-catalog.py --check`, `node plugins/compozy/kit/scripts/gen-agents.mjs --check`, `claude plugin validate .`, `openspec validate branch-numbering-line-rule --type change --strict` | pass: exit 0 together, at the end of `proof/gate-own.txt` |
| no ADR, spec or map change (2.3) | `git diff --stat origin/main...HEAD -- docs/adr openspec/specs scripts/test-map.json` | pass: prints nothing |

### Acceptance criteria

| AC | Criterion | What was done and observed | Result |
| --- | --- | --- | --- |
| AC-1 | `numbering-not-an-edit` | Test R1 (`branch-numbering-line-rule AC-1 AC-2 AC-3 AC-4 R1 releaseEditOf`) runs the real step on a change with no train and the predicate reads the numbering of `docs/x.md`, `docs/adr/0002-feat.md` and `docs/openspec-flow.md` as no edit; R2 reads the evidence and the reviews current after it; R3 the forced merge. Red before the change in `proof/red-1a.txt` and `proof/red-1b.txt` | pass |
| AC-2 | `real-edit-still-an-edit` | R1's four negatives (a quoted line reworded, a line added, a record's status changed, a flow sentence changed) read as edits; R2's hand commit stales the evidence naming `docs/x.md`; R3's sentence edit opens the gates | pass |
| AC-3 | `release-files-unchanged` | R1 also reads `CHANGELOG.md` and the three manifests as before; `releaseOnlyEdit`, `joinCitationEdit` and `citationLinesNumbered` have no hunk in `git diff` | pass |
| AC-4 | `tests` | one test per rule (R1 step, R2 staleness, R3 forced merge), each with positive and negative cases, red before and green after | pass |

### Deviations

- R2 quotes the number only in `docs/x.md` (the plan said three files): with three quoting files the stale reason names the first refused path, so a match on `docs/x.md` could not hold on both sides. R1 covers all three.
- AC-1 was narrowed by the coordinator (2026-12-06) to the readers of the release predicate; the approval's and readiness's digests are a roadmap follow-up.

### Not proven here

- The whole `--own-files` run was not repeated after the two timing failures of `status-line.test.mjs` (see its row); the file alone is green.
