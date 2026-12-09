<!-- devkit-stage tasks result=passed attempt=1 commit=becf59a16606cab0923ccfcc6c94fb55460a562d -->
# Tasks

Change: `train-head-chmod-tests-root-guard` · Date: 2026-12-08 · Owner: Kaue (chacal88) · PRD / tech spec: n/a
([proposal.md](proposal.md), [requirements.md](requirements.md) attempt 1, [release.md](release.md)).
Plan base: the branch at `becf59a1` on `main` `3784d582`; `origin/main` as last fetched is `3784d582`.
Script: `devkit-lite` (no `design.md`: the how is below, H-1 to H-5). One phase, so its gate is the evidence
gate.

Work only in this change's worktree, on its branch. The implementer makes no design choice: the one edit is
fixed below (H-2). Not edited: any production file under `plugins/` or `scripts/`, `scripts/test-map.json`,
every other test of `train-head.test.mjs` and every other test file, hook, skill, agent, document, ADR and
`openspec/specs/`. No task bumps a version, edits a `CHANGELOG.md` line or a CI pin, or writes an ADR:
`release.md` carries the release (ADR 0034).

**How every test run is made.** Every task whose check runs a test is the conducting session's
(`Conductor:`), never the implementer's. Each run goes through the machine's slot:
`node plugins/openspec/hooks/roadmap-loop.mjs test-run --change train-head-chmod-tests-root-guard --kind gate -- '<command>'`
(the command as one quoted argument, so its `cd`, `env` prefix and redirection run under `sh -c`), as a
background command of the tool, never with a shell `&`. Before each run check
`pgrep -fa "[s]cripts/test-suite.mjs"` and the whole-suite lock: while another suite run holds them, start
nothing. The runs of `node --test` (tasks 1.1, 1.3, 1.4 and 1.5) set `env TMPDIR=/var/tmp/devkit-suite`
(after `mkdir -p /var/tmp/devkit-suite`); the runs of `scripts/test-suite.mjs` (task 1.9) set
`env TMPDIR=/var/tmp/ds` (after `mkdir -p /var/tmp/ds`), because they select `test-suite.test.mjs`, whose
nested run root needs a `TMPDIR` of at most 12 bytes (`CONTRIBUTING.md`). A command below is written
without that prefix; the run adds it, and the `evidence.md` row names it in its result column. Record
`sysctl -n vm.loadavg` next to each run (`<name>.load`). Save under
`openspec/changes/train-head-chmod-tests-root-guard/proof/` only the lines each task names, extracted from
the run's output, with every home path replaced by `~` (`$HOME` never appears in a saved line) and the
scratch folder's path by `<scratch>`. Scratch copies go to the session's scratchpad, never into the tree;
end every task with `git status --short`.

The test table. `DIAG` below stands for the diagnostic line
`# H11 an error after the command ran does not hold as root: a folder of mode 0500 does not stop root`;
`H11-NAME` for `train-head-gate H11 an error after the command ran leaves the command's output in --output`.

| Id | Variant | Proof | Tasks |
|---|---|---|---|
| AC-1 | a normal user: H11-NAME runs its whole body and passes, asserting what it asserted | the real run of the whole file as this Mac's normal user (no `DIAG`, H11-NAME `ok`, every test passing); the diff check that the test's first line, the rest of its body and its assertions are unchanged | 1.2, 1.3, 1.7 |
| AC-2 | root (uid forced to 0): H11-NAME prints a `t.diagnostic` line naming H11 | the real run of the whole file on a scratch copy whose H11 guard compares `0` instead of `process.getuid()` (H-3), which prints `DIAG`; the red run at the base (no guard: no `DIAG`) and the mutation run (guard deleted from the forced copy: no `DIAG`), which show the line comes from the guard | 1.1, 1.4, 1.5, 1.6 |
| AC-2 | root (uid forced to 0): H11-NAME returns before creating a project | the named command `git diff -U0 origin/main -- plugins/openspec/hooks/train-head.test.mjs` showing the guard as the second added line, right after H11-NAME's first line and before `realGit(t);` and `noted(...)`; the forced run of task 1.4 reporting H11-NAME `ok` with `DIAG` (its body's assertion on exit 3 never ran); the note of H-4 | 1.4, 1.6, 1.7 |
| AC-2 | root (uid forced to 0): the file's other tests are unaffected | the same forced run of task 1.4, which asserts this variant too: `# tests 47`, `# pass 47`, `# fail 0`, `# skipped 0`, and no H25 diagnostic line (H25 ran its body, its own guard untouched by the forcing) | 1.4 |
| AC-3 | `python3 scripts/check.py` is clean, no `skip` option under `plugins/` | the command `python3 scripts/check.py` exiting 0, in task 1.2's check and in the gate of task 1.10 | 1.2, 1.10 |

## The how

**H-1 The base.** The plan base is `origin/main` at `3784d582` plus the open commit `becf59a1`. Task 1.8
merges `origin/main` again right before the evidence gate when it moved. If a merge moves the H11 test or
rewrites its first lines, the same merge commit corrects `proposal.md` and `tasks.md` (CLAUDE.md, the
base-merge rules), and task 1.2's and 1.7's checks are run again on the new text.

**H-2 The edit (`plugins/openspec/hooks/train-head.test.mjs`, H11-NAME opens at line 806 at the plan base).**

- Invariant: the file of `--output` holds the command's whole output, or, when the command never started,
  the answer's JSON (the comment at line 757); H11-NAME pins the case of an error after the command ran. The
  change does not alter it: it only declines to test it where the test's premise, a folder of mode `0500`
  that blocks the removal of the head, does not hold.
- Layer: the hook test of `hooks/train-head.mjs` (the step's `--output`), on real git through `realGit(t)`
  (ADR 0041 decision 5). No production file changes.
- Suite: `plugins/openspec/hooks/train-head.test.mjs`, in a process of its own, under `slow` in
  `scripts/test-map.json`. No file is added or moved, so the map is not edited.

The shape is H25's (line 688 to 690 at the plan base): an inline early return as the first lines of the
body, with a comment naming the premise, and no helper (`requirements.md`). A `node:test` `skip` option is
refused by `check_no_skipped_tests` of `scripts/check.py` (ADR 0026). `refused-commit.test.mjs` line 461
guards its own `0500` case with the same `process.getuid() === 0` call.

H11-NAME's first line stays as it is:

```js
test('train-head-gate H11 an error after the command ran leaves the command\'s output in --output', (t) => {
```

and gains, as the first two lines of its body, before `realGit(t);` (the only lines added to the file;
none is removed):

```js
  // A folder of mode 0500 does not stop root from deleting it, so the premise of this test does not hold: the body does not run as root.
  if (process.getuid() === 0) return t.diagnostic('H11 an error after the command ran does not hold as root: a folder of mode 0500 does not stop root');
```

`t.diagnostic` prints its message as a TAP comment of the test and returns `undefined`, so the function
returns before `realGit(t)`, `noted(...)` (which makes the project), the step's run, the `chmod` and every
assertion; the `try`/`finally` that restores the folder's mode comes after the guard, so as root it is never
entered and has nothing to restore. The test ends with no failure and is reported `ok`, with no `# SKIP`.
For a normal user `process.getuid() === 0` is false and the body runs as today. The message names H11 and the
test's own words, since the file holds seven tests named H11. It contains no `skip`, `only` or `todo` word
that `check_no_skipped_tests` could read.

**H-3 The forced proof (AC-2).** The worktree's `train-head.test.mjs` is never edited for a proof, not even
for a moment. Each proof runs on a scratch copy of a tree (the test file imports hooks, fixtures and
`scripts/git-fake.mjs`, so the whole tree is copied):

- The base copy (task 1.1, before the edit): `B=<scratchpad>/h11-base`; `mkdir -p "$B"`;
  `git archive origin/main | tar -xf - -C "$B"`. Its `train-head.test.mjs` holds no H11 guard:
  `grep -cF "return t.diagnostic('H11" "$B/plugins/openspec/hooks/train-head.test.mjs"` prints `0`.
- The forced copy (task 1.4, after the edit): `S=<scratchpad>/h11-root`; `mkdir -p "$S"`; from the worktree
  root `tar --exclude=./.git -cf - . | tar -xf - -C "$S"`. In the copy only, on H11's guard line only,
  replace `if (process.getuid() === 0) return t.diagnostic('H11` by
  `if (0 === 0) return t.diagnostic('H11` (the uid forced to 0); H25's guard line is left as it is.
  `grep -cF "if (0 === 0) return t.diagnostic('H11" "$S/plugins/openspec/hooks/train-head.test.mjs"` prints
  `1` and `grep -cF "if (process.getuid() === 0) return t.diagnostic('H25" "$S/plugins/openspec/hooks/train-head.test.mjs"`
  prints `1`.
- The mutant copy (task 1.5): in `$S`, delete the forced guard line only (the comment line stays);
  `grep -cF "return t.diagnostic('H11" "$S/plugins/openspec/hooks/train-head.test.mjs"` prints `0`.

The runs, each from the copy's root under the slot with `env TMPDIR=/var/tmp/devkit-suite`: the whole file,
`node --test --test-reporter=tap plugins/openspec/hooks/train-head.test.mjs`, for the forced copy; the one
test, `node --test --test-reporter=tap --test-name-pattern="^train-head-gate H11 an error after the command ran" plugins/openspec/hooks/train-head.test.mjs`,
for the base and the mutant copies. A run's diagnostic count is
`grep -cF "H11 an error after the command ran does not hold as root" <saved output>`. Both copies are removed
when their task ends.

**H-4 The note on root (AC-2).** No run as root is possible on this Mac (`requirements.md`: the uid test is
forced on a scratch copy instead). `evidence.md` carries a reasoned note citing the runs: as root
`process.getuid()` returns `0`, the value the forced copy gives the comparison (the copy changed only the
left side of `=== 0`, not the return or the message); the body then returns before `realGit(t)` and
`noted(...)`, so no project is made, no `chmod` runs, no assertion runs and the test cannot fail. The base and
mutant runs show that without the guard no diagnostic is printed and the body runs. The note names the known
limit: as root H11-NAME is reported as pass, not skipped, so only its diagnostic line says it ran no body.
The run of task 1.3 shows the other value, false, running the body to a pass.

**H-5 The selection and the risks.** The own file is `plugins/openspec/hooks/train-head.test.mjs` (the
change's own folder is excluded, ADR 0036). `selectTests` of `scripts/test-suite.mjs` selects the test file
itself (rule S1) and the map's scanners, in the full tier. In this
one-phase plan the phase's gate is the evidence gate, `node scripts/test-suite.mjs --own-files`, the only
selective gate (one per product state, no `--direct` run); it is its own `pass` row in `evidence.md`
(ADR 0036), its summary copying the run's `selected` and `suite:` lines. Grep at
the plan base: no file under `plugins/` or `scripts/` other than `train-head.test.mjs` names
`an error after the command ran`, so no other test pins the changed lines; the file holds 47 tests
(`grep -c "^test(" plugins/openspec/hooks/train-head.test.mjs` prints `47`).

| Risk | P × I | Mitigation |
|---|---|---|
| A merge of the base moves or rewrites H11-NAME's first lines | LOW × LOW | task 1.8 merges right before the evidence gate; H-1 corrects the plan in the same commit and tasks 1.2 and 1.7 run their checks again |
| The forcing misses H11's line or also hits H25's, so the forced run proves the wrong thing | LOW × MEDIUM | H-3 checks both lines by `grep -cF` before the run; a miss stops the task; the forced run must print `DIAG` and no H25 diagnostic |
| The name-pattern runs select no test and pass empty | LOW × MEDIUM | their checks require the H11-NAME `ok` line in the saved output |
| As root H11-NAME counts as a pass, so a summary hides that it ran no body | LOW × LOW | `DIAG` names it in the run's output; H-4's note names the limit; ADR 0026 leaves no skipped-test shape here |
| A proof leaks a home or scratch path into the public repository | LOW × MEDIUM | only extracted lines are saved, redacted; task 1.7 greps every proof file for the home path |

## 1. H11 runs no body as root (one phase)

- [x] 1.1 Conductor: the red run at the base, before the edit, on the base copy of H-3 (AC-2); run the one test from `$B`; check: it exits 0; the saved output holds the H11-NAME `ok` line and its diagnostic count prints `0` (no guard, no `DIAG`: the root expectation of AC-2 fails at the base); those lines and the grep's output saved, redacted, as `proof/red-base.txt` with `proof/red-base.load`; `$B` is removed; the `evidence.md` row reads `pass: red on the base as the plan expects` with the count.
- [x] 1.2 Add the two lines of H-2 as the first lines of H11-NAME's body in `plugins/openspec/hooks/train-head.test.mjs`, its first line unchanged, with no other edit (AC-1, AC-2, AC-3); check: `grep -cF "if (process.getuid() === 0) return t.diagnostic('H11 an error after the command ran does not hold as root: a folder of mode 0500 does not stop root');" plugins/openspec/hooks/train-head.test.mjs` prints `1`; `git diff --numstat origin/main -- plugins/openspec/hooks/train-head.test.mjs` prints `2`, `0` and the path; `python3 scripts/check.py` exits 0.
- [x] 1.3 Conductor: the real run as this Mac's normal user, from the worktree root: `node --test --test-reporter=tap plugins/openspec/hooks/train-head.test.mjs` (H-2; AC-1); check: it exits 0; the H11-NAME line reads `ok <n> - ` followed by H11-NAME, with no `# SKIP`; the diagnostic count prints `0`; the summary reads `# tests 47`, `# pass 47`, `# fail 0` and `# skipped 0`; those lines and `id -u`'s output (not `0`) saved, redacted, as `proof/normal-user.txt` with `proof/normal-user.load`, its own `pass` row in `evidence.md`.
- [x] 1.4 Conductor: the forced run of H-3 on the forced copy, the whole file from `$S` (AC-2: the diagnostic, the return before the project, the other tests); check: both `grep -cF` checks of H-3 print `1` before the run; it exits 0; the saved output holds `DIAG`, the H11-NAME line `ok <n> - ` with no `# SKIP`, no line `# H25 does not hold as root`, `# tests 47`, `# pass 47`, `# fail 0` and `# skipped 0`; those lines saved, redacted, as `proof/forced-root.txt` with `proof/forced-root.load`; the worktree file still passes task 1.2's `grep -cF`; the `evidence.md` row reads `pass: H11 ran no body and printed its diagnostic on the forced copy, the other 46 tests passed, as the plan expects` with its numbers.
- [x] 1.5 Conductor: the mutation run of H-3 on the mutant copy, the one test from `$S` (AC-2); check: the `grep -cF` of H-3 prints `0` before the run; it exits 0; the saved output holds the H11-NAME `ok` line and its diagnostic count prints `0` (with the guard deleted the forced root prints no diagnostic and the body runs); those lines saved, redacted, as `proof/mutant-no-guard.txt` with `proof/mutant-no-guard.load`; `$S` is removed; the `evidence.md` row reads `pass: no diagnostic without the guard on the forced copy, as the plan expects` with the count.
- [x] 1.6 Conductor: the reasoned note on root of H-4 in `evidence.md`, citing `proof/red-base.txt`, `proof/normal-user.txt`, `proof/forced-root.txt` and `proof/mutant-no-guard.txt` (AC-2); check: `evidence.md` holds the note, naming `process.getuid()`, the diagnostic message, the return before `realGit(t)` and `noted(...)` (so no project is made, no `chmod` runs and no assertion runs), the known limit that root reports H11-NAME as pass, not skipped, and the four proof files.
- [x] 1.7 The scope check (AC-1, AC-2); check: `git diff --name-only origin/main` and `git status --short --untracked-files=all` list no path outside `plugins/openspec/hooks/train-head.test.mjs` and `openspec/changes/train-head-chmod-tests-root-guard/`; `git diff --quiet origin/main -- scripts/test-map.json plugins/openspec/hooks/train-head.mjs` exits 0; `git diff -U0 origin/main -- plugins/openspec/hooks/train-head.test.mjs` shows one hunk of two added lines and no removed line, the comment and the early return of H-2, placed right after H11-NAME's first line, so before its `realGit(t);` and `noted(...)`; `grep -rcF "$HOME" openspec/changes/train-head-chmod-tests-root-guard/proof/` prints `0` for every file; `openspec validate train-head-chmod-tests-root-guard --type change --strict` exits 0.
- [x] 1.8 Conductor: right before the evidence gate, merge `origin/main` again when it moved since the plan base, correcting `proposal.md` and `tasks.md` in the same commit as H-1 states; if the merge brought a change to an own file, run tasks 1.2, 1.3 and 1.7 again (outputs replaced); check: `git merge-base --is-ancestor origin/main HEAD` exits 0.
- [x] 1.9 Gate: `node scripts/test-suite.mjs --own-files` green, run under the slot with `env TMPDIR=/var/tmp/ds` (AC-1, AC-2); its `selected` and `suite:` lines saved as `proof/gate-1-own-files.txt` with `proof/gate-1-own-files.load`, its own `pass` row in `evidence.md`.
- [x] 1.10 Gate: `python3 scripts/check.py` green (AC-3); its own `pass` row in `evidence.md`.

## Workflow follow-up

- No real run of a stage agent: the change adds an early return for root to one test, not what an agent
  writes, and no plan rule reacts to an agent's failure (CLAUDE.md's real-run rules do not apply).
- Archive the change after the review bench approves and the train merges it.
