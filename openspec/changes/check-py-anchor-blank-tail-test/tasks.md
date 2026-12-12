<!-- devkit-stage tasks result=passed attempt=1 commit=8e03e54c4c2f84e3121171995fedc90e5b3eba99 -->
# Tasks

<!-- A real-run task that forces a stage agent to fail appends a second top-level `context:` key to the scratch project's openspec/config.yaml, armed only on an agent stage, with the original saved outside the repository and restored after the case; a chmod or chflags block does not work, because the agent undoes it (recipe: devkit's CONTRIBUTING.md). -->

Change: `check-py-anchor-blank-tail-test` · Date: 2026-12-12 · Owner: Kaue (chacal88) · PRD / tech spec: n/a
(sources: [requirements.md](requirements.md), [proposal.md](proposal.md), [release.md](release.md)).

After the owner's plan approval, the plan files (`proposal.md`, `tasks.md`, `release.md`) are not
edited but for ticks: each task's box is ticked in this file when the task is done, the loop reads the
ticks here, and a tick does not make the approval stale, while any other edit of a plan file does
(ADR 0052 decision 3).

## How

- H-1 The edit, in `plugins/openspec/hooks/guard.test.mjs`, the test `check.py panel parity: a
  deliver-check.mjs that ends at the locateChange anchor is a NOT_IDS problem, named` (line 1019).
  Invariant: a `deliver-check.mjs` whose anchor is followed by nothing but blank lines is the named
  `NOT_IDS` problem, never a `copy of NOT_IDS differs` problem and never a crash. Layer:
  `scripts/check.py`, run as a process on a fixture tree by the file's `lint` helper through
  `parityProblem`. Suite: `guard.test.mjs`, one process of `node scripts/test-suite.mjs` (ADR 0026).
  Exactly two lines change:
  - line 1020, the comment, becomes
    `  // V1: the anchor is the last line, no line break after it. V2: one final line break and nothing else. V3: two line breaks and nothing else.`
  - line 1023, the loop list, becomes
    `  for (const edit of [cut, (t) => cut(t) + '\n', (t) => cut(t) + '\n\n']) {`
  The loop body (the `parityProblem` call with `named`, and the two `assert.doesNotMatch` lines for
  `Traceback` and `IndexError`) is unchanged and asserts each of V1, V2 and V3.
- H-2 Why V3 is red on a line count. With `if len(after) <= 1:` in place of line 261 of
  `scripts/check.py`, V1 gives `after == []` and V2 gives `after == ['']`, both named as today; V3 gives
  `after == ['', '']`, so the `elif` compares the names of the empty line `after[0]` (none) with the
  `NOT_IDS` list and reports `copy of NOT_IDS differs from plugins/openspec/hooks/deliver-check.mjs#locateChange`;
  `parityProblem`'s `assert.match` with `named` fails on that output. Only V3 can produce that line.
- H-3 The map. No test file is added or moved, so `scripts/test-map.json` is not edited (CLAUDE.md
  working rule). The gate's `--own-files` selects `guard.test.mjs` as a changed suite file, and the
  scanners the selection adds for a test file under `plugins/`.
- H-4 Every suite run takes `env TMPDIR=/var/tmp/ds` before its command (`mkdir -p /var/tmp/ds`
  first), runs with `--concurrency=3`, as a background command of the tool and never with a shell `&`,
  and never while `/var/tmp/devkit-suite/whole-suite.lock` exists. The `evidence.md` row keeps the
  command as written here and names the prefix in its result column.

### Test table

| AC | Variant | Proof |
| --- | --- | --- |
| AC-1 | V1: the cut text, no line break after the anchor | the H-1 test, first edit (asserts the named problem, exit 1 and no `Traceback`/`IndexError`); task 1.1 and gate 1.5 |
| AC-1 | V2: the cut text plus one line break | the H-1 test, second edit (same assertions); task 1.1 and gate 1.5 |
| AC-1 | V3: the cut text plus two line breaks | the H-1 test, third edit (same assertions); task 1.1 and gate 1.5 |
| AC-1 | the test passes on the current `scripts/check.py` | task 1.1 (run by name) and gate 1.5, with `git diff scripts/check.py` empty (task 1.3) |
| AC-2 | the line count goes red on the third edit, and the replacement is removed | task 1.2, `proof/red.txt` (exit non-zero, the one failing test is the H-1 test, its output holds `copy of NOT_IDS differs`, which only V3 reaches, H-2); task 1.3 (`git diff scripts/check.py` empty) |
| AC-3 | the diff touches only that comment and that loop's list | task 1.3 (`git diff origin/main --stat` and the diff of the file) |
| AC-3 | the file's tests pass | gate 1.5, `guard.test.mjs` among its `selected` lines |

## 1. The third edit, its red proof and the evidence gate (phase 1)

- [x] 1.1 The edit (AC-1): the two H-1 lines of `plugins/openspec/hooks/guard.test.mjs`. Check: `node scripts/test-suite.mjs --concurrency=3 --test-name-pattern="^check\.py panel parity: a deliver-check\.mjs that ends at the locateChange anchor" plugins/openspec/hooks/guard.test.mjs` (H-4 prefix) exits 0 and reports one passing test.
- [x] 1.2 The red proof (AC-2): in `scripts/check.py` replace the text `if not any(line.strip() for line in after):` with `if len(after) <= 1:` (one occurrence, line 261), run the 1.1 command, then undo the replacement with the Edit tool or the inverse text replacement (never `git checkout`, `git reset` or `git stash`). Check: the run exits non-zero, its one failing test is the H-1 test and its output holds `copy of NOT_IDS differs from plugins/openspec/hooks/deliver-check.mjs#locateChange` and no `Traceback`; the command (with the temporary edit named), the exit code, the failing test's name and its assertion lines are saved as `openspec/changes/check-py-anchor-blank-tail-test/proof/red.txt` with the home folder redacted, and `grep -rnF "$HOME" openspec/changes/check-py-anchor-blank-tail-test/proof/` prints nothing, before any commit.
- [x] 1.3 The scope (AC-1, AC-2, AC-3). Check: `git diff scripts/check.py` prints nothing; `git diff origin/main --stat -- plugins/openspec/hooks/guard.test.mjs` reads 2 insertions and 2 deletions, and `git diff origin/main -- plugins/openspec/hooks/guard.test.mjs` shows only the H-1 comment line and loop line; `git status --short` lists nothing outside `plugins/openspec/hooks/guard.test.mjs` and `openspec/changes/check-py-anchor-blank-tail-test/`.
- [x] 1.4 Conductor: ask the coordinator for a gate slot, and merge `origin/main` right before the gate when the base moved (a merge that touches the anchor test, `scripts/check.py#check_panel_parity` or the `scripts/check.py` key of `scripts/test-map.json` redoes 1.1 to 1.3 on the merged head). Check: the coordinator's slot is granted and `git status --short` shows no unmerged path.
- [ ] 1.5 Gate: `node scripts/test-suite.mjs --own-files --concurrency=3 && python3 scripts/check.py && python3 scripts/gen-catalog.py --check` green (AC-1, AC-3), with the H-4 prefix. Its three parts are each their own literal command and their own `pass` row in `evidence.md`: `node scripts/test-suite.mjs --own-files --concurrency=3`, `python3 scripts/check.py`, `python3 scripts/gen-catalog.py --check`. The first part's `selected` lines, its `suite:` line and its exit line (only those lines, no raw log) are saved as `openspec/changes/check-py-anchor-blank-tail-test/proof/gate-evidence.txt`, with `grep -rnF "$HOME" openspec/changes/check-py-anchor-blank-tail-test/proof/` printing nothing; made again after every base merge that stales the evidence.

## Workflow follow-up

- The owner approves the plan (`approval.md`, ADR 0052) before the implementer starts.
- The pr-verifier writes `evidence.md`: AC-1 and AC-3 from gate 1.5 and task 1.3, AC-2 from
  `proof/red.txt` and task 1.3; each gate part is its own `pass` row.
- No whole suite and no real-git run in this change: the train runs the whole suite on real git at the merge.
- The delivery reads `release.md` (`packs: []`): no version, no `CHANGELOG.md` entry, no ADR number.
