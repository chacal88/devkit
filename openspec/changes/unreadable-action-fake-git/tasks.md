<!-- devkit-stage tasks result=passed attempt=1 commit=417c464190695a5758e37f4a7a22bb07e1eadb7f -->
# Tasks

Change: `unreadable-action-fake-git` · Date: 2026-12-12 · Owner: Kaue (chacal88) · PRD / tech spec: n/a
([proposal.md](proposal.md), [requirements.md](requirements.md) attempt 1, [release.md](release.md)).
Plan base: the branch at `417c4641` on `main` `5728575d`; `origin/main` as last fetched is `5728575d`.
Script: `devkit-lite` (no `design.md`: the how is below, H-1 to H-4). One phase.

The plan files, this `tasks.md` included, are not edited after the plan approval but for ticks: each task's
box is ticked in `tasks.md` when the task is done, the loop reads the ticks here, and a tick does not make
the approval stale, while any other edit of a plan file does. Notes on a task's result go to `evidence.md`
or `proof/`, never onto a task line.

Work only in this change's worktree, on its branch. The implementer makes no design choice: the one edit is
fixed below (H-2). Not edited: any production file under `plugins/` or `scripts/`, `scripts/test-map.json`,
every other test of `roadmap-named.test.mjs` (the sibling `roadmap-named-split` will split that file) and
every other test file, hook, skill, agent, document, ADR and `openspec/specs/`. No task bumps a version, edits
a `CHANGELOG.md` line or a CI pin, or writes an ADR: `release.md` carries the release (ADR 0034 decision 2).

**How every test run is made.** Every task whose check runs a test is the conducting session's
(`Conductor:`), never the implementer's, and runs only on the machine slot the coordinator hands out. Before
each run check `pgrep -fa "[s]cripts/test-suite.mjs"` and the whole-suite lock: while another suite run holds
them, start nothing. Each run is one `env` command with a plain redirect, as a background command of the
tool, never with a shell `&`, after `mkdir -p /var/tmp/ds`, in the form
`env TMPDIR=/var/tmp/ds [DEVKIT_SUITE_GIT=real] node scripts/test-suite.mjs <arguments> --concurrency=3`
(`TMPDIR` of at most 12 bytes, since the own-files gate selects `test-suite.test.mjs`, `CONTRIBUTING.md`).
A gate's command is written below without the `env` prefix and `--concurrency=3`; the `evidence.md` row
copies the gate's literal command and names the prefix and the flag in its result column. Record
`sysctl -n vm.loadavg` as the first line of each proof file. Save under
`openspec/changes/unreadable-action-fake-git/proof/` only the lines each task names (the test's result line,
the `ℹ tests`, `ℹ pass` and `ℹ fail` lines, the `selected` lines, the `suite:` line and an `# exit <n>`
line), never the raw log, with every home path replaced by `~`. End every task with `git status --short`.

| Id | Variant | Proof | Tasks |
|---|---|---|---|
| AC-1 | the test holds no `realGit` call and keeps its name and assertions | the `grep` and `git diff` checks of task 1.1 | 1.1, 1.5 |
| AC-1 | it passes on the default git of the suite (the fake) | the real run of the test alone, `DEVKIT_SUITE_GIT` unset (H-3) | 1.2 |
| AC-1 | it passes with `DEVKIT_SUITE_GIT=real` | the real run of the test alone with the switch (H-3) | 1.3 |
| AC-2 | on the fake, the test fails when `.openspec.yaml` stays a readable file | the scratch mutation of H-4, run on the fake, red, then restored by Edit and checked | 1.4 |

## The how

**H-1 The base.** The plan base is `origin/main` at `5728575d` plus the open commit `417c4641`. Task 1.6
merges `origin/main` again right before the evidence gate when it moved. If a merge moves or rewrites this
test, or `roadmap-named-split` has split the file, the same merge commit corrects `proposal.md` and `tasks.md`
to the new path and lines (CLAUDE.md, the base-merge rules; `openspec/config.yaml`, Base renames), and tasks
1.1 to 1.4 run again on the new text, their proof files replaced.

**H-2 The edit (`plugins/openspec/hooks/roadmap-named.test.mjs`, the test opens at line 1296 at the plan
base).**

- Invariant: a named roadmap's change takes its state from that roadmap's own run file and its own action,
  and a change the board cannot read stays under "Outside the roadmap" while the board still prints (the
  invariant comment at line 1252). The change does not alter it, nor the fixture (a directory named
  `.openspec.yaml`, which fails a read with `EISDIR` for any uid) nor the four assertions.
- Layer: `roadmap-loop.mjs#collectRoadmap` (otherRuns, otherActions) and `#boardRows`, through `status`.
  Only the git under it changes: the file's fake (`fakeGitFile()`, line 26) by default, real git with
  `DEVKIT_SUITE_GIT=real` (ADR 0041 decisions 3 and 4). The test is not of the real layer (decision 5): it
  reads no repository for real, and the fake holds its state, as the probe of
  `criteria-reader-shapes-and-root-fixture` showed.
- Suite: `plugins/openspec/hooks/roadmap-named.test.mjs`, in a process of its own, under `slow` in
  `scripts/test-map.json`. No file is added or moved, so the map is not edited.

The test's first line becomes (the parameter `t` dropped):

```js
test('round-29 AC-4 an alpha change whose action cannot be read stays under "Outside the roadmap" and the board still prints', () => {
```

and its next line, `realGit(t); // R-unreadable: .openspec.yaml is a directory; the fake gives the same
outcome (run once on it without this line: the four assertions pass)`, is removed. Nothing else in the file
changes; the `realGit` import of line 23 stays for the three tests that still call it (lines 1422, 1428 and
1434 at the plan base). Recomputed from the planned diff: `git diff --numstat` gives 1 line added and 2
removed; `grep -c "realGit(t)"` on the file goes from 4 to 3.

**H-3 The runs on both gits (AC-1).** The test alone, by its file and a name pattern:
`node scripts/test-suite.mjs plugins/openspec/hooks/roadmap-named.test.mjs --test-name-pattern="action cannot be read"`,
once with `DEVKIT_SUITE_GIT` unset (the fake) and once with `DEVKIT_SUITE_GIT=real`. With a file argument a
pattern that matches no test fails the run and names the file, so a pass shows the test ran. These are task
checks, not gates, so the config's rule for name-selecting gates (no file argument) does not apply; if the
file is split first, H-1 moves the path. Expected each time: the test's `✔` line, `ℹ tests 1`, `ℹ pass 1`,
`ℹ fail 0`, `suite: 1 files, 1 tests, 1 pass, 0 fail, ...` and exit 0.

**H-4 The scratch mutation (AC-2).** On the edited worktree file, after task 1.1, the conducting session
removes by Edit the two fixture lines of the test, `unlinkSync(join(root, 'openspec/changes/a1/.openspec.yaml'));`
and the `mkdirSync(join(root, 'openspec/changes/a1/.openspec.yaml')); // a directory where ...` line after it,
so the `.openspec.yaml` that `addOpen` wrote stays a readable file. It runs the H-3 command on the fake
(`DEVKIT_SUITE_GIT` unset); the run must fail: the test's `✖` line, `ℹ fail 1`, a `suite:` line with
`1 fail` and a non-zero exit. It then puts the two lines back by Edit, byte for byte, never by
`git checkout` or any other destructive Git, and checks the restore with task 1.1's checks. The `evidence.md`
row reads `pass: red on the fake with a readable .openspec.yaml as the plan expects`, with the numbers.

Selection and risks. The own file is `plugins/openspec/hooks/roadmap-named.test.mjs` (the change's own folder
is excluded, ADR 0036 decision 2). Read from `selectTests` of `scripts/test-suite.mjs` at the plan base: the
test file selects itself (rule S1) and the six scanners of the map (rule S8: `git-seam`, `guard`,
`test-map-documents`, `test-suite`, `test-tmp`, `unnumbered-adr-citations`), seven files; the row copies the
run's own `selected` lines. This plan has one selective gate, the evidence gate
`node scripts/test-suite.mjs --own-files` (ADR 0036 decision 4: its own `pass` row), plus
`python3 scripts/check.py`, each its own gate task.

| Risk | P × I | Mitigation |
|---|---|---|
| The restore of H-4 leaves the file different from task 1.1's edit | LOW × MEDIUM | task 1.4 runs task 1.1's checks after the restore; a mismatch stops the task before any gate |
| `roadmap-named-split` merges first and moves the test | MEDIUM × LOW | H-1: the merge commit moves the plan's paths and tasks 1.1 to 1.4 run again on the new file |
| The fake answers a git form differently from real git under load or a later fake change | LOW × LOW | task 1.3 runs the same test on real git; the train runs the whole suite with `DEVKIT_SUITE_GIT=real` |
| A proof leaks a home path into the public repository | LOW × MEDIUM | only extracted lines are saved, redacted; task 1.5 greps every proof file |

## 1. The unreadable-action test runs on the fake git (one phase)

- [x] 1.1 Make the edit of H-2 in `plugins/openspec/hooks/roadmap-named.test.mjs`, nothing else (AC-1); check: `grep -cF "action cannot be read stays under \"Outside the roadmap\" and the board still prints', () => {" plugins/openspec/hooks/roadmap-named.test.mjs` prints `1`, `grep -c "R-unreadable" plugins/openspec/hooks/roadmap-named.test.mjs` prints `0`, `grep -c "realGit(t)" plugins/openspec/hooks/roadmap-named.test.mjs` prints `3`, and `git diff --numstat origin/main -- plugins/openspec/hooks/roadmap-named.test.mjs` prints `1`, `2` and the path.
- [x] 1.2 Conductor: run the test alone on the fake, the H-3 command with `DEVKIT_SUITE_GIT` unset (AC-1); check: it exits 0 with the expected lines of H-3, saved as `proof/fake-run.txt`, its own `pass` row in `evidence.md`.
- [x] 1.3 Conductor: run the test alone on real git, the H-3 command with `DEVKIT_SUITE_GIT=real` (AC-1); check: it exits 0 with the expected lines of H-3, saved as `proof/real-run.txt`, its own `pass` row in `evidence.md`.
- [x] 1.4 Conductor: the scratch mutation of H-4 on the fake, then the restore by Edit (AC-2); check: the mutated run fails as H-4 expects, its lines saved as `proof/mutation-readable.txt` with the two removed lines named in a comment line; after the restore every check of task 1.1 holds again; the `evidence.md` row reads as H-4 states.
- [x] 1.5 The scope check (AC-1); check: `git diff --name-only origin/main` and `git status --short --untracked-files=all` list no path outside `plugins/openspec/hooks/roadmap-named.test.mjs` and `openspec/changes/unreadable-action-fake-git/`; `git diff --quiet origin/main -- scripts/test-map.json` exits 0; `grep -rlE "/(Users|home)/" openspec/changes/unreadable-action-fake-git/proof/` prints nothing.
- [x] 1.6 Conductor: right before the evidence gate, merge `origin/main` again when it moved since the plan base, correcting `proposal.md` and `tasks.md` in the same commit as H-1 states; if the merge brought a change to the own file, run tasks 1.1 to 1.4 again (outputs replaced); check: `git merge-base --is-ancestor origin/main HEAD` exits 0.
- [x] 1.7 Gate: `node scripts/test-suite.mjs --own-files` green, run as `env TMPDIR=/var/tmp/ds node scripts/test-suite.mjs --own-files --concurrency=3` on the coordinator's slot (AC-1, AC-2); its first line, `selected` lines, `suite:` line and exit line saved as `proof/gate-own-files.txt`, its own `pass` row in `evidence.md`.
- [x] 1.8 Gate: `python3 scripts/check.py` prints `all checks passed` and exits 0; its own `pass` row in `evidence.md`.
- [x] 1.9 Validate the plan; check: `openspec validate unreadable-action-fake-git --type change --strict` exits 0.

## Workflow follow-up

- No real run of a stage agent: the change drops one line of one test, not what an agent writes, and no plan
  rule reacts to an agent's failure (CLAUDE.md's real-run rules do not apply).
- No CI-only criterion: both criteria are proven by the local runs above; the train's whole-suite run on real
  git runs this test again.
- Archive the change after the review bench approves and the train merges it.
