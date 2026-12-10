<!-- devkit-stage evidence result=passed attempt=1 commit=09b2a3efc590f98b8406f6bdad7bb55909fa4548 -->
Commit: 09b2a3efc590f98b8406f6bdad7bb55909fa4548

# Evidence

Change: `review-round-inputs-notes`. Proof files are under `openspec/changes/review-round-inputs-notes/proof/`. The session ran every suite and scratch run below under its machine slot; this verification ran no test and no suite. It read the proof files, copied their extracted lines and counted lines in them. The `review-round.mjs` that runs this change's review bench is the worktree's own copy once green (the round runs after this stage), not the installed one.

## Verification

### Gates

| Gate | Command | Result |
| --- | --- | --- |
| 1.9 | `node scripts/test-suite.mjs --own-files` | pass: run by the session under its slot after the last merge of the base; `evidence-gate-own-files.txt` holds 11 `selected` lines (among them `plugins/core/skills/review-change/scripts/review-round.test.mjs`, selected by `SKILL.md`, `review-round.mjs` and the test file, and the `deliver-check-*`, `git-seam`, `guard`, `test-suite`, `test-tmp`, `devkit-kit` and `unnumbered-adr-citations` test files selected by `review-round.mjs` or `review-round.test.mjs`); `suite: 11 files, 1020 tests, 1020 pass, 0 fail, 102.4s, concurrency 10`; exit 0 |
| 1.10 | `python3 scripts/check.py` | pass: `evidence-check.txt`: `all checks passed`, exit 0 |

### Acceptance criteria

| AC | Criterion | Proof | Result |
| --- | --- | --- | --- |
| AC-1 | `inputs` with `stage: "finish"` and `notes: [<text>]` writes `inputs/consolidate.json` whose `notes` equals the list given, and `consolidate` prints those notes | `real-run-notes.txt` F1: exit 0, no stderr, `inputs/` added; `consolidate.json notes = ["Workflow result invalid: no reviewMd", "Workflow lost: no completion notice"]`; `consolidate` exit 0 with note lines `- Workflow result invalid: no reviewMd` and `- Workflow lost: no completion notice`. Test: red in `red.txt` (`✖ review-round-inputs-notes AC-1 ...`), green in `green.txt` (`✔ ... AC-1 ...`) | pass |
| AC-2 | `stage: "finish"` without `notes` writes `notes: []`, as today | `real-run-notes.txt` F0: exit 0, `consolidate.json notes = []`, `consolidate` exit 0, note lines `[]`. Test: `✔ ... AC-2` already green at the base in `red.txt` (as the plan expects of T-B) and green in `green.txt`. `mutation-no-default.txt` (`notes: notes ?? []` replaced by `notes`): `✖ ... AC-2` plus the two `review-round-agents-path-input-helper` AC-4 and AC-7 tests fail | pass |
| AC-3 | `notes` at `stage: "verify"` or `"outcomes"` is refused with exit 3 and the message, and no file is written | Variant verify: `real-run-notes.txt` V: exit 3, stderr `review input invalid: notes belong to stage finish`, `ls -A` identical before and after. Variant outcomes: O: same exit, same message, `ls -A` identical. Test: `✖ ... AC-3` in `red.txt`, `✔` in `green.txt`; `mutation-no-finish-guard.txt` (guard line deleted): only `✖ ... AC-3` fails | pass |
| AC-4 | a `notes` value that is not a list of non-empty strings is refused with exit 3 and no file is written | Variant whitespace-only string: `real-run-notes.txt` B (`["  "]`): exit 3, stderr `review input invalid: notes must be a list of strings`, `ls -A` identical. Variant not a list: S (`"a note"`): same exit, same message, `ls -A` identical. Test: `✖ ... AC-4` in `red.txt`, `✔` in `green.txt`; `mutation-no-string-check.txt` and `mutation-no-trim.txt`: only `✖ ... AC-4` fails in each. The other bad values of the criterion (object, `null`, `[""]`, a non-string item) are exercised only by the T-D test, not by the scratch run | pass |
| AC-5 | `SKILL.md` tells the caller to pass a round's notes in the `notes` key of the `inputs` finish call and no longer says to edit `consolidate.json` by hand; the tests that pin its text stay green | `scope.txt` lists `plugins/core/skills/review-change/SKILL.md` among the three changed files; `✖ ... AC-5` in `red.txt`, `✔ ... AC-5` in `green.txt`; `green.txt` `suite: 2 files, 168 tests, 168 pass, 0 fail` covers `review-round.test.mjs` and `validate-type.test.mjs` (the file that pins `SKILL.md` text); both also ran in gate 1.9 (1020/1020) | pass |

### Red, mutation and real-run rows

| Task | Proof | Result |
| --- | --- | --- |
| 1.2 red | `red.txt`: `✖` on AC-1, AC-3, AC-4 and AC-5 of `review-round-inputs-notes`; `✔` on AC-2 and on the seven `review-round-agents-path-input-helper` tests; `suite: 1 files, 12 tests, 8 pass, 4 fail, 1.7s, concurrency 10`; `exit 1` | pass: red as the plan expects (12 tests, 4 fail, 8 pass) |
| 1.5 green | `green.txt`: `✔` on AC-1 to AC-5; `suite: 2 files, 168 tests, 168 pass, 0 fail, 7.3s, concurrency 10`; `exit 0` | pass |
| 1.6 (a) no finish guard | `mutation-no-finish-guard.txt`: `✖ ... AC-3` only; `suite: 1 files, 12 tests, 11 pass, 1 fail, 1.8s`; `exit 1` | pass: red as the plan expects (T-C only, eleven pass) |
| 1.6 (b) no string check | `mutation-no-string-check.txt`: `✖ ... AC-4` only; `suite: 1 files, 12 tests, 11 pass, 1 fail, 1.9s`; `exit 1`. The plan also expects the failing assertion to name the case `[""]`; the extracted lines hold no assertion message, so that detail is not in the file | pass: red as the plan expects (T-D only, eleven pass); the named case is not shown |
| 1.6 (c) no trim | `mutation-no-trim.txt`: `✖ ... AC-4` only; `suite: 1 files, 12 tests, 11 pass, 1 fail, 2.0s`; `exit 1`. The case `["  "]` is not named in the extracted lines either | pass: red as the plan expects (T-D only, eleven pass); the named case is not shown |
| 1.6 (d) no default | `mutation-no-default.txt`: `✖` on `review-round-agents-path-input-helper` AC-4, AC-7 and `review-round-inputs-notes` AC-2; `suite: 1 files, 12 tests, 9 pass, 3 fail, 2.4s`; `exit 1` | pass: red as the plan expects (three fail, nine pass) |
| 1.7 real run, no agent | `real-run-notes.txt` (18 lines): `tree` exit 0, `stage1` exit 0, then cases F1 (exit 0, notes written and printed), F0 (exit 0, `notes = []`), V and O (exit 3, `notes belong to stage finish`, folder unchanged), B and S (exit 3, `notes must be a list of strings`, folder unchanged) | pass: cases F1, F0, V, O, B and S as the plan names them |
| 1.8 scope | `scope.txt`: the three files `plugins/core/skills/review-change/SKILL.md`, `.../scripts/review-round.mjs`, `.../scripts/review-round.test.mjs`, then `Change 'review-round-inputs-notes' is valid` | pass |

### Notes

- Every number above was counted from the proof files at commit `09b2a3ef`; this stage re-ran nothing.
- The `release.md` (`devkit-core: patch`) is read by the delivery: version, `CHANGELOG.md` and pins are written at the merge; the train runs the whole suite on real git. After the archive, the roadmap line `review-round-inputs-notes` in `openspec/roadmaps/train.md` is ticked.
- The review round for this change runs after this stage, with the worktree's own `review-round.mjs` (the copy that holds the `notes` key) once green.
