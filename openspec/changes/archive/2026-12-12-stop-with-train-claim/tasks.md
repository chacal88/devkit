<!-- devkit-stage tasks result=passed attempt=1 commit=b38aaab6bfe357159904c7c4ab025ca4ba6deb91 -->
# Tasks

Change: `stop-with-train-claim` · Date: 2026-12-12 · Owner: the coordinator, as the owner's delegate · PRD / tech spec: n/a
([proposal.md](proposal.md), [design.md](design.md), [requirements.md](requirements.md), [release.md](release.md)).
Plan base: `5728575d` on `main` (the branch at `b38aaab6`). Script: `devkit-lite`. D-n, S-n, M-n and R-n
are the ids of `design.md`.

The plan files, this `tasks.md` included, are not edited after the plan approval but for ticks: each task's
box is ticked in `tasks.md` when the task is done, the loop reads the ticks here, and a tick does not make
the approval stale, while any other edit of a plan file does. Notes on a task's result go to `evidence.md`
or `proof/`, never onto a task line.

## Working rules

- Work only in this change's own worktree, on branch `stop-with-train-claim`, with absolute paths. The
  implementer makes no design choice: every line, test and sentence is fixed in `design.md` and in the
  delta under `specs/`; a case they do not settle stops the task and goes to the coordinator.
- Edited outside this change's folder: `plugins/openspec/hooks/roadmap-loop.mjs` (D-1, D-2),
  `plugins/openspec/hooks/roadmap-loop-sessions.test.mjs` and
  `plugins/openspec/hooks/roadmap-loop-conductor.test.mjs` (D-4), `docs/openspec-flow.md` (D-3). Not
  edited: `scripts/test-map.json` (no test file is added or moved), the canonical specs (the archive
  applies the delta), every ADR, skill, agent and other hook or test.
- No task bumps a version, edits a `CHANGELOG.md` line or a CI pin, or numbers an ADR: `release.md`
  carries the release (`devkit-openspec: patch`, ADR 0034).
- A task whose check runs a test file starts with `Conductor:`: the conducting session runs it, never the
  implementer. Before every suite run the conductor checks that `/var/tmp/devkit-suite/whole-suite.lock`
  does not exist, sends `SLOT?` to the coordinator and waits for the machine's slot; it runs the files
  through `node scripts/test-suite.mjs <file> ...`, never bare `node --test`, never the whole suite, with
  `env TMPDIR=/var/tmp/ds` before the command (after `mkdir -p /var/tmp/ds`) and `--concurrency=3` right
  after `scripts/test-suite.mjs`, as a background command of the tool, never with a shell `&`. The
  commands below are written without the prefix and the flag; the `evidence.md` row keeps the command as
  written here and names both in its result column.
- A file saved under `openspec/changes/stop-with-train-claim/proof/` keeps the extracted lines only: its
  first line `# <command> at <git rev-parse HEAD>`, then the failing tests' names, the `selected` lines and
  the `suite:` line, as the task says, and its last line `# exit <code>`; never the raw log, and every home
  path written `$HOME` (`grep -rlF "$HOME" openspec/changes/stop-with-train-claim/proof/` prints nothing).
- A check that greps for the change's test names counts the names of D-4, which all hold
  `stop-with-train-claim`; no other test of the two files holds that text at the base
  (`grep -c "stop-with-train-claim" plugins/openspec/hooks/roadmap-loop-sessions.test.mjs plugins/openspec/hooks/roadmap-loop-conductor.test.mjs`
  prints `0` for each file at `5728575d`).

## Test table

One row per variant of each acceptance criterion.

| AC | Variant | Covered by |
|---|---|---|
| AC-1 | the stop is allowed at once | S1 (`['allow', 'stopping']`), S11 (the hook exits 0) |
| AC-1 | the default run file then holds `train.claim: null` | S1, S11 |
| AC-1 | `train.hold` unchanged: no hold | S1 (`hold: null` kept) |
| AC-1 | `train.hold` unchanged: a `github` wait | S2 |
| AC-1 | `train.hold` unchanged: an `owner` wait | S2 |
| AC-2 | `trainReady` is true after the stop, before the idle bound | S3 (false before the stop with a fresh heartbeat, true after) |
| AC-3 | another session's train claim is left as it was | S4 (the file byte-identical) |
| AC-4 | with a background task the stop is allowed | S5 (first stop) |
| AC-4 | and the claim is kept | S5 (the file unchanged; the next stop with none releases it) |
| AC-5 | a run file that cannot be written (locked) | S6 |
| AC-5 | a run file that cannot be read | S7 |
| AC-6 | the scenario "The stopping run's typed session holding the train" says the claim is released | the delta `specs/coordination-locks/spec.md`; task 1.9 (`openspec validate`) |
| AC-6 | no other stop behaviour changes: an item's session of a stopping run | S9 (a); the T-34 tests, unchanged (task 1.6) |
| AC-6 | no other stop behaviour changes: a typed session of a run not stopping | S9 (b); T-34 at line 1121, unchanged (task 1.6) |
| AC-6 | no other stop behaviour changes: a stopping typed session that holds no claim writes no file | S8 |
| AC-6 | no tick behaviour changes: a tick's session of a stopping run holding the train claim | S10; the conductor tests at lines 1894, 1914 and 1934, unchanged (task 1.6) |
| AC-6 | no hand-off behaviour changes | no line of `roadmapAgentDecision` or `roadmapSubagentStopDecision` is edited (task 1.3 check); their tests in the two files stay green (task 1.6) |

S2 asserts both of its holds, S5 both of its stops, S9 both of its sessions.

| AC | Tasks |
|---|---|
| AC-1 | 1.1, 1.3, 1.5, 1.6, 1.7, 1.11 |
| AC-2 | 1.1, 1.3, 1.5, 1.6, 1.11 |
| AC-3 | 1.1, 1.3, 1.6, 1.7, 1.11 |
| AC-4 | 1.1, 1.3, 1.5, 1.6, 1.7, 1.11 |
| AC-5 | 1.1, 1.3, 1.6, 1.11 |
| AC-6 | 1.1, 1.2, 1.3, 1.4, 1.6, 1.9, 1.11 |

## 1. The release on stop (phase 1, the only phase)

- [x] 1.1 Write S1 to S9 and S11 of D-4 in `plugins/openspec/hooks/roadmap-loop-sessions.test.mjs`, right after the T-34 stop tests: T-42 (line 1146) is replaced by S1 under its new name, and the imports of D-4 are added (`lkHook`, `lkStopInput`, `lkSandbox` from `./roadmap-loop-fixtures.mjs`, `runLockPath` from `./run-file.mjs`). S4, S6, S7, S8 and S9 are already green at the base; S1, S2, S3, S5 and S11 are red there. Check: `grep -c "stop-with-train-claim" plugins/openspec/hooks/roadmap-loop-sessions.test.mjs` prints `10` (the ten test names; the text is written in no comment), `grep -c "sessions T-42 stop: the typed session of a stopping items run that holds the live train claim with no train hold is allowed at once'" plugins/openspec/hooks/roadmap-loop-sessions.test.mjs` prints `0`, and `node --check plugins/openspec/hooks/roadmap-loop-sessions.test.mjs` exits 0 (AC-1 to AC-6).
- [x] 1.2 Write S10 of D-4 in `plugins/openspec/hooks/roadmap-loop-conductor.test.mjs`, right after the test at line 1914; it is already green at the base. Check: `grep -c "stop-with-train-claim" plugins/openspec/hooks/roadmap-loop-conductor.test.mjs` prints `1` and `node --check plugins/openspec/hooks/roadmap-loop-conductor.test.mjs` exits 0 (AC-6).
- [x] 1.3 Conductor: the red run, after 1.1 and 1.2 and before 1.4, under the slot as the working rules say: `node scripts/test-suite.mjs plugins/openspec/hooks/roadmap-loop-sessions.test.mjs plugins/openspec/hooks/roadmap-loop-conductor.test.mjs`. Check: it exits 1; the failing tests are exactly S1, S2, S3, S5 and S11 by name, `roadmap-loop-conductor.test.mjs` passes, and `git diff --stat -- plugins/openspec/hooks/roadmap-loop.mjs` prints nothing (no line of the hook edited yet, so no line of `roadmapAgentDecision` or `roadmapSubagentStopDecision` either). Saved as `proof/red.txt` (the first line, the five failing names, the `suite:` line, `# exit 1`); its `evidence.md` row reads "pass: red on the base as the plan expects" with those numbers (AC-1 to AC-6).
- [x] 1.4 Add `releaseTrainClaimOnStop` (D-1) right after `trainStop` in `plugins/openspec/hooks/roadmap-loop.mjs`, and call it in the RS1 branch of `roadmapStopDecision` before `return allow('stopping');` (D-2). Check: `node --check plugins/openspec/hooks/roadmap-loop.mjs` exits 0; `grep -c "releaseTrainClaimOnStop" plugins/openspec/hooks/roadmap-loop.mjs` prints `2` (the definition and the one call; no comment names it); `git diff -U0 -- plugins/openspec/hooks/roadmap-loop.mjs` shows changed lines only between `function trainStop` and the end of the RS1 branch (AC-1 to AC-6).
- [x] 1.5 Append the sentence of D-3 to the **Stopping.** paragraph of `docs/openspec-flow.md` (line 335). Check: `grep -c "releases it when it stops with nothing in its background, keeping the train's hold" docs/openspec-flow.md` prints `1`, and `git diff --numstat -- docs/openspec-flow.md` prints one line whose counts are 1 added and 1 deleted (the paragraph is one line) (AC-1, AC-2, AC-4).
- [x] 1.6 Conductor: the green run, after 1.4, under the slot: `node scripts/test-suite.mjs plugins/openspec/hooks/roadmap-loop-sessions.test.mjs plugins/openspec/hooks/roadmap-loop-conductor.test.mjs`. Check: it exits 0, S1 to S11 among the passing tests, and no test of either file fails (the T-34 tests and the conductor tests at lines 1859, 1894, 1914 and 1934 included). Saved as `proof/green.txt` (the first line, the eleven names of D-4, the `suite:` line, `# exit 0`) (AC-1 to AC-6).
- [x] 1.7 Conductor: the mutations M1, M2 and M3 of D-5, one at a time, under the slot, each a scratch edit of `releaseTrainClaimOnStop` with the literal replacement of D-5, run with `node scripts/test-suite.mjs plugins/openspec/hooks/roadmap-loop-sessions.test.mjs`, then reverted. Check: M1 fails S4, M2 fails S5, M3 fails S2 (each run exits 1 naming that test); after the last revert `grep -c "run.train?.claim?.session === input.session_id" plugins/openspec/hooks/roadmap-loop.mjs` prints `1`, `grep -c "if (hasTasks(input.background_tasks)) return;" plugins/openspec/hooks/roadmap-loop.mjs` prints `1` and `grep -c "hold: run.train.hold" plugins/openspec/hooks/roadmap-loop.mjs` prints `1`. Saved as `proof/mutations.txt` (per mutation: its id, its literal edit, the failing test's name, the `suite:` line, its exit code; then `# exit 0` for the revert check) (AC-1, AC-3, AC-4).
- [x] 1.8 Conductor: right before the evidence gate, merge `origin/main` when it moved since the plan base, correcting `proposal.md`, `design.md` and `tasks.md` in the same commit when the merge supersedes a claim they make (a moved line, a renamed helper); when the merge brought a change to one of the four files this change edits, or to `plugins/openspec/hooks/run-file.mjs`, `plugins/openspec/hooks/change-loop.mjs` or `plugins/openspec/hooks/roadmap-loop-fixtures.mjs`, run task 1.6 again. Check: `git merge-base --is-ancestor origin/main HEAD` exits 0.
- [x] 1.9 Conductor: `openspec validate stop-with-train-claim --type change --strict` and `openspec validate --specs --strict`, after 1.8, each on its own (no test run, no slot). Check: each exits 0, and the second prints no `[WARNING]` line (AC-6).
- [x] 1.10 Gate: `python3 scripts/check.py` prints `all checks passed` and exits 0, after 1.8; its own `pass` row in `evidence.md` (exit criterion of `proposal.md`).
- [x] 1.11 Gate: `node scripts/test-suite.mjs --own-files` green, under the slot as the working rules say, after 1.8: the evidence gate, the change's one selective gate. The two test files of D-4 among the `selected` lines. Saved as `proof/gate-own-files.txt` (the first line, the `selected` lines, the `suite:` line, `# exit 0`); its own `pass` row in `evidence.md` with those lines; made again after any later merge of the base that stales the evidence (AC-1 to AC-6).

## Workflow follow-up

- The pr-verifier writes `evidence.md` from `proof/` and the rows above; then `review-change` runs the
  review bench, and the change boards the delivery train.
- At the archive, `openspec archive` applies the delta to `openspec/specs/coordination-locks/spec.md`;
  the roadmap line in `openspec/roadmaps/coordinator.md` is ticked by the archive.
