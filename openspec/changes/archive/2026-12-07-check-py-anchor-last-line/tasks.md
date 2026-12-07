<!-- devkit-stage tasks result=passed attempt=1 commit=72b8ea3ca59e29d4368b5b074d7bdd54385bff4c -->
# Tasks

Change: `check-py-anchor-last-line` · Date: 2026-12-07 · Owner: Kaue (chacal88) · PRD / tech spec: n/a
(sources: [requirements.md](requirements.md), [proposal.md](proposal.md), [release.md](release.md)).

## How

- H-1 The guard, in `scripts/check.py#check_panel_parity`, the `else:` branch of the `NOT_IDS`
  comparison (lines 251-255). Take the lines after the anchor's line, `source.split(anchor, 1)[1]
  .split("\n")[1:]`. When they are none, or all of them are empty or whitespace only, append
  `f"{rel}: no rule line after the `{anchor}` anchor in {where} to compare NOT_IDS with"` and compare
  nothing. Otherwise the rule is the first of them, exactly as today (`split("\n")[1]`), and the
  comparison and its `copy of NOT_IDS differs` problem are unchanged. The comment on line 252 gains
  the sentence that an anchor with no line after it is a named problem. No other function of
  `scripts/check.py` changes, and the module docstring stays (it names the parity check, not its
  problems).
- H-2 The pin, in `plugins/openspec/hooks/guard.test.mjs`, right after the test
  `check.py panel parity: a deliver-check.mjs without the locateChange anchor is a NOT_IDS problem`
  (line 794). Invariant: a `deliver-check.mjs` that ends at the `locateChange` anchor is a named
  `NOT_IDS` problem, never a crash. Layer: `scripts/check.py`, run as a process on a fixture tree by
  the file's `lint` helper. Suite: `guard.test.mjs`, one process of `node scripts/test-suite.mjs`
  (ADR 0026). Name: `check.py panel parity: a deliver-check.mjs that ends at the locateChange anchor
  is a NOT_IDS problem, named`. The test cuts `PARITY_DELIVER` right after `PARITY_ANCHOR`
  (`t.slice(0, t.indexOf(PARITY_ANCHOR) + PARITY_ANCHOR.length)`) and runs, in this order, variant V1
  (the cut text, no line break after the anchor) and variant V2 (the cut text plus one `\n`). For each
  it calls `parityProblem` with the regular expression of the H-1 line, which asserts exit 1 and the
  problem line, and asserts on the returned run that its output matches neither `Traceback` nor
  `IndexError`. `parityProblem` gains `return r;` as its last line; no caller changes, and no other
  test of the file changes.
- H-3 The map. `scripts/test-map.json` has the exact `files` key `scripts/check.py`, whose list
  holds `plugins/openspec/hooks/guard.test.mjs` among its 15 test files, and no `direct` entry for
  `scripts/check.py`. No test file is added or moved, so the map is not edited (CLAUDE.md working
  rule). Both gate tiers select that list: `--direct` finds no `direct` entry for `scripts/check.py`
  and takes its `files` key.
- H-4 Every suite run (1.1, 1.2, 2.2, 2.3) waits for the coordinator's slot and runs as a
  background command of the tool, never with a shell `&`, and never while
  `/var/tmp/devkit-suite/whole-suite.lock` exists (CLAUDE.md, the suite's command row). On macOS the
  runs take `env TMPDIR=/var/tmp/devkit-suite` before the command; the `evidence.md` row keeps the
  command as written here and names the prefix in its result column.

### Test table

| AC | Variant | Proof |
| --- | --- | --- |
| AC-1 | V1: anchor is the last line, no line break after it | H-2 test, first call (asserts exit 1, the named problem line and no `Traceback`/`IndexError`, each); real run 2.1, case V1 |
| AC-1 | V2: anchor followed by one final line break and nothing else (the coordinator's design adds it) | H-2 test, second call (asserts exit 1, the named problem line and no `Traceback`/`IndexError`, each); real run 2.1, case V2 |
| AC-2 | the repository's own files give no problem | existing test `check.py panel parity: the repository's own grammar.ts, deliver-check.mjs and guard.mjs give no problem`; `python3 scripts/check.py` on the repository in gates 1.4 and 2.3 |
| AC-2 | every existing `check.py panel parity` test passes unchanged | the ten existing `check.py panel parity` tests in gates 1.4 and 2.3 and in run 2.2; the diff check of 1.3 |
| AC-3 | the H-2 test is red on the unguarded code | run 1.1, `proof/red.txt` (exit non-zero, `IndexError` in the output) |

The guard's negative, a rule line present after the anchor, is the existing positive test (no
problem) and the existing test `a name locateChange changes is a NOT_IDS problem` (the rule read and
compared); both run in every gate.

## 1. The pin and the guard (phase 1)

- [x] 1.1 Red first (AC-3): add the H-2 test and the `return r;` of `parityProblem` to
  `plugins/openspec/hooks/guard.test.mjs`, with `scripts/check.py` untouched. Check: `node
  scripts/test-suite.mjs --test-name-pattern="^check\.py panel parity: a deliver-check\.mjs that
  ends at the locateChange anchor" plugins/openspec/hooks/guard.test.mjs` exits non-zero, its one
  failing test is the H-2 test and its output holds `IndexError`; output saved as
  `openspec/changes/check-py-anchor-last-line/proof/red.txt` with the command and exit code (H-4: the
  coordinator's slot).
- [x] 1.2 The guard (AC-1): the H-1 edit of `scripts/check.py`. Check: the 1.1 command exits 0;
  output saved as `openspec/changes/check-py-anchor-last-line/proof/green.txt` with the command and
  exit code (H-4: the coordinator's slot).
- [x] 1.3 Unchanged tests (AC-2). Check: `git diff origin/main -- plugins/openspec/hooks/guard.test.mjs`
  shows only the added H-2 test and the added `return r;` line, and `git status --short` lists no
  file outside `scripts/check.py`, `plugins/openspec/hooks/guard.test.mjs` and
  `openspec/changes/check-py-anchor-last-line/`.

## 2. The real runs and the evidence gate (phase 2)

- [x] 2.1 Conductor: the real run of AC-1, both variants, with no suite. For each of V1 and V2, make
  a fresh tree under the scratchpad holding copies of `plugins/panel/hooks/grammar.ts`,
  `plugins/openspec/hooks/guard.mjs` and `plugins/openspec/hooks/deliver-check.mjs` at their
  repository paths, with `deliver-check.mjs` cut as H-2 cuts it (V2 with one `\n` after the anchor),
  then run `python3 scripts/check.py --root <tree>` from the worktree. Save each command, its exit code
  and its output as `openspec/changes/check-py-anchor-last-line/proof/ac-1-real-run.txt`, with the
  home folder redacted, then remove the trees. Check: each run exits 1, prints the H-1 problem line
  and no `Traceback`.
- [x] 2.2 Conductor: the touched test file alone on real git (ADR 0041). Check: `DEVKIT_SUITE_GIT=real node scripts/test-suite.mjs plugins/openspec/hooks/guard.test.mjs` exits 0 (every `check.py panel parity` test, the H-2 test among them); output saved as `openspec/changes/check-py-anchor-last-line/proof/real-git.txt` (H-4: the coordinator's slot); covers AC-1 and AC-2 on real git.
- [x] 2.3 Gate: `node scripts/test-suite.mjs --own-files && python3 scripts/check.py && python3 scripts/gen-catalog.py --check` green (AC-1, AC-2, AC-3); output saved as `openspec/changes/check-py-anchor-last-line/proof/gate-evidence.txt`; its `selected` and `suite:` lines are their own `pass` row in `evidence.md`, made again after every base merge that stales the evidence (H-4: the coordinator's slot).

## Workflow follow-up

- The owner approves the plan (`approval.md`, ADR 0052) before the implementer starts.
- Before the review round the conductor merges `origin/main` (no fetch was made for this plan). A
  merge that touches `scripts/check.py#check_panel_parity`, the parity tests of `guard.test.mjs` or
  the `scripts/check.py` key of `scripts/test-map.json` redoes 1.1 to 2.3 on the merged head, and
  `proposal.md` and this file are edited in the same commit when a line number, path or count changes.
- The pr-verifier writes `evidence.md`: AC-1 from the H-2 test in the gates and `proof/ac-1-real-run.txt`,
  AC-2 from the gates and `proof/real-git.txt`, AC-3 from `proof/red.txt`; each gate is its own `pass`
  row with its `selected` and `suite:` lines.
- The delivery reads `release.md` (`packs: []`): no version, no `CHANGELOG.md` entry, no ADR number.
- The train runs the whole suite on real git at the merge.
