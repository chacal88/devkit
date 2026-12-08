<!-- devkit-stage tasks result=passed attempt=1 commit=219dbd48f5c174ad6fe4556e22a0a66651ee233f -->
# Tasks

Change: `train-head-h25-root-skip` · Date: 2026-12-08 · Owner: Kaue (chacal88) · PRD / tech spec: n/a
([proposal.md](proposal.md), [requirements.md](requirements.md) attempt 1, [release.md](release.md)).
Plan base: the branch at `219dbd48` on `main` `39107512`; `origin/main` as last fetched is `39107512`.
Script: `devkit-lite` (no `design.md`: the how is below, H-1 to H-5). One phase.

Work only in this change's worktree, on its branch. The implementer makes no design choice: the one edit is
fixed below (H-2). Not edited: any production file under `plugins/` or `scripts/`, `scripts/test-map.json`,
every other test of `train-head.test.mjs` and every other test file, hook, skill, agent, document, ADR and
`openspec/specs/`. No task bumps a version, edits a `CHANGELOG.md` line or a CI pin, or writes an ADR:
`release.md` carries the release (ADR 0034 decision 2).

**How every test run is made.** Every task whose check runs a test is the conducting session's
(`Conductor:`), never the implementer's. Each run goes through the machine's slot:
`node plugins/openspec/hooks/roadmap-loop.mjs test-run --change train-head-h25-root-skip --kind gate -- '<command>'`
(the command as one quoted argument, so its `env` prefix and redirection run under `sh -c`), as a
background command of the tool, never with a shell `&`. Before each run check
`pgrep -fa "[s]cripts/test-suite.mjs"` and the whole-suite lock: while another suite run holds them, start
nothing. The runs of `node --test` (tasks 1.2 and 1.3) set `env TMPDIR=/var/tmp/devkit-suite` (after
`mkdir -p /var/tmp/devkit-suite`); the runs of `scripts/test-suite.mjs` (tasks 1.6 and 1.8) set
`env TMPDIR=/var/tmp/ds` (after `mkdir -p /var/tmp/ds`), because they select `test-suite.test.mjs`, whose
nested run root needs a `TMPDIR` of at most 12 bytes (`CONTRIBUTING.md`). A command below is written
without that prefix; the run adds it, and the `evidence.md` row names it in its result column. Record
`sysctl -n vm.loadavg` next to each run (`<name>.load`). Save under
`openspec/changes/train-head-h25-root-skip/proof/` only the lines each task names, extracted from the run's
output, with every home path replaced by `~` and the scratch folder's path by `<scratch>`. Scratch files go
to the session's scratchpad, never into the tree; end every task with `git status --short`.

| Id | Variant | Proof | Tasks |
|---|---|---|---|
| AC-1 | the user is root (uid 0): H25 runs no body, prints its diagnostic line and is reported as pass, not skipped, not failed | the real run of the file on a scratch copy whose root condition is forced true (H-3), plus the reasoned note on root (H-4) | 1.1, 1.3, 1.4 |
| AC-2 | the user is not root: H25 runs, passes, asserts what it asserted | the real run of the file as this Mac's normal user (H-2), and the diff check that the test's first line, the rest of its body and its assertions are unchanged | 1.1, 1.2, 1.5 |
| AC-3 | no other test of the file changes | the diff check that the file's diff is 2 added lines and 0 removed, both at the top of H25's body; the real run of task 1.2 passing every test of the file with none skipped | 1.1, 1.2, 1.5 |
| AC-3 | no production code changes | the scope check of `git diff --name-only origin/main`; the gates of tasks 1.6 and 1.8 | 1.5, 1.6, 1.8 |

## The how

**H-1 The base.** The plan base is `origin/main` at `39107512` plus the open commit `219dbd48`. Task 1.7
merges `origin/main` again right before the evidence gate when it moved. If a merge moves H25 or rewrites
its first lines, the same merge commit corrects `proposal.md` and `tasks.md` (CLAUDE.md, the base-merge
rules), and task 1.1's checks are run again on the new text.

**H-2 The edit (`plugins/openspec/hooks/train-head.test.mjs`, H25 opens at line 688 at the plan base).**

- Invariant: H20 to H25 pin that the step leaves no worktree of its own registered (the comment at line
  573); H25 pins its edge, that a head whose folder cannot be deleted keeps its registration and its
  administrative folder. The change does not alter it: it only declines to test it where the test's
  premise, a folder of mode `0500` that blocks deletion, does not hold.
- Layer: the hook test of `hooks/train-head.mjs` (`dropHead`), on real git through `realGit(t)` (ADR 0041
  decision 5). No production file changes.
- Suite: `plugins/openspec/hooks/train-head.test.mjs`, in a process of its own, under `slow` in
  `scripts/test-map.json`. No file is added or moved, so the map is not edited.

The shape. The plan first gave H25 a `node:test` option `{ skip: ... }`. `check_no_skipped_tests` of
`scripts/check.py` refuses it: the suite runs every test (ADR 0026), and a `skip`, `only` or `todo` test
passes only under `plugins/compozy`, whose tests skip themselves when the `compozy` program is missing. The
owner's delegate chose an early return (2026-12-08), the shape `refused-commit.test.mjs` line 433 already
uses for the same root case with `t.diagnostic`. The roadmap line's `skips itself` is delivered as that
early return: as root the test runs no body and is reported as pass, not skipped.

H25's first line stays as it is:

```js
test('train-head-gate H25 a head whose folder cannot be deleted keeps its registration and its administrative folder', (t) => {
```

and gains, as the first two lines of its body, before `realGit(t);` (the only lines added to the file;
none is removed):

```js
  // A folder of mode 0500 does not stop root from deleting it, so the premise of this test does not hold: the body does not run as root.
  if (process.getuid() === 0) return t.diagnostic('H25 does not hold as root: a folder of mode 0500 does not stop root');
```

`t.diagnostic` prints its message as a TAP comment of the test (`# H25 does not hold as root: ...`) and
returns `undefined`, so the function returns before `realGit(t)`, the `chmod` and every assertion; the
test ends with no failure and is reported `ok`, with no `# SKIP`. For a normal user
`process.getuid() === 0` is false and the body runs as today. The literal `process.getuid() === 0` is the
requirement's; the file runs only on POSIX hosts (it uses real git worktrees and `chmod`), as
`refused-commit.test.mjs` line 433 does with the same call. `python3 scripts/check.py` passes with the
edit.

**H-3 The forced proof (AC-1).** The worktree's `train-head.test.mjs` is never edited for the proof, not
even for a moment. The proof runs on a scratch copy of the working tree, after task 1.1:

1. `S=<scratchpad>/root-tree`; `mkdir -p "$S"`; from the worktree root
   `tar --exclude=./.git -cf - . | tar -xf - -C "$S"` (the test file imports hooks, fixtures and
   `scripts/git-fake.mjs`, so the whole tree is copied).
2. In the copy only, replace `process.getuid() === 0` by `process.getuid() >= 0` on H25's early-return
   line (true for every user); `grep -cF "if (process.getuid() >= 0) return t.diagnostic(" "$S/plugins/openspec/hooks/train-head.test.mjs"`
   prints `1`.
3. From `$S`, under the slot with `env TMPDIR=/var/tmp/devkit-suite`,
   `node --test --test-reporter=tap plugins/openspec/hooks/train-head.test.mjs`; it exits 0.
4. Save, redacted, H25's diagnostic line, its result line and the summary lines (`# tests`, `# pass`,
   `# fail`, `# skipped`) as `proof/forced-skip.txt` with `proof/forced-skip.load`, overwriting the
   earlier forced-skip lines of the `skip` shape, then remove `$S`.

Expected: the diagnostic line `# H25 does not hold as root: a folder of mode 0500 does not stop root`,
the H25 line `ok <n> - train-head-gate H25 a head whose folder cannot be deleted keeps its registration and
its administrative folder` with no `# SKIP`, `# tests 47`, `# pass 47`, `# fail 0` and `# skipped 0`. The
`evidence.md` row reads `pass: H25 ran no body and passed on the forced scratch copy as the plan expects`
with those numbers. This replaces the earlier forced-skip evidence.

**H-4 The note on root (AC-1).** No run as root is possible on this Mac (`requirements.md`, out of scope).
`evidence.md` carries a reasoned note, citing the two runs: as root `process.getuid()` returns `0`, so the
condition is true, the value the forced run of H-3 gave it (the copy changed only the comparison, not the
return or the message); the body then returns before `realGit(t)` and the `chmod`, so no assertion runs and
the test cannot fail. The note names the known limit: as root H25 is reported as pass, not skipped, so a
reader of the summary sees it counted among the passing tests, and only its diagnostic line says it ran
no body. The run of task 1.2 shows the other value, false, running H25's body to a pass.

**H-5 The selection and the risks.** The own file is `plugins/openspec/hooks/train-head.test.mjs` (the
change's own folder is excluded, ADR 0036 decision 2). Read from `selectTests` of `scripts/test-suite.mjs`
at the plan base: the test file selects itself (rule S1) and the five scanners of the map (rule S8:
`git-seam`, `guard`, `test-suite`, `test-tmp`, `unnumbered-adr-citations`), the same files in the direct
tier (ADR 0037 decision 5) and the full one. In this one-phase plan the phase's gate is the evidence gate,
`node scripts/test-suite.mjs --own-files`; the direct tier runs once before it (task 1.6); each is its own
`pass` row in `evidence.md` (ADR 0036 decision 4), its summary copying the run's `selected` and `suite:`
lines. Grep at the plan base: no file other than `train-head.test.mjs` names `H25` or a
`train-head-gate H2` test, so no other test pins the changed lines.

| Risk | P × I | Mitigation |
|---|---|---|
| A merge of the base moves or rewrites H25's first lines | LOW × LOW | task 1.7 merges right before the evidence gate; H-1 corrects the plan in the same commit and task 1.1's checks run again |
| The forced copy's mutation misses the line, so the run proves nothing | LOW × MEDIUM | step 2 of H-3 checks the mutated line by `grep -cF`; a miss stops the task, and the expected `# pass 47` with the diagnostic line shows the forced return ran |
| As root H25 counts as a pass, so a summary hides that it ran no body | LOW × LOW | the diagnostic line names it in the run's output; H-4's note names the limit; ADR 0026 leaves no skipped-test shape here |
| A proof leaks a home or scratch path into the public repository | LOW × MEDIUM | only extracted lines are saved, redacted; task 1.5 greps every proof file for the home path |
| The bare `node --test` runs leave files in `/var/tmp/devkit-suite` | MEDIUM × LOW | the folder is outside the repository; no check reads it, and the suite gates use their own run root |

## 1. H25 runs no body as root (one phase)

- [x] 1.1 Add the two lines of H-2 as the first lines of H25's body in `plugins/openspec/hooks/train-head.test.mjs`, H25's first line unchanged, with no other edit (AC-1, AC-2, AC-3); check: `grep -cF "if (process.getuid() === 0) return t.diagnostic('H25 does not hold as root: a folder of mode 0500 does not stop root');" plugins/openspec/hooks/train-head.test.mjs` prints `1`, and `git diff --numstat origin/main -- plugins/openspec/hooks/train-head.test.mjs` prints `2`, `0` and the path.
- [x] 1.2 Conductor: the real run as this Mac's normal user, under the slot with `env TMPDIR=/var/tmp/devkit-suite`: `node --test --test-reporter=tap plugins/openspec/hooks/train-head.test.mjs` (H-2; AC-2, AC-3); check: it exits 0; the H25 line reads `ok <n> - train-head-gate H25 a head whose folder cannot be deleted keeps its registration and its administrative folder` with no `# SKIP`; the summary reads `# fail 0` and `# skipped 0`; those lines and `id -u`'s output (not `0`) saved, redacted, as `proof/normal-user.txt` with `proof/normal-user.load`, its own `pass` row in `evidence.md`.
- [x] 1.3 Conductor: the forced proof of H-3 on a scratch copy of the working tree (AC-1); check: `proof/forced-skip.txt` shows the diagnostic line `# H25 does not hold as root: a folder of mode 0500 does not stop root`, the H25 line `ok <n> - train-head-gate H25 ...` with no `# SKIP`, `# tests 47`, `# pass 47`, `# fail 0` and `# skipped 0`; the scratch copy is removed; the worktree file still passes task 1.1's `grep -cF`; the `evidence.md` row reads `pass: H25 ran no body and passed on the forced scratch copy as the plan expects` with its numbers.
- [x] 1.4 Conductor: the reasoned note on root of H-4 in `evidence.md`, citing `proof/forced-skip.txt` and `proof/normal-user.txt` (AC-1); check: `evidence.md` holds the note, naming `process.getuid()`, the diagnostic message, the return before `realGit(t)` and the `chmod` (so no assertion runs and the test cannot fail), the known limit that root reports H25 as pass, not skipped, and both proof files.
- [x] 1.5 The scope check (AC-2, AC-3); check: `git diff --name-only origin/main` and `git status --short --untracked-files=all` list no path outside `plugins/openspec/hooks/train-head.test.mjs` and `openspec/changes/train-head-h25-root-skip/`; `git diff --quiet origin/main -- scripts/test-map.json plugins/openspec/hooks/train-head.mjs` exits 0; `git diff -U0 origin/main -- plugins/openspec/hooks/train-head.test.mjs` shows two added lines and no removed line, the comment and the early return of H-2, right after H25's first line; `grep -rc "$HOME" openspec/changes/train-head-h25-root-skip/proof/` prints `0` for every file.
- [x] 1.6 Conductor: the direct tier (H-5; AC-3): run `node scripts/test-suite.mjs --own-files --direct` under the slot with `env TMPDIR=/var/tmp/ds`; check: it passes, its `tier: direct`, `selected` and `suite:` lines saved as `proof/gate-1-own-files-direct.txt` with `proof/gate-1-own-files-direct.load`, its own `pass` row in `evidence.md`.
- [x] 1.7 Conductor: right before the evidence gate, merge `origin/main` again when it moved since the plan base, correcting `proposal.md` and `tasks.md` in the same commit as H-1 states; if the merge brought a change to an own file, run tasks 1.1, 1.2 and 1.6 again (outputs replaced); check: `git merge-base --is-ancestor origin/main HEAD` exits 0.
- [x] 1.8 Gate: `node scripts/test-suite.mjs --own-files && python3 scripts/check.py && openspec validate train-head-h25-root-skip --type change --strict` green, run under the slot with `env TMPDIR=/var/tmp/ds` (AC-3); the selective part's `selected` and `suite:` lines saved as `proof/gate-1-own-files.txt` with `proof/gate-1-own-files.load`, its own `pass` row in `evidence.md`.

## Workflow follow-up

- No real run of a stage agent: the change adds an early return for root to one test, not what an agent writes, and
  no plan rule reacts to an agent's failure (CLAUDE.md's real-run rules do not apply).
- `train-head-gate H11 an error after the command ran leaves the command's output in --output` relies on
  `chmod 500` too and is out of this change's scope; a later roadmap line can give it the same early return.
- Archive the change after the review bench approves and the train merges it.
