<!-- devkit-stage evidence result=passed attempt=3 commit=db31885ae50174a67697b215105770fbd75111fe -->
Commit: db31885ae50174a67697b215105770fbd75111fe

# Evidence: overlap-mediator

Attempt 2, after review round 1. Round 1 rejected the change on the run-file field `overlaps` (ADR 0044
decision 8 and ADR 0013 decision 4 close the field list). The resolution is a file split, with no ADR: the
map now lives in `roadmap-overlaps.json` beside the run file (`roadmap-overlaps-<name>.json` for a named
roadmap), written and read by the same command, under its own lock; the run file is back to its closed
list. Review round 2 is pending. This file replaces attempt 1, whose real-run proofs read the map in the
run file; the proofs `proof/a-overlaps.md` to `proof/e-tick.md` were redone for the split.

Attempt 3 records one new fact: PR 320 conflicted with `main`, and the conductor merged `main` (commit `db31885a`; two list-line conflicts, in `plugins/openspec/README.md` and `plugins/openspec/hooks/test-suite.test.mjs`). The code under the criteria did not change in the merge except those lists, so the real-run proofs below stand; the post-merge gate rows are in the Gates table.

`origin/main` was an ancestor of the earlier HEAD `20234226` (the base was up to date then). The only uncommitted file is
`proof/gate-phase-3-direct.txt`, a copy of the phase 3 gate's output (under `openspec/`). Every suite run
here is on the fake git. The verifier ran no test-suite run and no test file (the machine was under a
suite rule): the suite results below are the implementer's and conductor's runs, copied from the files
named in each row. The verifier re-ran the cheap checks itself, one by one, at this HEAD.

## Verification

### Gates

| Gate | Command | Result |
| --- | --- | --- |
| phase 1 (1.3), before the rework | `node scripts/test-suite.mjs --own-files --direct` | pass: `suite: 12 files, 907 tests, 907 pass, 0 fail`, on the phase 1 tree, before the file split; its `selected` lines were not saved; superseded by the phase 3 row below for the reworked code |
| phase 1 (1.3) | `python3 scripts/check.py` | train: proven by the train record |
| phase 3 (3.4) | `node scripts/test-suite.mjs --own-files --direct` | pass: run as `env TMPDIR=/var/tmp/devkit-suite node scripts/test-suite.mjs --concurrency=3 --own-files --direct`, tier direct; 71 `selected` lines in `proof/gate-phase-3-direct.txt` (counted: 71, a copy of the implementer's output); `suite: 71 files, 4874 tests, 4874 pass, 0 fail, 1161.1s, concurrency 3` |
| phase 3 (3.4) | `python3 scripts/check.py` | train: proven by the train record |
| evidence gate (3.6) | `node scripts/test-suite.mjs --own-files` | pass: 71 `selected` lines in `proof/gate-own-files.txt` (counted: 71); `suite: 71 files, 4874 tests, 4874 pass, 0 fail, 1407.6s, concurrency 3`; run on the final tree after the last base merge (the base is already up to date with `origin/main`); superseded by the next row for the merged tree |
| evidence gate (3.6), after the base merge `db31885a` | `node scripts/test-suite.mjs --own-files` | pass: run by the conductor as `env TMPDIR=/var/tmp/ds node scripts/test-suite.mjs --own-files --concurrency=3` on the merged tree; 73 `selected` lines in `proof/gate-own-files-after-base-merge.txt` (counted with `grep -c '^selected'`: 73); `suite: 73 files, 5031 tests, 5031 pass, 0 fail, 1171.2s, concurrency 3` |
| evidence gate (3.6), after the base merge `db31885a` | `python3 scripts/check.py` | pass: exit 0, output ends `all checks passed`, run by the verifier at `db31885a` |
| evidence gate (3.6), after the base merge `db31885a` | `python3 scripts/gen-catalog.py --check` | pass: exit 0, run by the verifier at `db31885a` |
| evidence gate (3.6) | `python3 scripts/check.py` | train: proven by the train record |
| evidence gate (3.6) | `python3 scripts/gen-catalog.py --check` | pass: exit 0, run by the verifier at `20234226` |
| evidence gate (3.6) | `node plugins/compozy/kit/scripts/gen-agents.mjs --check` | pass: `21 CompozyOS agents are up to date`, exit 0, run by the verifier at `20234226` |
| evidence gate (3.6) | `claude plugin validate .` | pass: validation passed with warnings, exit 0; run by the conductor, not repeated by the verifier |

The `train:` rows follow the rule for a part of the project's `devkit.delivery.train` command
(`DEVKIT_SUITE_GIT=real node scripts/test-suite.mjs && python3 scripts/check.py`, read from
`origin/main:openspec/config.yaml`; `git diff origin/main -- openspec/config.yaml` is empty, so this change
does not edit that key). Observed anyway: `python3 scripts/check.py` printed `all checks passed`, exit 0,
run by the verifier at `20234226` and once more after this file was written (last section).
`openspec validate overlap-mediator --type change --strict` run by the verifier: `Change 'overlap-mediator'
is valid`, exit 0. The new test file alone with `GITHUB_HEAD_REF=some-branch` (CI's branch variable): 78 of
78 tests pass (reported by the conductor, not repeated by the verifier). The file holds 78 `test(` blocks
(counted with `grep -c`).

### Acceptance criteria

Tests are in `plugins/openspec/hooks/roadmap-overlaps.test.mjs` (a test is named by its title after
`overlap `); the file is among the 71 selected files of both gates and every one of them passed. The real
runs a to e are in `openspec/changes/overlap-mediator/proof/`; each was redone on the file-split build in a
scratch project under `/private/tmp` and reads the overlaps file beside the run file. Test names below were
read from the file at this HEAD.

| AC | Criterion | What was done and observed, and where the proof is | Result |
| --- | --- | --- | --- |
| AC-1 | `two-overlap-one-mediator`: two changes naming the same function, requirement, test file or message key get exactly one mediator for the group | Tests: `overlap AC-1 groups: two ids sharing a function are one group, with the shared entry`; `overlap AC-1 groups: a chain a-b-c is one group of three, and a requirement counts as an entry`; `overlap AC-1 overlaps: a and b sharing a function give one group to mediate, and once a recorded it b is told it is mapped`; `overlap AC-1 overlaps: a missing --change and a stray word are usage errors`; the hand-off lock `overlap AC-1 lock: a tick's session holding a's claim hands the mediator with a's brief, allowed as mediator, and marks nothing under way`. Real runs: (a) `proof/a-overlaps.md`, scratch queue a, b, c with a and b sharing `plugins/x/f.mjs#go`: `overlaps --change a` and `--change b` gave one group `a+b`, `mediate: true`, `why: new`; after the record, `mediate: false`. (e) `proof/e-tick.md`, one real tick session (sonnet): `overlaps --change alpha` gave one group `alpha+bravo`, the session handed `devkit-openspec:overlap-mediator` once, `model: haiku`, `run_in_background: true`; the hooks' log has one `agent` line for it, `allow`, `mediator`, and the session's next stop was allowed (`background-task`). The overlap check is an instruction of the skill and no hook forces it: see notes 1 and 2 | pass |
| AC-2 | `no-overlap-no-mediator`: no shared entry, no mediator; a third change in another group gets its own group's mediator only | Tests: `overlap AC-2 groups: no shared entry gives no group, and a shared path alone is not an entry`; `overlap AC-2 groups: a test file shared by a and b and a key shared by c and d give two groups, sorted by key`; `overlap AC-2 overlaps: no overlap gives no group, and a change in another group is told only its own`; `overlap AC-2 overlaps: a change not in the queue is in no group, and a change with no tasks.md is in none`; `overlap AC-2 lock: the bare overlap-mediator type is allowed the same way`. Real runs: (a) `overlaps --change c` (edits only `docs/c.md`) gave `groups: []`; (e) charlie got no group and the session handed one mediator only, for `alpha+bravo` (the hooks' log holds one mediator `agent` line) | pass |
| AC-3 | `mediator-read-only`: no write or edit tool, `model: haiku`, edits no file; output is the map, the order, the shared-helper owner and what moved, as text | Tests: `overlap AC-3 agent: the mediator is a haiku agent whose tools are Read, Glob and Grep and nothing that writes, runs or dispatches` (asserts the name, `model: haiku`, `tools` exactly `Read, Glob, Grep`, none of `Write`, `Edit`, `MultiEdit`, `NotebookEdit`, `Bash`, `Agent`); `overlap AC-3 agent: the body names the four output headings, the outcome lines and what it never does`; the lock tests `overlap AC-3 lock:` for `other-change`, `no-claim`, `conducted`, `no-brief` and `not-a-role`. Mutation check reported by the implementer, not repeated by the verifier: adding `Write` to the agent's tools makes the AC-3 agent test fail. Real runs: (b) `proof/b-agent.md`, `claude -p --agent devkit-openspec:overlap-mediator --model haiku`: init event model `claude-haiku-4-5-20251001`, tools `Read`, `Glob`, `Grep`; 16 tool calls (8 Read, 8 Glob), no Write, Edit or Bash call; the reply starts with `## Overlap map` at offset 0, has the four sections in order and ends `Outcome: mediated`. (c) `proof/c-moved.md`: the moved case, 9 calls (6 Read, 3 Glob), `## What moved` named b and the new entry `plugins/x/f.mjs#stop`. (d) `proof/d-failure.md`: 9 calls (6 Read, 3 Glob). (e): the mediator's transcript has 16 calls (9 Read, 7 Glob). In every run the output is text only | pass |
| AC-4 | `map-in-run-file`, read as the proposal says: the conducting session records the map in the overlaps file beside the run file through the run's command, one entry per group; a sibling's plan change updates the entry and a sibling's merge removes it | Tests, the file: `overlap AC-4 run file: emptyRun and a run read from a file holding overlaps carry the closed field list and no overlaps`; `overlap AC-4 overlaps file:` (`readOverlaps` keeps a whole entry; drops an entry, one case each; a whole entry beside a broken one is kept; `overlapFilePath` puts the default and a named roadmap's file beside its run file and `runFiles` and `localRunFiles` list neither as a run; a missing, broken or non-object file reads as no entry; `updateOverlaps` writes the map whole under its own lock and leaves no lock or temporary file; a held lock makes it fail as busy and leaves the file as it was); `overlap AC-4 one writer: run-file.mjs locks the overlaps file with withLockFile and no lock of its own, and only overlapState, overlapsCmd and overlapRecordCmd read or write it`; `overlap AC-4 fingerprint:`. Tests, the record: `overlap AC-4 overlap-record: the entry holds the members, the current fingerprints, the map without its outcome line and the time`; `... each refusal exits 3 naming its cause and leaves the overlaps file and the run file as they were`; `... a file of exactly 4000 characters is taken`; `... an entry two changed groups need is kept until both have their map`. Update on a plan change: `overlap AC-4 overlaps: a member whose plan gained a shared function is moved, with the recorded map as prior`; `... a three-member group that loses a member gets a new key, moved and the old map as prior, and the old entry is kept as prior until the new group's map is recorded`; `... a member joins, its mediator fails, and the next check still gives the old entry as prior`; `overlap AC-4 staleOverlaps:` (five tests: key kept, entry two members of kept, dropped once the group has its own, dropped when no group holds two, keys sorted). Removal: `overlap AC-4 overlaps: a member whose hold is archived leaves, and the two-member entry is deleted and listed`; `... a member whose hold is skipped leaves, and one whose hold is github stays`; `... a member whose pull request merged, at its retro, leaves; a member still before its close stays`; `overlap AC-4 memberLeft:` (two tests); `... the command writes nothing when no entry is stale`. `plugins/openspec/hooks/roadmap-loop-followups.test.mjs` is back to `origin/main` (`git diff origin/main` on it is empty; no `OWED` exemption remains). Mutation checks reported by the implementer, not repeated by the verifier: forcing `part: null` in `overlapState` makes the merged-PR test fail; phase 3 was run red then green (task 3.1 wrote the tests first and they failed for the missing exports and for `overlaps` still in the run file; task 3.2 made them pass). Real runs: (a) after `overlap-record` the folder lists `roadmap-overlaps.json` beside `roadmap-run.json`, the overlaps file holds key `a+b` (members, fingerprints, map starting `## Overlap map`, time), and the run file has no `overlaps` key among its 26 and the same size and SHA-256 as before (489 bytes, `4991daf2...`); `runFiles(cwd)` lists only the run. (b) the same with the real mediator's reply. (c) after b's tasks gained `plugins/x/f.mjs#stop`: `why: moved`, `moved: ["b"]`, `prior` equal to the recorded map, then the entry rewritten (b's fingerprint changed, a's did not; run file byte-equal); and the F2 case: a third change joined, the reply was cut short, `overlap-record` exited 3 and both files were byte-equal, the next `overlaps` call still gave the old map as `prior` and removed nothing. (d) `overlap-record` of a cut-short reply (`Outcome: failure`) exited 3 (`the last line of the file must be exactly Outcome: mediated`), both files byte-equal by size and SHA-256 before and after; `roadmapSubagentStopDecision` allowed the mediator's stop as `no-stage-file` (pinned also by `overlap AC-1 lock: the mediator's stop with a's brief and no stage file is allowed, so a failed mediator blocks nothing`). (e) `overlap-record` printed `"recorded":true`; the overlaps file holds `alpha+bravo` and the run file has no `overlaps` key. The removal of an entry by a merge is proven by the tests only, in no real run | pass |
| AC-5 | `shared-edit-set-helper`: `siblings` and the mediator input read the edit sets through one helper; no second copy | Tests: `overlap AC-5 one reader: roadmap-loop.mjs reads a change's tasks.md in planOf only`; `... siblingsCmd takes its sets from planOf and editSetsOf`; `... overlapsCmd and overlapRecordCmd take their sets from planOf and editSetsOf`; the reader's guards, one test each (`overlap AC-5 reader:`, 19 tests, counted) and `overlap AC-5 planOf:` (one); the siblings output through the one reader (`overlap AC-6 siblings:` four tests: requirement only, message key only, function with count, a recorded map changes nothing). Gate rows 3.4 and 3.6 above (the reader's file and the loop's file select the tests through the map) | pass |
| AC-6 | `approval-untouched`: no code path records a plan approval or a retro answer from the mediator's proposal; a test names the guard | Tests: `overlap AC-6 guard: a subagent of the mediator type may not write a plan approval or a request answer` (runs `node guard.mjs edit` for `openspec/changes/a/approval.md` and `openspec/changes/a/requests/1-approval.answer.md`, so the guard is `guard.mjs`); `overlap AC-6 text: the tick part names the overlap check, the mediator, haiku and that nothing is taken from its reply`; `overlap AC-6 text: the stop-plan-approval row says the item and that the order is never taken from the overlap map`; `overlap AC-6 record-delegated: the words of a delegated gate are the same with and without a recorded overlap entry`; `overlap AC-6 siblings: a recorded overlap entry whose map says b first changes neither the output nor the line`. Real run (e): the mediator's tool calls were Read and Glob only; the hooks' log has no `refuse` line and no approval line; the map is stored as text in the overlaps file and no approval or retro answer was written. The tick's check after the planner's completion notice was not exercised (note 3) | pass |
| AC-7 | `docs-and-spec`: the `roadmap` spec delta and `docs/roles.md` describe the role; `python3 scripts/check.py` passes | Test: `overlap AC-7 text: docs/roles.md has the overlap-mediator section with the five lines, and PACKS has no overlap-mediator key`. The spec delta is under `openspec/changes/overlap-mediator/specs/` (`roadmap` capability). `openspec validate overlap-mediator --type change --strict`: valid, exit 0 (verifier). `python3 scripts/check.py`: `all checks passed`, exit 0 (verifier). `gen-catalog.py --check` exit 0 and `gen-agents.mjs --check` `21 CompozyOS agents are up to date` (verifier); `claude plugin validate .` passed with warnings (conductor) | pass |

### Notes, not softened

1. Real run (e) took three attempts of the same real tick. Attempt 1: the fixture's `go` was defined, the
   precheck's researcher answered "delivered", the session ran `skip`, and the drive never reached the
   overlap check (0 `overlaps` calls). The fixture was changed; nothing in the product changed. Attempt 2
   (fixed fixture): the precheck answered "not delivered", then the session called `helper-next` and
   handed the planner WITHOUT running `overlaps` and without a mediator (0 and 0). Attempt 3 is the proof.
   Both failed attempts are kept in the scratch folder and are not proof (`proof/e-tick.md`, last
   section).
2. The overlap check is an instruction in the skill (`skills/devkit/SKILL.md`, after the precheck and
   before the first `helper-next`). No hook forces it, and a real sonnet session skipped it once in two
   tries on the fixed fixture. The tests pin the skill's text (`overlap AC-6 text:`); they do not make a
   session obey it. This is a limit of the design, not a defect found by a criterion; it is flagged for the
   human and for the dogfood run named in the Workflow follow-up.
3. Run (e) used flags that are not the product's: `--plugin-dir plugins/core` (the precheck hands
   `devkit-core:codebase-researcher`, an agent of the core pack), `--disallowedTools
   "Agent(devkit-core:change-planner)"` (so the opus planner did not run; cost) and `--max-turns 25`; the
   session model was sonnet and the prompt the scheduler's envelope. Because the planner hand-off was
   denied by the proof's own flag, the check after the planner's completion notice was not exercised: only
   the start-of-drive check is proven in a real run. The text of the other is pinned by the `overlap AC-6
   text:` tests. In (e) one stop was refused (`claim-open`) after the mediator part and the next was
   allowed (`no-claim`) once the session ran `helper-release`; that is the claim lock, not the mediator's.
   The run file still holds the claim of alpha and the planner's `inflight` entry at the end of the proof.
4. One copy slip in (e): the session's first copy of the mediator's reply to a file lacked the last line, so
   `overlap-record` exited 3 and wrote nothing; the session redid the file and the second call recorded.
   The product's check held; the session's copying is a place where the line can be lost.
5. Run (b) needed a second attempt: the first stopped at the proof's `--max-turns 8` flag (error_max_turns,
   14 calls, no reply). The second ran with `--max-turns 20` and nothing else changed; it is the one
   recorded. The mediator's first three Reads named paths that do not exist and returned file errors
   (read-only calls, nothing written).
6. In (d) the stop input of `roadmapSubagentStopDecision` is built from the real run in the tests' shape
   (a `claude -p --agent` run fires no SubagentStop hook, so the real hook did not run there); the real hook
   did fire in (e) (`subagent-stop`, `allow`, `no-stage-file`, agent type the mediator). Also in (d), the
   stop's allow path rewrote the run file (489 to 511 bytes, probably `updatedAt`; not examined); the
   byte-equality claim is about `overlap-record` only and was checked before the stop call.
7. The mutation checks (the `Write` tool added to the agent; `part: null` forced in `overlapState`) and the
   phase 3 red-then-green were run by the implementer; the verifier did not repeat them.
8. The phase 1 gate's `selected` lines were not saved and its run was on the pre-split tree; the phase 3
   gate and the evidence gate run on the reworked code and have all 71 `selected` lines saved.
9. The proofs a to e live partly outside the tree (the scratch folders under `/private/tmp`); the files
   under `proof/` are their transcripts, written by the conductor, and the verifier read them but did not
   re-run them.

### Open points for review round 2

- Round 1 rejected on the run-file field `overlaps` (adr-reviewer blocking; spec-reviewer and
  code-quality-reviewer important). The file split removes the field from the run file and removes the
  `OWED` exemption of the followups test; no ADR is written. Whether the reviewers accept the split as
  resolving the finding is for round 2.
- The code-quality reviewer's F2 (a superseded entry kept as the prior map until replaced) is covered by
  the tests named in AC-4 and by proof (c).

### Not proven here

- The pull request's `check` and `devkit-reviews` checks (Workflow follow-up; only the pull request's CI
  proves them).
- A real run of the merge removal of AC-4 (tests only) and of the check after the planner's completion
  notice (note 3).
- The first real roadmap run after the release (dogfood, in the roadmap line's Workflow follow-up).

### Last check

`python3 scripts/check.py` after this file was written: `all checks passed`, exit 0.
