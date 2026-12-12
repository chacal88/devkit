<!-- devkit-stage evidence result=passed attempt=1 commit=818d77f7cb7e14614418ba307e529586821586e4 -->
Commit: 818d77f7cb7e14614418ba307e529586821586e4
# Evidence

## Verification

The test runs below were made by the conducting session; the verifier ran no test file and read their
saved output under `proof/`. At this commit the verifier ran `python3 scripts/check.py`, the dry
selection command of task 1.1, `openspec validate` and read-only git commands. The gate run was made
at `f2c1c6db`; the only commit after it, `818d77f7`, changes `tasks.md` (ticks) and
`proof/gate-evidence.txt`. The tree had no uncommitted change before this file was written.

### Gates

| Gate | Command | Result |
|---|---|---|
| 1.8 evidence gate | `node scripts/test-suite.mjs --own-files` | pass: run by the conducting session with `env TMPDIR=/var/tmp/d`, `--concurrency=3`, fake git, at `f2c1c6db`; the `selected` lines (`proof/gate-evidence.txt`) name `git-seam`, `guard`, `test-map-documents`, `test-map-skills`, `test-suite`, `test-tmp`, `unnumbered-adr-citations` (`.test.mjs`); `suite: 7 files, 551 tests, 551 pass, 0 fail, 83.2s, concurrency 3`; exit 0 |
| 1.8 evidence gate | `python3 scripts/check.py` | pass: `all checks passed`, exit 0, run by the verifier at this commit |
| 1.3 red run (no gate) | `node scripts/test-suite.mjs --concurrency=3 --test-name-pattern="^fixtures-test-map-importers" plugins/openspec/hooks/guard.test.mjs` | pass: red before the map edit as the plan expects: `suite: 1 files, 4 tests, 2 pass, 2 fail`, exit 1; T-1 and T-4 failed (`proof/red-before-map.txt`, `env TMPDIR=/var/tmp/d`, at `ae23f376` with `guard.test.mjs` edited) |
| 1.5 green run | `node scripts/test-suite.mjs --concurrency=3 --test-name-pattern="^fixtures-test-map-importers" plugins/openspec/hooks/guard.test.mjs` | pass: `suite: 1 files, 4 tests, 4 pass, 0 fail`, exit 0 (`proof/green-after-map.txt`, `env TMPDIR=/var/tmp/d`, at `ae23f376` with both edits uncommitted) |

### Acceptance criteria

| Criterion | Text | Proof | Result |
|---|---|---|---|
| AC-1 | A change whose only own file is `plugins/openspec/hooks/roadmap-loop-fixtures.mjs` selects `roadmap-board.test.mjs` and `roadmap-loop-conductor.test.mjs`. | Variants: each of the two tests, in the full and the direct tier. T-1 asserts all four: it failed before the map edit (`the full tier selects plugins/openspec/hooks/roadmap-board.test.mjs`) and passed after it. `proof/selection-ac1.txt`: on the base map both tiers select 19 files, neither test; on the planned map both select 23 files, both tests included. The verifier ran the 1.1 selection again at this commit: full 23 and direct 23, both tests selected in each (`roadmap-loop-sessions.test.mjs` and `roadmap-overlaps.test.mjs` too). | pass |
| AC-2 | Every test file that imports a fixtures module, directly or through another fixtures module, is listed in that module's key. | Direct import: T-4 on the live map listed 16 missing importers before the edit, `roadmap-board.test.mjs` among them (`proof/red-before-map.txt`), and passed after it. Through another fixtures module: T-4 asserts that `delivery-row.test.mjs` is a user of `deliver-check-fixtures.mjs` without importing it, and that no user is missing from its key. Every module read from disk, shared helpers out: T-2, and T-4 asserting `roadmap-loop-fixtures.mjs` in and `test-fixtures.mjs` out. All passed (`proof/green-after-map.txt`); `guard.test.mjs` also ran in the gate. | pass |
| AC-3 | The guard fails, naming the key and the test, for a fixtures module with no key or with a key that misses an importer, and passes a key that lists more than its importers. | No key: T-3 (no-key case, exact strings) and the key-removed mutant of T-4. Key missing an importer: T-3 (short key), the short-key mutant of T-4, and the real failure on the base map (`plugins/openspec/hooks/roadmap-loop-fixtures.mjs misses plugins/openspec/hooks/roadmap-board.test.mjs, which uses it`, `proof/red-before-map.txt`). Key listing more: T-3 (wider key) and the wider mutant of T-4. All passed (`proof/green-after-map.txt`); mutations M4 to M6 turn the tests red (note (a)). | pass |

### Notes

(a) Six mutations of the new guard, each applied alone to the working tree and restored, each run of
the four named tests ending `2 pass, 2 fail`, exit 1 (`proof/mutations.txt`):

- M1: `roadmap-board.test.mjs` dropped from the `roadmap-loop-fixtures.mjs` key.
- M2: the shared-helper exclusion of `fixturesModules` removed.
- M3: `fixturesModules` leaves out `roadmap-loop-fixtures.mjs`.
- M4: the no-key branch of `fixturesKeyFloor` removed.
- M5: the missing-user branch of `fixturesKeyFloor` removed.
- M6: `fixturesKeyFloor` made exact (an extra entry reported).

(b) What the wider keys add to a `--own-files` selection, by dry selection with `selectTests`, base map
of `fdc8897b` against this branch's map (`proof/selection-cost.txt`), test files before -> after:

| Own files | Full | Direct |
|---|---|---|
| `change-loop.mjs` alone | 57 -> 57 (+0) | 24 -> 24 (+0) |
| `roadmap-loop.mjs` alone | 76 -> 76 (+0) | 15 -> 15 (+0) |
| `change-loop.mjs` and `change-loop-fixtures.mjs` | 62 -> 62 (+0) | 33 -> 34 (+1) |
| `roadmap-loop.mjs` and `roadmap-loop-fixtures.mjs` | 80 -> 80 (+0) | 24 -> 25 (+1) |
| `change-loop-fixtures.mjs` alone | 27 -> 29 (+2) | 27 -> 29 (+2) |
| `deliver-check-archive-fixtures.mjs` alone | 9 -> 10 (+1) | 9 -> 10 (+1) |
| `deliver-check-fixtures.mjs` alone | 20 -> 23 (+3) | 20 -> 23 (+3) |
| `delivery-models-fixtures.mjs` alone | 9 -> 11 (+2) | 9 -> 11 (+2) |
| `delivery-train-fixtures.mjs` alone | 18 -> 19 (+1) | 18 -> 19 (+1) |
| `roadmap-loop-fixtures.mjs` alone | 19 -> 23 (+4) | 19 -> 23 (+4) |
| `stage-models-fixtures.mjs` alone | 11 -> 12 (+1) | 11 -> 12 (+1) |

The counts are of test files, not of minutes: no time was measured for them.

Other checks:

- `openspec validate fixtures-test-map-importers --type change --strict`: the change is valid, exit 0,
  run by the verifier at this commit.
- Scope: outside `openspec/`, the diff from `fdc8897b` is `plugins/openspec/hooks/guard.test.mjs`
  (72 lines added) and `scripts/test-map.json` (22 added, 5 removed). The greps of H-5 and the new
  test names are in `proof/greps.txt`.
