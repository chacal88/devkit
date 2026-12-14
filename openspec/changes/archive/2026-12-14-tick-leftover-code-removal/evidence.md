<!-- devkit-stage evidence result=passed attempt=4 commit=7be8a113761085d8817ac93d837c51c25113fdd2 -->
Commit: 7be8a113761085d8817ac93d837c51c25113fdd2

# Evidence

Change: `tick-leftover-code-removal` · Script: `devkit-lite`

## Verification

The pr-verifier ran no test file and no suite. Every test run below is the conducting session's, read from `proof/`. The pr-verifier ran `git` and `grep`, `python3 scripts/check.py`, `openspec validate`, `gen-catalog.py --check`, `gen-agents.mjs --check`, `claude plugin validate .` and two short read-only scripts of its own (test titles against `origin/main`, and the main specs with this change's deltas applied).

**The evidence gate ran at this commit**, after the last merge of `origin/main` in the branch (`1ab51237`; here `git merge-base HEAD origin/main` equals `origin/main`, `b95450bf`, with nothing fetched). Its output is `proof/gate.txt`.

The same gate was red before, at `f42a1a2f`: 97 files, 6173 tests, 6168 pass, 1 fail (`proof/gate-red-f42a1a2f.txt`). The failure was `test-map-document-keys` T-10, because `docs/coordination-design.md` had become read by a fast test. `7be8a113` added the keys to `scripts/test-map.json` and removed the exclusion from `test-map-documents.test.mjs` (read in the commit's diff).

### Review round 1

The verdict files under `reviews/` are of `f4cde704`: security approved; adr, architecture, code-quality, spec and test-coverage rejected. No verdict file is of this commit. The fixes are `8cf510d4`: among them, an end now writes `task: null` again (`run-file.mjs#endRun` and `readConductor`), for a session on the previous plugin, and the spec deltas, the drive text of the skill and `docs/openspec-flow.md` changed. `proof/review-1-red.txt` records seven source mutations, each turning its named test red; `proof/review-1-tests.txt` records seven touched test files run alone, each with 0 failures. The plan was approved again after that. `origin/main` was then merged twice (`32734816`, `1ab51237`), and `f42a1a2f` changed one assertion of `roadmap-loop-upfront-board.test.mjs` that pinned the old merge-base wording. The conducting session reports that it then ran the 28 touched test files one by one; no proof file records that run, so nothing here rests on it (the gate above is the proof).

The `claude -p` cases, P1 to P5 and the per-task runs below were made before review round 1 and those merges, and were not made again.

### Gates

| Gate | Command | Result |
|---|---|---|
| 1.6 phase 1 | `env TMPDIR=/var/tmp/tr node scripts/test-suite.mjs --own-files --direct --concurrency=3` | pass: `suite: 28 files, 2016 tests, 2016 pass, 0 fail, 652.4s, concurrency 3`; the 28 `selected` lines are in `proof/gate-1.txt` |
| 2.9 phase 2 | `env TMPDIR=/var/tmp/tr node scripts/test-suite.mjs --own-files --direct --concurrency=3` | pass: `selected the whole suite: no entry of scripts/test-map.json covers plugins/openspec/hooks/tick-gate.mjs (deleted, ...)`; `suite: 109 files, 6357 tests, 6353 pass, 0 fail, 1712.4s, concurrency 3` (`proof/gate-2.txt`) |
| 3.12 evidence gate | `env TMPDIR=/var/tmp/tr node scripts/test-suite.mjs --own-files --concurrency=3` | pass: run as `env TMPDIR=/var/tmp/d node scripts/test-suite.mjs --own-files --concurrency=3` (see Deviations), exit 0, at `7be8a113`: `suite: 97 files, 6173 tests, 6169 pass, 0 fail, 1534.2s, concurrency 3`; the other 4 are neither pass nor fail (reported as skipped). The 97 `selected` lines are in `proof/gate.txt`, with a warning that `TMPDIR` takes 18 bytes (over 11) |
| 3.10 spec | `openspec validate tick-leftover-code-removal --type change --strict` | pass: `Change 'tick-leftover-code-removal' is valid`, exit 0, at this commit |
| 3.10 check | `python3 scripts/check.py` | pass: `all checks passed`, exit 0, at this commit |
| 3.10 catalog | `python3 scripts/gen-catalog.py --check` | pass: exit 0, at this commit |
| 3.10 marketplace | `claude plugin validate .` | pass: `Validation passed`, exit 0, at this commit (binary called by path) |
| 2.7 agents | `node plugins/compozy/kit/scripts/gen-agents.mjs --check` | pass: exit 0, 21 agents up to date, 28 files match the kit manifest |

Phase 3 has no selective gate of its own: its gate is 3.12. Its touched test files ran one by one (`proof/3-3-*.txt`, 15 files, each with 0 failures).

### Acceptance criteria

| Criterion | Text | Proof | Result |
|---|---|---|---|
| AC-1 | `tick` answers as an unknown verb, and no hook of the pack reads a prompt on `UserPromptSubmit` | Verb: `proof/p1.txt`, exit 3 with the usage error, no run file written; T1. Prompt hook: `proof/p3.txt`, the events are `SessionStart`, `PreToolUse`, `Stop`, `SubagentStop`; T2 (`proof/2-3-t2.txt`); `git grep tick-gate -- plugins scripts` prints nothing here | pass |
| AC-2 | `run` still deletes a task an earlier version left and names it once; no other reading of that field remains | Typed `run`: sessions T-7. `run stop`: T5, and `proof/p5.txt` shows the new text naming `t-1`. Other readings: `proof/3-4-grep.txt` and a grep here find the reads in `runCmd` and `run-file.mjs#readConductor` only, both as H-2 asks (see Deviations). The `task: null` an end writes since round 1 is not read back as a task | pass |
| AC-3 | `helper-next` refuses `--machines`, and the skill passes it to no verb that refuses it | Refusal: `proof/p2.txt`, exit 3, `unknown option --machines`, no run file; T3. Skill: T4 (`proof/2-6-t4.txt`); no `helper-next` or `conduct` line of the skill holds `--machines` | pass |
| AC-4 | A typed run behaves as before: `run`, `conduct`, `item-turn`, `helper-next`, `tick-recorded` give the same replies | `proof/p5.txt`: the same sequence on `origin/main`'s hooks and on the branch's, with the same exit codes listed (`helper-next` 2, the rest 0); the only diff is in `run stop`. `claude -p` case A (`proof/claude-A.txt`) and case B (`proof/claude-B.txt`) | pass |
| AC-5 | The guard holds an item's session and the run's session as before; an envelope gets no lock of its own | Held sessions: the `guard.test.mjs` item and run cases inside gate 3.12. Envelope: T7; `proof/p4.txt`, AskUserQuestion exit 2 on `origin/main`'s guard and exit 0 on the branch's; `claude -p` case C (`proof/claude-C.txt`), no tool call, no `prompt` log line, run files byte for byte | pass |
| AC-6 | No skill, spec or document of the pack tells anyone to run or expect a tick; accepted ADRs are not edited | Skills and documents: T8; a grep here over `*.md` and `*.json` outside the specs, changes, ADRs, roadmaps, trains and changelog finds nothing. ADRs: `git diff origin/main --name-only -- docs/adr` prints nothing. Specs: the words kept in the main specs outside the deltas are listed with their reason in `proof/kept-wording.md`, and round 1 added requirements to the deltas. `change-state` failed at `9fffa742` and is fixed at `de08e81c` (see Defect). The requirements whose own text changed are tabled in `proof/modified-requirements.md`; the `SHALL` count of every MODIFIED requirement equals the main spec's (counted here); with the deltas applied no `change-state` requirement names a tick as the actor. `roadmap-conductor`, `roadmap-coordination` and `coordination-locks` keep tick wording under an added reading rule, as the approved plan says (D-3). One requirement replaced in round 1 drops one `SHALL` (`proof/modified-requirements.md`, last paragraph) | pass |
| AC-7 | The four lines have nothing left to do, and `tick-machines-flag-unread` is done for `helper-next` | `tick-bare-prompt-guard-form`: the 1.4 grep prints nothing (`proof/1-4-grep.txt`, run again here). `tick-why-unreadable-only` and `tick-task-id-unread-elsewhere`: the 2.8 grep over non-test files (run again here) leaves only `deliver-check.mjs` release states and the `elsewhere` class of `run`; `tick-gate.mjs` is deleted. `tick-skips-review-nits`: clause by clause below. `tick-machines-flag-unread`: `proof/p2.txt`, T3 | pass |

`tick-skips-review-nits` (task 3.11, `proof/3-11-grep.txt` prints nothing):

| Clause | What closes it |
|---|---|
| No tick test of two unreadable lines, of an unplaced line, or of `lines` on a delegated hand-off reply | gone: `tickCmd` is deleted (2.2), with its `unreadable-line` tick tests (listed under Removed tests) |
| No skill test of "character for character" or "never translate" for the tick's `lines` | gone: the bullet went with the tick's call; a grep of the `devkit` skill for both phrases prints nothing |
| No sentence in `docs/openspec-flow.md` on the tick's `lines` | gone: no tick prints `lines` |
| No line taken over | gone: `takeOver` is deleted (2.2, 3.11 grep) |
| No firing reaches the model through a hook | gone: `tick-gate.mjs` and the `UserPromptSubmit` entry are deleted (2.3, `proof/p3.txt`) |

### Proof of the tasks

| Task | What was run and seen | Result |
|---|---|---|
| 1.1 | `proof/1-1-sessions.txt`, 171 of 171. The grep as written does not do what the task says (see Deviations); the sessions test file declares none of `MARKER`, `ITEM`, `itemTurn` | pass |
| 1.3 | `proof/1-3-*.txt`: guard 341, conductor 170, named 111, overlaps 78, all passed | pass |
| 1.4, 1.5 | the grep prints nothing (`proof/1-4-grep.txt`) | pass |
| 2.2 | `proof/2-2-*.txt`, one file each, 0 failures | pass |
| 2.3 | `proof/2-3-run-file.txt` 22 of 22, `proof/2-3-test-suite.txt` 157 of 157, `proof/2-3-t2.txt` 1 of 1 | pass |
| 2.4, 2.5, 2.6 | `proof/2-4-t1.txt`, `proof/2-5-t3.txt`, `proof/2-6-t4.txt`, 1 of 1 each; `### The drive` counts 1, `### A tick` 0, and the `# Request:` title line is in the drive part | pass |
| 2.7 | `proof/2-7-review-round.txt`, 159 of 159; the two `--check` commands above | pass |
| 2.8 | `proof/2-8-grep.txt` (see Deviations) | pass |
| 3.3 | `proof/3-3-*.txt`, 15 files, 0 failures; `guard` 342 of 342 after M1 was undone | pass |
| 3.5 | `proof/3-5-grep.txt` and the same grep here print nothing; `delivery-train-next` 52 of 52, `flow-check` 235 of 235 | pass |
| 3.6 | `proof/3-6-t8.txt`, 1 of 1 | pass |
| 3.7 | `proof/3-7-grep.txt`: every hit is a tick of a roadmap line; no diff under `docs/adr` | pass |
| 3.8 P1 | `proof/p1.txt`: `tick` exits 3 with the usage error, no run file written | pass |
| 3.8 P2 | `proof/p2.txt`: `helper-next --machines` exits 3, `unknown option --machines`, no run file written | pass |
| 3.8 P3 | `proof/p3.txt`: no `UserPromptSubmit` in `hooks.json` | pass |
| 3.8 P4 | `proof/p4.txt`: `origin/main` guard refuses the ask (exit 2), the branch's allows it (exit 0) | pass |
| 3.8 P5 | `proof/p5.txt`: exit codes of the seven calls, and one diff hunk in `run stop` (see Deviations) | pass |
| 3.9 case A | `proof/claude-A.txt`: an item's session with no order runs `item-turn`, says the change waits for its order, run file unchanged | pass |
| 3.9 case B | `proof/claude-B.txt`: `item-turn`, `precheck`, `overlaps`, `helper-next` with no `--machines`, `owner-waits`; the run file holds `after` for `first-line` with no claim. Two hand-offs without the loop's brief were refused by the guard. The last message says it is still waiting for the researcher, not that the drive ended | pass |
| 3.9 case C | `proof/claude-C.txt`: the envelope as first message, no tool call, hook log has `stop` only, run file byte for byte | pass |

Not proven by a real run: the run session's own turn (`start_session` does not load in `claude -p`), the train, and a full drive through the review. The text tests and P5 cover them.

### Red runs

| Run | What the file shows | Result |
|---|---|---|
| 1.2 T7 | `proof/1-2-t7-red.txt`: 1 test, 0 pass, 1 fail, on the AskUserQuestion variant (`a roadmap tick never asks the owner`). The stop assertion before it did not fail; the assertions after it were not reached. The file has no `suite:` or exit line | pass: red on the base as the plan expects |
| 2.1 T1, T3, T4 | `proof/2-1-red.txt`: 3 tests, 0 pass, 3 fail (exit 0 where 3 is expected for T1 and T3; T4 on a skill line) | pass: red on the base as the plan expects |
| 2.1 T2 | `proof/2-1-red.txt`: 1 test, 0 pass, 1 fail (the prompt hook is there) | pass: red on the base as the plan expects |
| 2.1 T4 again | `proof/2-1-t4-red.txt`: 0 pass, 1 fail, on the `helper-next ... <machines>` line of the skill | pass: red on the base as the plan expects |
| 3.1 T5, T8 | `proof/3-1-red.txt`: 2 tests, 0 pass, 2 fail; T5 on the `@run` line. The file keeps none of T8's hits, so it does not show that T8 failed only on the texts of phase 3 | pass: red as the plan expects |
| 3.1 T6 | `proof/3-1-red.txt`: 1 test, 0 pass, 1 fail, `conductedOf: a task alone` | pass: red as the plan expects |
| 3.2 M1 | `proof/3-2-m1.txt`: under the mutation T6 fails on `isConducted: a task alone` | pass: red under M1 as the plan expects |
| T9 | `proof/3-t9-red.txt`: without `gate.task-left` T9 fails with `unknown reply key gate.task-left` | pass: red as the test table expects |

### Deviations

- Task 1.1: the grep patterns start `^const`, so they cannot match the fixtures' `export const` declarations, and they match unrelated constants in other files. The check that holds is that `roadmap-loop-sessions.test.mjs` declares none of the three names.
- Task 3.4: the first grep prints three lines, not two. The third is `run-file.mjs#readConductor` keeping `task`, which H-2 asks for. `runCmd` has one more read the patterns miss (`before.task === null`, which keeps a task-only file out of the legacy stop).
- Task 2.8: as written the pathspec includes test files, so the grep also prints `elsewhere` lines of tests. The test comment that named `#tickCmd` is gone at this commit (a grep of the test files for `tickCmd` and `tickReady` prints nothing).
- H-13, P5: the plan expects only the `roadmap-task-left` text to differ. The `end` of the `run stop` reply also loses its `task` field, which H-2 asks for.
- Task 3.12: the gate ran with `TMPDIR=/var/tmp/d`, not the `/var/tmp/tr` the task writes. The command, the flags and the selection are the same.
- Plan approvals: the attempts and digests are in `approval.md` (attempt 9, plan `25f3674afb9c`, release note `a1639c266190`). The delegations came from the coordinator.

### Removed tests

Derived from the titles of the `*.test.mjs` files at `origin/main` against this commit: 185 titles are gone. 87 are renamed or rewritten under a new title, 22 moved from `tick-gate.test.mjs` to `run-file.test.mjs`, and 76 went with their behaviour. After the phase 2 commit (`882e5704`), phase 3 and the merges changed titles but left no file with fewer cases. A title states its test's invariant; titles are cut at about 125 characters, and a machine's name in two of them is replaced.

Where an invariant of a gone tick test is still pinned (from the inventory of `tasks.md`): the sweep by the `sweepRun` tests and sessions T-21; the train claim by sessions T-20 and the `conductor AC-18` cases; the board's reason for an unreadable line by `roadmap-board.test.mjs` `unreadable-line AC-1`; the stop rule of a driver's session by the `conductor locks stop` cases and sessions T-34 and T-35. The "places are full" half of the old train rule has no `trainReady` successor. One rewrite inverts its invariant: a driver's session holding a claim now writes no `approval.md`, retro or answer file, since the delegated write path was the tick's (H-6).

#### `change-loop-remote-state-locate.test.mjs` (1)

- "change-state AC-4 command: a roadmap change of a conducted run is running, ready, until a tick claims it" -> now: change-state AC-4 command: a roadmap change of a conducted run is running, ready, until its session claims it

#### `delivery-train-next.test.mjs` (1)

- "train AC-22 openspec-only: with no run file, a run file with no task, one that does not parse or no run at all, the archive ..." -> now: train AC-22 openspec-only: with no run file, a run file with no item, one that does not parse or no run at all, the archive ...

#### `guard.test.mjs` (22)

- "conductor AC-22 conductedOf: some run file of the clone parses and holds an object task, or items with no end ..." -> now: conductor AC-22 conductedOf: some run file of the clone parses and holds items with no end (roadmap-run-preopens-sessions ...
- "conductor AC-6 ask: allowed in the owner's typed run, an owner's typed tick, a plain session, a tick before its line and ..." -> now: conductor AC-6 ask: allowed in the owner's typed run and in a plain session
- "conductor writers standing answers: the owner's file is written by the main session of a typed run and of no run, not by a ..." -> now: conductor writers standing answers: the owner's file is written by the main session of a typed run and of no run, not by an ...
- "conductor writers delegated: a tick's session writes approval.md, retro.md or an answer only after the record-delegated ..." -> now: conductor writers delegated: an item's session holding a's claim writes no approval.md, retro.md or answer file, before or ...
- "conductor writers delegated: a tick's session holding a's live claim writes a's retro.md proposals with Write, Edit or ..." -> now: conductor writers delegated: an item's session holding a's live claim writes a's retro.md proposals with Write, Edit or ...
- "conductor writers delegated: with a's live claim, the tick's session and a stage agent still cannot write ..." -> now: conductor writers delegated: with a's live claim, the item's session and a stage agent still cannot write ...
- "conductor train pr: the tick's session holding the live train claim opens train/<n>'s pull request, the command exactly as ..." -> now: conductor train pr: the run's session holding the live train claim opens train/<n>'s pull request, the command exactly as ...
- "conductor train pr: train/<n>'s pull request is refused to another session and to an agent of the holder while the train ..." -> now: conductor train pr: train/<n>'s pull request is refused to another session and to an agent of the holder while the train ...
- "conductor train pr: with no live train claim, a session that is no tick's opens train/<n>'s pull request on its record, with ..." -> now: conductor train pr: with no live train claim, a session that is no item's opens train/<n>'s pull request on its record, with ...
- "conductor train pr: with no live train claim and outside a tick, no train/<n> branch or a branch with no record is refused ..." -> now: conductor train pr: with no live train claim and outside an item's session, no train/<n> branch or a branch with no record ...
- "conductor train pr: with no live train claim and outside a tick, a project folder with no readable .git is refused naming ..." -> now: conductor train pr: with no live train claim and outside an item's session, a project folder with no readable .git is ...
- "conductor train pr: with no live train claim and outside a tick, a record of another train is refused naming its number" -> now: conductor train pr: with no live train claim and outside an item's session, a record of another train is refused naming its ...
- "conductor train pr: with no live train claim and outside a tick, a record parseTrainRecord cannot read is refused with its ..." -> now: conductor train pr: with no live train claim and outside an item's session, a record parseTrainRecord cannot read is refused ...
- "conductor train pr: with no live train claim and outside a tick, a head that is no train keeps the several-changes refusal" -> now: conductor train pr: with no live train claim and outside an item's session, a head that is no train keeps the ...
- "conductor train pr: a valid record does not open train/<n>'s pull request to another session while the claim is live, nor to ..." -> now: conductor train pr: a valid record does not open train/<n>'s pull request to another session while the claim is live, nor to ...
- "conductor writers refusals: a refusal in a tick's session appends one line with the session, the file and the reason; a ..." -> now: conductor writers refusals: a refusal in an item's session appends one line with the session, the file and the reason; a ...
- "roadmap-run-preopens-sessions T-30 itemOfMessage: a malformed marker, a tick envelope, a later line and a list with a tool ..." -> now: roadmap-run-preopens-sessions T-30 itemOfMessage: a malformed marker, a scheduled envelope, a later line and a list with a ...
- "roadmap-run-preopens-sessions T-32 ask: allowed in the typed run's session, a plain session and a session whose later ..." -> now: roadmap-run-preopens-sessions T-32 ask: allowed in the typed run's session, a plain session and a session whose later ...
- "roadmap-run-preopens-sessions T-38 train pr: the typed run's session that holds the live train claim opens it with two ..." -> now: roadmap-run-preopens-sessions T-38 train pr: the typed run's session that holds the live train claim opens it with two ...

Gone with the envelope reading: tick asks, tick-only config prose (the flow page's conductor paragraph); each name is its invariant:

- "conductor docs settings: the conductor paragraph of docs/openspec-flow.md says where the tick's options are ..."
- "conductor AC-6 ask: refused in a tick's session, from its main thread, a stage agent and a review round's ..."
- "conductor AC-6 ask: a named run's tick is refused too"

#### `review-round.test.mjs` (1)

- "review-round conductor text: Which path runs counts the scheduled prompt of a conducted roadmap run, and Never keeps the ..." -> now: review-round conductor text: Which path runs counts no scheduled prompt, and Never keeps the Workflow tool for this round ...

#### `roadmap-board.test.mjs` (2)

- "joined board: the train's line and the run's end line of a conducted run sit in the text board's owner block and in no JSON ..." -> now: joined board: the train's line of a conducted run sits in the text board's owner block and in no JSON group
- "outside lines L-4 the run's end line naming a ticked line's id adds no row: the line once, with its outside words" -> now: outside lines L-4 the train's line of a conducted run adds no outside row: the ticked line once, with its outside words

#### `roadmap-loop-conductor.test.mjs` (77)

- "conductor AC-4 run file: a broken run file reads as emptyRun and the tick verb reads no-task from it" -> now: conductor AC-4 run file: a broken run file reads as emptyRun
- "conductor AC-9 stop: with no live claim the end is recorded at once, the task is null and one @run line names the task to ..." -> now: conductor AC-9 stop: with no live claim the end is recorded at once, the leftover task is null and named once, with no @run ...
- "conductor AC-9 stop: with a live claim the run is only stopping, and the end waits for the drive" -> now: conductor AC-9 stop: with a live claim the run is only stopping, the leftover task is named, and the end waits for the drive
- "conductor AC-9 stop: a roadmap that stops while another records the task writes no @run line, and the last one does" -> now: conductor AC-9 stop: each roadmap's stop names its own file's task and writes no @run line in either
- "conductor AC-5 tick-recorded: clears the delegated hold of a change; a tick with a delegated hold and no live claim gives ..." -> now: conductor AC-5 tick-recorded: conduct gives the record-delegated action of a delegated hold, tick-recorded clears it and an ...
- "conductor AC-7 tick: a claim drops the refusal lines older than the claim bound" -> now: conductor AC-7 item-turn: a claim drops the refusal lines older than the claim bound
- "conductor AC-7 owner-waits: lists the lines of every run, @train first, the queue in order, @run last, and marks the ..." -> now: conductor AC-7 owner-waits: lists the lines of every run, @train first, the queue in order, an old @run line not listed, and ...
- "conductor AC-7 owner-watch: exits on a new line, on a line the session was not shown and when the run records no task" -> now: conductor AC-7 owner-watch: exits on a new line, on a line the session was not shown and when no run is under way
- "conductor AC-7 answered: deletes the line and the hold, only for the gate it names, and the next tick claims the item" -> now: conductor AC-7 answered: deletes the line and the hold, only for the gate it names, and an item-turn then claims the item
- "conductor AC-7 answered: a blocked line is answered with the decision gate and the next tick claims the item" -> now: conductor AC-7 answered: a blocked line is answered with the decision gate and an item-turn then claims the item
- "conductor AC-7 answered and pushed: @train answers the default run's line and its owner hold, @run takes --roadmap, and a ..." -> now: conductor AC-7 answered and pushed: @train answers the default run's line and its owner hold, and a line is pushed once
- "conductor AC-18 tick: a boarded change gives a train claim before any change, no second train while one is live, and then ..." -> now: conductor AC-18 conduct: a boarded change gives the run's session the train before any order, no second train while one is ...
- "conductor AC-18 train-end: a merged train deletes the boarded hold of every run file's changes, and the next tick claims the ..." -> now: conductor AC-18 train-end: a merged train deletes the boarded hold of every run file's changes, and the carried change is ...
- "conductor AC-18 train-end: a change a merged train carried is claimed by the next tick, and its drive reaches its retro, or ..." -> now: conductor AC-18 train-end: a change a merged train carried is claimed by its item's turn, and its drive reaches its retro, ...
- "conductor AC-18 train-end: a departed train holds github for ten minutes, and nothing is dispatched before its recheckAt" -> now: conductor AC-18 train-end: a departed train holds github for ten minutes, and no train is given before its recheckAt
- "conductor AC-18 train-end: an owner end writes the @train line (merge, or decision for the base) and nothing is dispatched ..." -> now: conductor AC-18 train-end: an owner end writes the @train line (merge, or decision for the base) and no train is given until ...
- "conductor AC-18 train claim: a live claim whose heartbeat is older than the idle bound, with no train lock and no @train ..." -> now: conductor AC-18 train claim: a live claim whose heartbeat is older than the idle bound, with no train lock and no @train ...
- "helper-conductor-nits AC-1 T1 a @train suite or a trainWaiting taken more than two hours ago by a live pid is no work, and ..." -> now: helper-conductor-nits AC-1 T1 a @train suite or a trainWaiting taken more than two hours ago by a live pid is no work, and ...
- "conductor AC-18 tick: a boarded change of alpha and one of the default run give one train claim, in roadmap-run.json" -> now: conductor AC-18 conduct: a boarded change of alpha and one of the default run give one train claim, in roadmap-run.json
- "conductor AC-18 tick: after helperEnd records the loop's waiting-train end in the run file, localFacts reads boarded, ..." -> now: conductor AC-18 conduct: after helperEnd records the loop's waiting-train end in the run file, localFacts reads boarded, ...
- "conductor AC-19 helper-next: a claimed id open refuses ends blocked cannot-open with the name-invalid reply and releases the ..." -> now: conductor AC-19 helper-next: a claimed id open refuses ends blocked cannot-open with the name-invalid reply and releases the ...
- "conductor AC-22 train-merge: the held item is claimed again by the next tick once its recheck is due" -> now: conductor AC-22 train-merge: the held item is claimed again by an item-turn once its recheck is due
- "conductor locks envelope run: an unreadable transcript is no run, and an owner's typed roadmap tick is read as before" -> now: conductor locks run: an unreadable transcript is no run
- "conductor locks stop: the typed session is allowed once the run file records the task, and after the run's end" -> now: conductor locks stop: the typed session is allowed while the run file records item sessions, and after the run's end
- "conductor locks stop: a tick's session holding the live train claim with no train hold and no background task is refused ..." -> now: conductor locks stop: the run's session holding the live train claim with no train hold and no background task is refused ...
- "conductor locks stop: stop-with-train-claim AC-6 a tick's session of a stopping run that holds the live train claim is still ..." -> now: conductor locks stop: stop-with-train-claim AC-6 the session of a stopping run that holds the live train claim is still ...
- "conductor locks agent: the typed session of a conducted run hands nothing, naming the ticks" -> now: conductor locks agent: the typed session of a conducted run hands nothing, naming the item sessions
- "conductor locks agent: a tick's session hands a role of its claimed change's script, and the researcher of the check, with ..." -> now: conductor locks agent: an item's session hands a role of its claimed change's script, and the researcher of the check, with ...
- "conductor skill typed: the typed command loads the session tools, starts the sessions, watches the owner list and says the ..." -> now: conductor skill typed: the typed command loads the session tools, starts the sessions, and watches the owner list
- "conductor skill tick: the tick part runs tick, carries out its output and drives one claimed change with helper-next, in the ..." -> now: conductor skill drive: the drive part runs the sweep and drives one claimed change with helper-next, in the background, ...
- "session-per-change-doc AC-7 skill tick: every line that lists a request draft's headings names the title line # Request: ..." -> now: session-per-change-doc AC-7 skill drive: every line that lists a request draft's headings names the title line # Request: ...
- "conductor skill tick: step 3 maps every train-loop end to its train-end kind" -> now: conductor skill drive: step 3 maps every train-loop end to its train-end kind
- "conductor skill tick: the retro's retro.md is written with the Write tool, proposals only" -> now: conductor skill drive: the retro's retro.md is written with the Write tool, proposals only
- "conductor skill tick: an action is reported with --after only after its last tool call returned" -> now: conductor skill drive: an action is reported with --after only after its last tool call returned
- "conductor skill tick: a precheck that answers name-invalid ends the drive, with nothing more run" -> now: conductor skill drive: a precheck that answers name-invalid ends the drive, with nothing more run
- "conductor skill tick: a record-delegated action the session does not record runs no record-delegated and no tick-recorded, ..." -> now: conductor skill drive: a record-delegated action the session does not record runs no record-delegated and no tick-recorded, ...
- "conductor skill tick: the tick part reads whole as a file at the note's path, with no skill-dir or setting placeholder" -> now: conductor skill drive: the drive part reads whole as a file at the path the item's message names, with no skill-dir or ...
- "conductor AC-6 skill: the tick part names helper-next, request, helper-release and test-run, AskUserQuestion and the ..." -> now: conductor AC-6 skill: the drive part names helper-next, request, helper-release and test-run, AskUserQuestion and the ...
- "conductor AC-22 skill: the settings list holds test_gates and test_concurrency, the typed call carries them, and the tick ..." -> now: conductor AC-22 skill: the settings list holds test_gates and test_concurrency, the typed call carries them, and the drive ...
- "conductor AC-7 board: an owner line, the train's line and the @run line sit in the owner block with where to answer, an ..." -> now: conductor AC-7 board: an owner line and the train's line sit in the owner block with where to answer, an unclaimed open ...
- "conductor AC-7 board: with no task recorded the board is the board it was, and a line of a run without its task shows ..." -> now: conductor AC-7 board: with no item recorded the board is the board it was, and a line of a run without its items shows ...
- "hold-since AC-1 tick: a load hold recorded again across ticks keeps its first time in state --change" -> now: hold-since AC-1 item-turn: a load hold recorded again across claims keeps its first time in state --change
- "tick-join hold-since: a held line that cannot be read gets no claim and keeps its hold and since" -> now: tick-join hold-since: a claim of another change keeps the held line's hold and since
- "tick-join hold-since: the same held line, read, is claimed with the hold's since as its mark" -> now: tick-join hold-since: the same held line is claimed with the hold's since as its mark

Gone with the `tick` verb, its takeover and `elsewhere` hold, `tickReady`, the envelope reading or the tick-only `lines`; each name is its invariant:

- "conductor AC-4 tickReady: each rule of D-3 over a run read by readRun"
- "conductor AC-4 tickReady: the rule is judged on the run it is given, a queue id outside it is not ready"
- "conductor AC-4 tick: two items, one claim; the claim names the change and its checkout, and the run line ..."
- "conductor AC-4 tick: a live claim is left alone and the next item is claimed while places remain"
- "conductor AC-5 tick: a stale claim is taken over by the next tick"
- "conductor AC-4 tick: two tick processes at once leave one claim"
- "conductor AC-15 tick: a merged change is swept to the archived hold, and the next item is claimed"
- "conductor AC-9 tick: the last archive ends the run: ended done, no task, one @run line naming the task, and ..."
- "conductor AC-9 tick: a stopping run with no live claim ends stopped, with a live claim it is { end: null }, ..."
- "conductor AC-4 tick: with no run recording a task it replies roadmap-no-run and writes nothing"
- "conductor AC-4 tick: runs are taken in runFiles order: the default's item first, alpha's when the default has ..."
- "unreadable-line AC-5 a conducted run and its tick with an unreadable line work as with it readable"
- "unreadable-line AC-1 a tick leaves a line that fails with ${Failure.name} and claims the next one, the reason ..."
- "unreadable-line AC-1 a tick keeps the hold a line it leaves already had"
- "unreadable-line AC-2 a tick whose only ready line cannot be read claims nothing and says why"
- "unreadable-line AC-3 a tick stops with another error of the line it is about to claim, with no claim"
- "unreadable-line AC-1 a tick leaves a line it has just taken over from its pushed branch and cannot read"
- "unreadable-line AC-1 status --board and the tick give the same reason for the same unreadable line"
- "conductor AC-9 tick: alpha done while the default run records the task ends alpha with no @run line, and the ..."
- "conductor AC-8 tick: a record-delegated action handed once and not carried out is not handed again before a ..."
- "conductor AC-8 tick: with nothing else claimable a record-delegated action not carried out is handed again, ..."
- "conductor AC-21 tick: a change claimed by another machine on origin gets the elsewhere hold for 30 minutes, ..."
- "conductor AC-21 tick: a claim still held at recheckAt gives a new elsewhere hold, and a branch of this ..."
- "conductor locks envelope run: the scheduler's first message and the printed line make a run in roadmap tick"
- "conductor locks envelope run: no run without the line, with another task's tag, another root, the line ..."
- "conductor locks envelope run: a tick's session whose hook payload's cwd is a linked worktree of the root, as ..."
- "conductor locks envelope run: the real first message of a firing, the tag first with no scheduler header, ..."
- "conductor locks envelope run: a first message whose content is a list of text blocks is read as their joined ..."
- "conductor locks envelope copies: guard's run detection and tick-gate's rootOfPrompt read the same root from ..."
- "conductor locks envelope copies: guard's run detection and tick-gate's rootOfPrompt both read a tag named the ..."
- "conductor locks real firing: in a tick's session opened by the real first message, the stop with a live claim ..."
- "conductor locks real firing: from the claimed change's worktree, the payload's cwd after the drive's cd, the ..."
- "unreadable-line AC-5 step 1 of a tick shows each entry of lines as printed"

#### `roadmap-loop-sessions.test.mjs` (14)

- "sessions T-1 run file: emptyRun holds items, orders and wakes empty; readRun keeps an entry only when whole; ended.task may ..." -> now: sessions T-1 run file: emptyRun holds items, orders and wakes empty; readRun keeps an entry only when whole; an end copies ...
- "sessions T-2 isConducted: a task, or items with no end, is conducted; neither, or items whose end is set, is not" -> now: sessions T-2 isConducted: items with no end are conducted, a task beside them or not; a task alone, neither, or items whose ...
- "sessions T-2 endRun: an items run ends with task null and no @run line; a task run ends as before; a run that is neither is ..." -> now: sessions T-2 endRun: a conducted run ends with its end and stopping cleared and no @run line; one that is not conducted is ...
- "sessions T-2 localFacts boarded: an items run with a boarded hold counts; the same run ended, a file with neither task nor ..." -> now: sessions T-2 localFacts boarded: an items run with a boarded hold counts; the same run ended, a file with no items, and one ...
- "sessions T-7 run: a task its own run file recorded is cleared and named once; another run file's task is left; tick is no ..." -> now: sessions T-7 run: a task its own run file recorded is cleared and named once; another run file's task is left; tick is a ...
- "sessions T-21 conduct: a delegated hold gives the record-delegated action of the tick's shape and the handedAt mark; the ..." -> now: sessions T-21 conduct: a delegated hold gives the record-delegated action and the handedAt mark, once
- "mediator-from-item-session AC-1 skill item part: the claim bullet runs the overlap check of A tick step 2 and hands the ..." -> now: mediator-from-item-session AC-1 skill item part: the claim bullet runs the overlap check of The drive step 2 and hands the ...
- "sessions T-27 skill: the frontmatter stays typed-only and the tick part is not edited by this change" -> now: sessions T-27 skill: the frontmatter stays typed-only
- "session-per-change-doc AC-5 hand-off: each refusal of a conducted run's hand-off names the driver's session, a tick's or an ..." -> now: session-per-change-doc AC-5 hand-off: each refusal of a conducted run's hand-off names the item session and no tick
- "sessions board wording: a task run whose item holds a live session still reads the tick row" -> now: sessions board wording: a run file that records only a task is no conducted run on the board
- "sessions board wording: the tick text is unchanged and the two session texts exist in both languages" -> now: sessions board wording: the two session texts exist in both languages
- "sessions T-40 flow page: the roadmap section cites the new ADR, has the item sessions paragraph and says a typed run holds ..." -> now: sessions T-40 flow page: the roadmap section cites the new ADR, has the item sessions paragraph and says a typed run holds ...

Gone with `tickReady`, the prompt hook or the tick row; each name is its invariant:

- "sessions T-41 tickReady: an items run with no task, and an ended one with ended.task null, give no-task"
- "sessions T-41 gate: the prompt hook blocks a firing of the project's task whose only run file is an items ..."

#### `roadmap-named-status-conducted.test.mjs` (1)

- "conductor AC-7 board: a conducted default run judges an alpha change from the alpha run file, not from its own task, holds ..." -> now: conductor AC-7 board: a conducted default run judges an alpha change from the alpha run file, not from its own items, holds ...

#### `roadmap-named.test.mjs` (1)

- "D-1 listRoadmaps lists the file openspec/roadmaps/tick.md as invalid: tick is a reserved word (helper-conductor D-5)" -> now: D-1 listRoadmaps lists the file openspec/roadmaps/tick.md as a roadmap: tick is no reserved word (ADR 0054 decision 9)

#### `roadmap-overlaps.test.mjs` (2)

- "overlap AC-1 lock: a tick's session holding a's claim hands the mediator with a's brief, allowed as mediator, and marks ..." -> now: overlap AC-1 lock: an item's session holding a's claim hands the mediator with a's brief, allowed as mediator, and marks ...
- "overlap AC-6 text: the tick part names the overlap check, the mediator, haiku and that nothing is taken from its reply" -> now: overlap AC-6 text: the drive part names the overlap check, the mediator, haiku and that nothing is taken from its reply

#### `test-slots.test.mjs` (3)

- "capacity AC-22 test-run: no run file, or no task in any run file, runs the command at once with no slot" -> now: capacity AC-22 test-run: no run file, or no item in any run file, runs the command at once with no slot
- "capacity AC-22 test-run: with a task it takes its slot, the child sees the files cap, and the exit code is the child's" -> now: capacity AC-22 test-run: with an item it takes its slot, the child sees the files cap, and the exit code is the child's
- "capacity AC-22 test-run: with only roadmap-run-alpha.json recording a task, a default change's gate is capped by alpha's caps" -> now: capacity AC-22 test-run: with only roadmap-run-alpha.json recording an item, a default change's gate is capped by alpha's ...

#### `tick-gate.test.mjs` (60)

- "tick-gate AC-3 rule 5 delegated: a delegated hold is ready" -> moved to `run-file.test.mjs`: run-file holdReady: a delegated hold is ready
- "tick-gate AC-3 rule 5 github, after, elsewhere: ready at recheckAt and not before" -> moved to `run-file.test.mjs`: run-file holdReady: a github or after hold is ready at recheckAt and not before
- "tick-gate AC-3 rule 5 place: ready while the held places are fewer than the run's places" -> moved to `run-file.test.mjs`: run-file holdReady: a place hold is ready while the held places are fewer than the run's places
- "tick-gate AC-3 rule 5 load: ready under the limit, or when the id is in anyway" -> moved to `run-file.test.mjs`: run-file holdReady: a load hold is ready under the limit, or when the id is in anyway
- "tick-gate AC-3 rule 5 owner: ready once the owner line of the item is gone" -> moved to `run-file.test.mjs`: run-file holdReady: an owner hold is ready once the owner line of the item is gone
- "tick-gate AC-3 rule 5 escalated: ready once the answer file and the Reopened item exist" -> moved to `run-file.test.mjs`: run-file holdReady: an escalated hold is ready once its escalation is answered
- "tick-gate AC-3 rule 5 blocked, boarded, archived, skipped: never ready for the change itself" -> moved to `run-file.test.mjs`: run-file holdReady: a blocked, boarded, archived or skipped hold is never ready
- "tick-gate AC-3 rule 4a: a boarded hold with no live train claim and no train hold makes @train ready, before any change" -> moved to `run-file.test.mjs`: run-file trainReady: a boarded change with no live train claim and no train hold makes the train ready
- "tick-gate AC-3 rule 4a train.hold: github at recheckAt, owner once @train's line is gone, else the train waits" -> moved to `run-file.test.mjs`: run-file trainReady: a github train hold at recheckAt, an owner one once the @train line is gone, else the train waits
- "tick-gate AC-3 rule 4a: the train does not dispatch when the places are full, nor when nothing is boarded" -> moved to `run-file.test.mjs`: run-file trainReady: nothing boarded is never ready
- "tick-gate AC-3 claims: DEVKIT_CLAIM_STALE_MS from 1000 up replaces the two hours, anything else is ignored" -> moved to `run-file.test.mjs`: run-file liveClaim: DEVKIT_CLAIM_STALE_MS from 1000 up replaces the two hours, anything else is ignored
- "tick-gate AC-3 commonDirOf: from the main checkout and from a worktree it equals git rev-parse --git-common-dir" -> moved to `run-file.test.mjs`: run-file commonDirOf: from the main checkout and from a worktree it equals git rev-parse --git-common-dir
- "tick-gate AC-3 commonDirOf: no git folder, or a .git file that names nothing, is null" -> moved to `run-file.test.mjs`: run-file commonDirOf: no git folder, or a .git file that names nothing, is null
- "tick-gate AC-3 localRunFilePath: <common dir>/devkit/roadmap-run.json, the same file from the main checkout and a worktree" -> moved to `run-file.test.mjs`: run-file localRunFilePath: <common dir>/devkit/roadmap-run.json, the same file from the main checkout and a worktree
- "tick-gate AC-3 localRunFilePath: a named roadmap has roadmap-run-<name>.json beside the default's file" -> moved to `run-file.test.mjs`: run-file localRunFilePath: a named roadmap has roadmap-run-<name>.json beside the default's file
- "tick-gate AC-3 localRunFiles: the default first (also when its file is missing), then the named files by name, with the ..." -> moved to `run-file.test.mjs`: run-file localRunFiles: the default first (also when its file is missing), then the named files by name, with the reserved ...
- "tick-gate AC-3 localRunFiles equals runFiles on the fixture repository, from the main checkout and from a worktree" -> moved to `run-file.test.mjs`: run-file localRunFiles equals runFiles on the fixture repository, from the main checkout and from a worktree
- "tick-gate AC-3 localFacts: train, trainOwnerWait and boarded come from the default run file, boarded over every listed run ..." -> moved to `run-file.test.mjs`: run-file localFacts: train, trainOwnerWait and boarded come from the default run file, boarded over every conducted run file
- "tick-gate AC-3 localFacts: archived names the archive folders, open lists the main checkout and the living worktrees" -> moved to `run-file.test.mjs`: run-file localFacts: archived names the archive folders, open lists the main checkout and the living worktrees
- "tick-gate AC-3 localFacts: heldPlaces counts the occupied entries of open changes and leaves out one no longer open" -> moved to `run-file.test.mjs`: run-file localFacts: heldPlaces counts the occupied entries of open changes and leaves out one no longer open
- "tick-gate AC-3 localFacts: the limit is the setting's whole number from 1 to 1000, else 80, and the load is a number" -> moved to `run-file.test.mjs`: run-file localFacts: the limit is the setting's whole number from 1 to 1000, else 80, and the load is a number
- "tick-gate AC-3 localFacts: an escalated hold is answered when its answer file and its Reopened item exist" -> moved to `run-file.test.mjs`: run-file localFacts: an escalated hold is answered when its answer file and its Reopened item exist

Gone with the prompt hook and `tickReady` (`tick-gate.mjs` is deleted); each name is its invariant:

- "tick-gate AC-3 rule 1: no task is no-task, before the task is installed and after the run ended"
- "tick-gate AC-3 rule 2: stopping with a live claim or a live train claim is stopping-busy, with neither it is ..."
- "tick-gate AC-3 rule 3: every queued id archived, or held archived or skipped, is done"
- "tick-gate AC-3 rule 4: live claims at the number of places is helpers-full, a stale claim is not a live one"
- "tick-gate AC-3 rule 5: the first queued item with no hold is ready, a claimed or archived one is skipped, in ..."
- "tick-gate AC-3 rule 5: a queue entry that is no change id is skipped"
- "tick-gate AC-3 rules 2 and 4a read facts.train, facts.trainOwnerWait and facts.boarded, never run.train"
- "tick-gate AC-3 rule 6: nothing ready is nothing-ready"
- "tick-gate AC-3 hook (${form}): nothing ready blocks, from the main checkout and from a worktree"
- "tick-gate AC-3 hook (${form}): stopping-busy, helpers-full and no-task block with their why"
- "tick-gate AC-3 hook (${form}): a missing run file reads as no run and blocks"
- "tick-gate AC-3 hook (${form}): a run that ended blocks and names the deletion in the app"
- "tick-gate AC-3 hook (${form}): an item ready, a run done and a run stopping with no live claim let the firing ..."
- "tick-gate AC-3 hook (${form}): an unset setting is left out of the tick call, and the note's second line ..."
- "tick-gate AC-3 hook (${form}): a run file that exists but does not parse to an object prints nothing"
- "tick-gate folder-mismatch AC-1 hook (${form}): a firing of an opted-in root inside another project's folder ..."
- "tick-gate folder-mismatch AC-1 hook (${form}): a firing from a symlinked alias of the project root with ..."
- "tick-gate folder-mismatch AC-2 hook (${form}): a firing of an opted-in root from a folder in no project ..."
- "tick-gate folder-mismatch hook (${form}): a root with no run file, fired from another project or a folder in ..."
- "tick-gate folder-mismatch hook (${form}): an empty-string payload cwd blocks naming the hook's own folder ..."
- "tick-gate folder-mismatch AC-4 hook (${form}): a root that is not opted in prints nothing and logs nothing ..."
- "tick-gate folder-mismatch AC-5 hook (${form}): DEVKIT_HOOK_LOG gets one block line with why folder-mismatch ..."
- "tick-gate folder-mismatch AC-3 hook: the envelope, the real firing and the bare stored prompt give the same ..."
- "tick-gate folder-mismatch AC-6 hook: the project's own folder and a folder inside it answer as before, and a ..."
- "tick-gate AC-3 hook: a default run with nothing ready and an alpha run with an item ready print one note"
- "tick-gate AC-3 hook: both runs blocked block with the first reason that is not no-task"
- "tick-gate AC-3 hook: a named run file that does not parse prints nothing for the whole firing"
- "tick-gate AC-3 hook: the end's reason only when every listed run is no-task and one records ended"
- "tick-gate AC-3 hook: a boarded change of a named run makes the firing pass for the train"
- "tick-gate AC-18: a firing with a boarded change and an idle train claim passes with why train"
- "tick-gate AC-3 hook: a held place blocks as the tick verb claims nothing on the same run files (a default run ..."
- "tick-gate AC-3 hooks.json: UserPromptSubmit lists tick-gate.mjs first, with the 10-second timeout, and no ..."
- "tick-gate AC-3 hook: a devkit-roadmap-tick tag whose name is neither this root's task id nor it with -<n>, ..."
- "tick-gate AC-3 hook: a tag named the root's task id followed by -2 lets a ready firing through with the ..."
- "tick-gate AC-3 hook: any other prompt, a payload that does not parse and an empty stdin print nothing"
- "tick-gate AC-3 hook: no common git folder prints nothing"
- "tick-gate AC-3 hook: DEVKIT_HOOK_LOG gets one JSON line per decision, none for a prompt it ignores"
- "tick-gate AC-3 hook: importing the module runs nothing and reads no stdin"

## Defect

Found at `9fffa742`, fixed at `de08e81c`.

**What was found (AC-6, specs, `change-state`).** With the deltas applied, "Each entry carries the time its state began" still said "a tick claims `c`" and "A declared end records when it was declared" still said "a tick's drive ends `x` blocked". No delta or added reading rule covered them.

**How it was fixed.** Both requirements joined the MODIFIED section of `specs/change-state`, and `proposal.md` says why. Compared here with the main spec, the requirement statements and scenario titles are the same and three WHEN lines differ: they now name `c`'s item turn or an item's drive. `openspec validate --strict` and `check.py` pass at `de08e81c`. The main spec itself changes only at the archive.

## Open observations

- `run stop` on a run file that records only a task writes no end, because that run is not conducted; `stopping` stays true until the next typed run.
- The stop with a run file that records only a task is now driven by `tick-leftover-code-removal stop: a run file that records only a task ...` in `roadmap-loop-sessions.test.mjs`; the first table of `proof/modified-requirements.md` still says no test drives it.
- `answered` and `pushed` still accept `--roadmap`, which nothing reads: `lineTarget` picks the file from `--change`.

## Outcome

verified: AC-1 to AC-7 pass. The AC-6 spec defect found at `9fffa742` is fixed at `de08e81c`; `4b504481` then reworded the requirements that tied a conducted run to the recorded task. At `7be8a113` the evidence gate and the read-only checks pass; the review of this commit is still owed.
