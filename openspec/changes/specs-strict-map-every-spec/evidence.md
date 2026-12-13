<!-- devkit-stage evidence result=passed attempt=2 commit=7aee3cba2f0c46ea2348d99bbba5dae987a4fd27 -->
Commit: 7aee3cba2f0c46ea2348d99bbba5dae987a4fd27

# Evidence: specs-strict-map-every-spec

## Verification

Proof files are under `proof/`. The evidence gate (2.11) ran at `7aee3cba`, after the review round 1 fix.
The base has not moved since the merge `896f5b52`: `origin/main` and the merge base are both `af08db81`.
The phase gate (1.17) ran at `c49e52b2` with the phase 1 edits uncommitted, before that merge.

Since the first evidence record (`7bb82122`):

- Review round 1 found that the reader rule missed the exported helper `shipSkill(`. Commit `03dda054` fixed
  it, tests first (`proof/red-fix1.txt`, `proof/mutation-fix1.txt`, `proof/green-fix1.txt`). The plan files
  name `shipSkill(` as the fourth read form and `approval.md` records the re-approval of plan
  `sha256:5c1bfdfbd2f2`.
- The first evidence gate run at `03dda054` was red (`proof/gate-evidence-red.txt`, row below). Commit
  `7aee3cba` fixed the sample that caused it.

The verifier ran no test file and no suite run: the suite results below are read from the recorded proof files.

### Gates

| Gate | Command | Result |
|---|---|---|
| 1.17 phase gate | `env TMPDIR=/var/tmp/sm node scripts/test-suite.mjs --own-files --direct --concurrency=3` | pass: `tier: direct`; the 7 `selected` lines are in `proof/gate-phase1.txt`; `suite: 7 files, 558 tests, 558 pass, 0 fail, 87.6s, concurrency 3`; exit 0, at `c49e52b2` |
| 1.17 phase gate | `python3 scripts/check.py` | train: proven by the train record |
| 1.17 phase gate | `node plugins/compozy/kit/scripts/gen-agents.mjs --check` | pass: exit 0 as the conducting session reported at the gate; run again by the verifier at `7aee3cba`: `21 CompozyOS agents are up to date`, 28 files match `kit-manifest.json` |
| 1.17 phase gate | `python3 scripts/gen-catalog.py --check` | pass: exit 0 as the conducting session reported at the gate; run again by the verifier at `7aee3cba`, exit 0 |
| 2.11 evidence gate, first run after the review fix | `env TMPDIR=/var/tmp/sm node scripts/test-suite.mjs --own-files --concurrency=3` | fail: superseded by the next row; at `03dda054`, `suite: 54 files, 3563 tests, 3558 pass, 1 fail, 1004.5s, concurrency 3`, exit 1; the 54 `selected` lines are in `proof/gate-evidence-red.txt`. The failing test was `fixtures keys` of `fixtures-test-map-importers`: a new sample string in `test-map-documents.test.mjs` held an import line of a fixtures module, which the importers rule reads as a real import. Fixed in `7aee3cba` (`proof/green-fix2.txt`) |
| 2.11 evidence gate | `env TMPDIR=/var/tmp/sm node scripts/test-suite.mjs --own-files --concurrency=3` | pass: at `7aee3cba`, the 54 `selected` lines are in `proof/gate-evidence.txt`; `suite: 54 files, 3563 tests, 3559 pass, 0 fail, 766.2s, concurrency 3`; exit 0 |
| 2.11 evidence gate | `python3 scripts/check.py` | train: proven by the train record |
| 2.11 evidence gate | `node plugins/compozy/kit/scripts/gen-agents.mjs --check` | pass: exit 0 at `7aee3cba`, run again by the verifier |
| 2.11 evidence gate | `python3 scripts/gen-catalog.py --check` | pass: exit 0 at `7aee3cba`, run again by the verifier |

Notes on the gates:

- The `nested run root:` line in the suite runs is expected on this machine (H-5 of `tasks.md`): the runs go on unchanged.
- The green evidence gate counts 3563 tests with 3559 passing and 0 failing; the recorded lines do not name the other 4.
- The red and the green run of the evidence gate list the same 54 `selected` lines.
- `python3 scripts/check.py` is a part of `devkit.delivery.train` on `origin/main`, so its rows are `train:` rows.

### Red and mutation runs

These runs are expected to fail (or, for the green halves, to pass after the edit); they are not gates.

| Run | Proof | Result |
|---|---|---|
| 1.5 red, base map | `proof/red-phase1.txt` | pass: red on the base map as the plan expects: `suite: 2 files, 5 tests, 3 pass, 2 fail`, exit 1 (T-2 names the specs left out, T-5 the unlisted readers) |
| 1.7 green, edited map | `proof/green-phase1.txt` | pass: `suite: 2 files, 5 tests, 5 pass, 0 fail`, exit 0 |
| M1, folder key removed | `proof/mutation-m1.txt` | pass: red under M1 as the plan expects: `suite: 1 files, 1 tests, 0 pass, 1 fail`, every spec and the not-yet one named in both tiers |
| M2, narrowing exact key | `proof/mutation-m2.txt` | pass: red under M2 as the plan expects: 0 pass, 1 fail, names `openspec/specs/test-suite/spec.md (full)` and `(direct)` only |
| M3, pin file left out of the map key | `proof/mutation-m3.txt` | pass: red under M3 as the plan expects: 0 pass, 1 fail, `full: the selection leaves plugins/openspec/hooks/test-map-skills.test.mjs out` |
| M4, reader left out of the skill key | `proof/mutation-m4.txt` | pass: red under M4 as the plan expects: 0 pass, 1 fail, names `guard.test.mjs` only |
| 2.2 red, before the texts | `proof/red-phase2.txt` | pass: red before the texts as the plan expects: `suite: 3 files, 4 tests, 0 pass, 4 fail`, exit 1 |
| 2.6 green, after the texts | `proof/green-phase2.txt` | pass: `suite: 3 files, 4 tests, 4 pass, 0 fail`, exit 0 |
| Review fix, red before the fix | `proof/red-fix1.txt` | pass: red as expected: `suite: 2 files, 4 tests, 2 pass, 2 fail`, exit 1 (the two reader tests; the verify row and tasks rule tests pin text already there) |
| Review fix, M5 to M7 | `proof/mutation-fix1.txt` | pass: red under the mutations as expected: `shipSkill(` form, `openspec/config.yaml` rule and the verify row's terminator clause removed; 0 pass, 4 fail, exit 1 |
| Review fix, green | `proof/green-fix1.txt` | pass: `suite: 2 files, 4 tests, 4 pass, 0 fail`, exit 0 |
| Sample fix, green | `proof/green-fix2.txt` | pass: `guard.test.mjs` and `test-map-documents.test.mjs` whole: `suite: 2 files, 356 tests, 356 pass, 0 fail`, exit 0 |

### Acceptance criteria

The checks "by the verifier" were run at `7aee3cba` and run no test file.

| AC | Criterion | What was done and observed | Result |
|---|---|---|---|
| AC-1 | Every canonical spec, and the spec of a capability not yet made, selects `specs-strict.test.mjs` | Every canonical spec: T-2 (`test-map-skills.test.mjs`) asserts each in the full and direct tiers, green in `proof/green-phase1.txt` and in the evidence gate. The verifier ran the selection of task 1.1 again: 60 lines, all selecting `specs-strict.test.mjs`, equal to `proof/selection-planned.txt`; `proof/selection-base.txt` shows 30 of 60 lines selecting nothing on the base map. Not-yet capability: T-2 and the same selection carry `openspec/specs/x-capability-not-yet/spec.md` | pass |
| AC-2 | A test fails and names a left-out spec, and an edit of the map selects that test | Folder key removed: M1 red, every spec named. Exact key listing other tests only: M2 red, `test-suite` spec named in both tiers. Edit of the map selects the test: T-3 green in the evidence gate, red under M3, and both gates print `selected plugins/openspec/hooks/test-map-skills.test.mjs by ... scripts/test-map.json` | pass |
| AC-3 | The 15 mapped specs select what they did; no behaviour of `scripts/test-suite.mjs` changes | 15 specs: the 30 selecting lines of `proof/selection-base.txt` are all present unchanged in the verifier's new selection run. Runner: `git diff --exit-code origin/main -- scripts/test-suite.mjs` exits 0 with `origin/main` at `af08db81` | pass |
| AC-4 | The `ship-change` skill key lists `guard.test.mjs`, and a test fails when a reader of the skill (path, two quoted parts, call on its name, `shipSkill(`) is left out | Key lists it: 20 entries with `guard.test.mjs`, read by the verifier; T-5 of `test-map-documents.test.mjs` green in the evidence gate. Path (full and relative), two quoted parts, call on the name: T-4 asserts each form and the near names, T-5 asserts one real reader of each; both green in the evidence gate. `shipSkill(`: T-4 and T-5 assert it, red before the fix (`proof/red-fix1.txt`) and red with the form removed (`proof/mutation-fix1.txt`). A left-out reader is named: T-4 rows, T-5 red on the base map (`proof/red-phase1.txt`) and red under M4 naming `guard.test.mjs` (`proof/mutation-m4.txt`) | pass |
| AC-5 | The `CONTRIBUTING.md` sentence and the short folder the planner names are true on macOS and Linux | The sentence: T-5 of `test-suite.test.mjs` red before the edit, green after and in the evidence gate. The planner's folder: T1 of `plan-short-tmpdir` asserts the macOS parts, red then green. macOS: `proof/macos-bytes.txt` (`/tmp` 12 bytes, `/var/tmp/d` 18, `/var/tmp/ds` 19, all over 11). Linux: `proof/linux-bytes.txt`, run by the verifier of the first record in a throwaway Linux container (`/tmp` 4 bytes, `/var/tmp/d` 10, `/var/tmp/ds` 11, none a link there); the texts it checks have not changed since | pass |
| AC-6 | The planner's `TMPDIR` sentence and its kit copies say the plan creates the folder first, pinned by the existing test | T1 `plan-short-tmpdir` asserts the part in each of the three copies: red before the text (`proof/red-phase2.txt`, the three copies named), green after (`proof/green-phase2.txt` and the evidence gate); `gen-agents.mjs --check` exit 0 | pass |
| AC-7 | The planner's text and kit copy ask for a rule with test rows, not a code block, and a test asserts it | T-6 (`deliver-check-records.test.mjs`) asserts each part in the three copies and the bullet's place: red before (`proof/red-phase2.txt`), green after (`proof/green-phase2.txt` and the evidence gate) | pass |
| AC-8 | The tasks rules of `openspec/config.yaml` say an edit is named by `file#function`, message key or test name, never by line number | By the verifier: `grep -c "never by a line number" openspec/config.yaml` gives 1, and `openspec instructions tasks --change specs-strict-map-every-spec --json` carries the line (also `proof/config-rule.txt`). A `guard.test.mjs` test now asserts the rule: red with the rule removed (`proof/mutation-fix1.txt`), green in the evidence gate | pass |
| AC-9 | The evidence writer's brief carries the shell route to the one `evidence.md` path for an isolated session, with a test | T-7 (`guard.test.mjs`) asserts the `verify` row's route, delimiter, the whole heredoc command, its closing clause and order: red before the row edit (`proof/red-phase2.txt`), red with the closing clause removed (`proof/mutation-fix1.txt`), green in the evidence gate. A refused write in a real isolated session was not reproduced; `tasks.md` lists it as a workflow follow-up | pass |

`openspec validate specs-strict-map-every-spec --type change --strict` exits 0 (`proof/validate.txt`, and again by the verifier at `7aee3cba`).
