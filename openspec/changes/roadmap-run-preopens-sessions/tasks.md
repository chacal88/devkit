<!-- devkit-stage tasks result=passed attempt=1 commit=ad0204d49ed38db01e74b0a051afbd0b806ca22b -->
# Tasks

Change: `roadmap-run-preopens-sessions` · Date: 2026-12-06 · Owner: Kaue (chacal88) · Base: the branch
was cut from `ad0204d4` (train 53 on `main`) · PRD / tech spec: n/a (`requirements.md`, `decisions.md`,
`proposal.md`, `design.md`, `release.md`). The record is `docs/adr/roadmap-run-preopens-sessions.md`,
cited `ADR [roadmap-run-preopens-sessions]`; no task numbers it, bumps a version, writes a
`CHANGELOG.md` line, moves a CI pin or edits the `ADRs:` list of `openspec/config.yaml`: the delivery
writes them at the merge (`release.md`, ADR 0034).

Work only in this change's worktree, on its branch. Every name, text, field, rule and test is in
`design.md` (D-1 to D-17, the tables of D-15); the implementer copies them and makes no design choice.
Test first in every task that adds a test: write it, run it on the code before the task and see it
fail, then make it pass. Before a test is changed, name its invariant, the layer that owns it and the
suite it lives in (CLAUDE.md; D-15's first table names them for every pinned test this change edits or
removes). Run test files through `node scripts/test-suite.mjs <file>`, or with a name pattern
(`node scripts/test-suite.mjs --test-name-pattern="<pattern>" <file>`), never a bare `node --test`; on
macOS set `TMPDIR=/var/tmp/devkit-suite` for every suite run, and run nothing while a whole-suite run is
on the machine. A task that adds, moves or removes a test file edits `scripts/test-map.json` in the same
working tree, so the two land in one commit (CLAUDE.md). No check reads a commit or a range ending at
`HEAD`: compare with `git diff origin/main` and `git status --short`. Leave no scratch file in the tree.

Every gate is one backticked command, run as written; each `&&` part is its own `pass` row in
`evidence.md`, a selective part with the run's `selected` lines and its `suite:` line (CLAUDE.md), and
its output saved under `proof/`. No gate runs the whole suite.

Order with the siblings: the files this change edits are listed in `proposal.md`; the coordinator
states the order against `coordination-cleanup` and any train change on `roadmap-loop.mjs`,
`run-file.mjs` or `guard.mjs` at plan approval (D-17). A later merge of `origin/main` that moves a name
this plan states edits `proposal.md`, `design.md` and `tasks.md` in the merge's commit (CLAUDE.md).

| AC | Tasks |
| --- | --- |
| AC-1 | 1.0, 1.1, 1.3, 1.4, 1.8, 2.6 |
| AC-2 | 1.0, 1.5, 1.8, 2.1, 2.2, 2.6 |
| AC-3 | 1.0, 1.6, 1.7, 1.8, 2.6 |
| AC-4 | 1.5, 1.8, 2.3, 2.6 |
| AC-5 | 1.6, 1.7, 1.8, 2.1, 2.2, 2.3, 2.6 (in part) |
| AC-6 | 1.1, 1.3, 1.4, 1.7, 1.8 (unit tests T-8 to T-16, T-18, T-19, T-24); the live proof is the Workflow follow-up (the first real run after the merge) |
| AC-7 | 1.3, 1.4, 1.8, 2.6 |
| AC-8 | 2.7, 3.1 |
| AC-9 | 1.3, 1.8 |
| AC-10 | 1.0, 2.1, 2.6 |

## 1. Sessions at the typed turn, the wait and the order (phase 1)

- [x] 1.0 Conductor: the probe on the host (D-16, "The probe"), before any code, in the scratch project
  `$HOME/devkit-proof/preopen-scratch` with its bare origin `$HOME/devkit-proof/preopen-origin.git`
  (created here; this branch's packs are installed in it only at task 2.6). Write
  `proof/probe-input.json` with D-16's input first; the coordinator asks the owner for one typed
  message in a session of the scratch project, on whose turn that session calls
  `mcp__ccd_session__start_session` with that input exactly. Record in `proof/probe.txt` the five
  sections D-16 names (the tool's answer; the first message, copied whole into
  `proof/probe-first-message.txt`; the starting session's turn at the probe's end; one `SendMessage`
  and the probe's `probe woken: ...` reply; one `mcp__ccd_session_mgmt__list_sessions` answer, run
  with `{ "include_archived": false, "limit": 500 }`, which D-12 step 1 no longer uses). Stop rule
  (D-16): any of its six conditions stops the phase before task 1.1 and the coordinator is asked; when a field or shape differs from `design.md`'s
  host facts, `design.md` (host facts, D-3, D-12 step 1) and this file are revised and the plan
  approved again before task 1.1. Check: every section of `proof/probe.txt` shows what D-16 states for
  it, and `proof/probe-first-message.txt` exists.
  Result: `proof/probe.txt` (2026-12-06), no stop condition held; the unlinked list overflowed: D-12 step 1 revised.
- [x] 1.1 The run file (D-1): in `plugins/openspec/hooks/run-file.mjs`, the fields `items`, `orders` and
  `wakes` in `emptyRun` and `readRun`/`readConductor` (an entry kept only when whole), `ended.task` that
  may be null, `isConducted(run)` with its end test (an items run whose `ended` is set is not
  conducted), `endRun` ending an items run with `task: null` and no `@run` line, `localFacts`'
  `boarded` judged with `isConducted` in place of `r.task !== null` (D-1, D-11: `conduct`'s train step
  of task 1.7 needs it), and the exports D-1 names (`holdReady`, `trainReady`); in `plugins/openspec/hooks/change-loop.mjs`, `OUTLIVES` gains the
  three fields. In the same working tree, because `roadmap-loop-followups.test.mjs` is in the `direct`
  list of `roadmap-loop.mjs` and fails as soon as `emptyRun` holds an undocumented field (D-14): the
  Note of D-14 appended to `docs/adr/0013-the-roadmap-coordinator-is-the-owners-session.md`, and the
  run-file test of `plugins/openspec/hooks/roadmap-loop-followups.test.mjs` (589 to 620) edited as
  D-14 and D-15's row say. Create `plugins/openspec/hooks/roadmap-loop-sessions.test.mjs` with T-1 and
  T-2 (T-2 with the ended items run, the run typed again after it, and the four `boarded` cases of
  `localFacts`: an items run with a `boarded` hold, the same run ended, a run file with neither task
  nor items, a task run), and in the same working tree
  edit `scripts/test-map.json` as D-15's last paragraph says (the new file in `files` of each module it
  imports, of `plugins/openspec/hooks/tick-gate.mjs` and of `plugins/openspec/skills/devkit/SKILL.md`;
  in the `direct` lists of `roadmap-loop.mjs` and of a new `direct` key for `run-file.mjs`, which also
  lists `roadmap-loop-conductor.test.mjs`; `roadmap-loop-conductor.test.mjs` and
  `roadmap-loop-followups.test.mjs` in `files` of `SKILL.md`; `slow` only when the suite's own rule
  classes the new file so). Check: `node scripts/test-suite.mjs plugins/openspec/hooks/roadmap-loop-sessions.test.mjs plugins/openspec/hooks/roadmap-loop-followups.test.mjs plugins/openspec/hooks/tick-gate.test.mjs`
  passes T-1, T-2, the edited run-file test and the kept `localFacts` test of `tick-gate.test.mjs`
  (260), and `node scripts/test-suite.mjs --own-files --direct`
  lists the new file among its `selected` lines.
- [x] 1.2 The nine message keys (D-13) in `MESSAGES` of `plugins/openspec/hooks/change-loop.mjs`, en
  exactly as D-13's table and pt-BR as D-13 says, with T-26 in `roadmap-loop-sessions.test.mjs`. The
  pinned table tests stay unchanged and pass: `change-loop-next.test.mjs` "no internal term in either
  language" and the `blocked-why.`/`waiting-` reply tests of `roadmap-loop.test.mjs` (D-15). Check:
  `node scripts/test-suite.mjs plugins/openspec/hooks/change-loop-next.test.mjs plugins/openspec/hooks/roadmap-loop.test.mjs plugins/openspec/hooks/roadmap-loop-sessions.test.mjs`
  passes.
- [x] 1.3 The typed `run` and `started` (D-2, D-3, D-4) in `plugins/openspec/hooks/roadmap-loop.mjs`:
  `--live <id>` and `--live-unknown` (the live flags the whole answer, the two together refused),
  `run --recorded` writing nothing, `--after` refused as unknown, the task report, `installTaskAction`
  and the task copy removed from `runCmd`, a task left in the run file cleared and named with
  `roadmap-task-left`, `sessionNeed`, `itemPromptOf`, the `start-session` actions with D-3's input, the
  entries of ids no longer queued dropped (D-1, a typed run after the end), `runCmd`'s `stop` judged
  with `isConducted` (D-11's row), and the `started --roadmap` verb reading the JSON array on stdin;
  T-3 to T-10, T-28 and T-29 in `roadmap-loop-sessions.test.mjs`, one test per condition and label of
  `sessionNeed` with its negative (an item whose `after:` is unmet still gets a session, T-5; an item
  on another machine gets none, T-6; a retype starts only the gaps and, after the end, keeps only the
  queued items, T-8, T-9; `run --recorded` lists only recorded open entries and writes nothing, T-29;
  a host refusal is recorded and listed, a body that is no JSON array and a
  `--after` are refused with nothing written, T-10; no scheduled task, T-28). Check: those tests pass
  with `node scripts/test-suite.mjs plugins/openspec/hooks/roadmap-loop-sessions.test.mjs`.
- [x] 1.4 The pinned tests of the typed run (D-15's first table), each changed as its row says:
  in `plugins/openspec/hooks/roadmap-loop-conductor.test.mjs` the helpers `installs` and `installed`
  removed and `conducted()` (402 to 407) made with `doRun` then `patchFile` of `task`, its id from the
  file's `taskIdOf(root)` (line 207), returning `{ root, id }` as before (its 55 uses keep their
  bodies), the tests at 215, 233, 246, 262, 273 and 283 removed, 297 kept, 306 replaced by T-7, 327
  edited to keep `items`, `orders`, `wakes`, 346 to 386 moved to `conducted()` with 386 asserting no
  `install-task` action and no scheduled-task verb; in `plugins/openspec/hooks/roadmap-loop.test.mjs`
  line 860's actions become three `start-session` actions (a, b, c). Check:
  `node scripts/test-suite.mjs plugins/openspec/hooks/roadmap-loop-conductor.test.mjs plugins/openspec/hooks/roadmap-loop.test.mjs`
  passes, and `grep -n "installs(\|installed(\|install-task" plugins/openspec/hooks/roadmap-loop-conductor.test.mjs`
  shows only the negative assertions of 386 and T-28's kind.
- [x] 1.5 `item-turn` (D-5) in `roadmap-loop.mjs`, its rules in D-5's order (replaced, order missing,
  stopping, claimed, held, claim), writing nothing before the claim; T-11 to T-16 in
  `roadmap-loop-sessions.test.mjs` (T-12: no order gives the waiting line, the run file byte-equal, and
  no folder, branch or worktree). Check: those tests pass with
  `node scripts/test-suite.mjs plugins/openspec/hooks/roadmap-loop-sessions.test.mjs`.
- [x] 1.6 The pure rules `orderReady` (D-8) and `wakeDue` (D-9) in `run-file.mjs`, with T-17 and T-18:
  one test per condition of D-8 and of D-9 and its negative, as their rows list (the tick's place rule
  `live + pending < places` with `heldPlaces` read only through a `place` hold; a claimed change that
  is also occupied fills one place; an item whose `after:` is unmet gets no order; an ordered item gets
  no second order; a session marked lost gets none; the train first). Check: those tests pass with
  `node scripts/test-suite.mjs plugins/openspec/hooks/roadmap-loop-sessions.test.mjs`.
- [x] 1.7 `conduct --roadmap --session` (D-6) with the shared helper `sweepAndDelegate` extracted from
  `tickCmd` and called by both, the message of D-7 (`itemMessageOf`), the order recorded before it is
  printed, the wake-ups, the train claim only when `trainReady` holds under the lock, and the `lost`
  verb (D-6, `lost`), and the load line in `lines` (D-6 step 7, the existing `roadmap-held` key);
  T-19 to T-25 in `roadmap-loop-sessions.test.mjs` (T-19 with the load line and its three negatives;
  T-20 with a boarded change of the items run, which `localFacts` of task 1.1 reads as boarded, and
  the busy train claim's negative; T-21 also holds `tickCmd`'s `record-delegated` for a task run unchanged; T-22 with the end
  of an items run, by `conduct` and by `run stop`; T-24 with `lost`'s unknown id, no session and already
  lost). Every tick test of `roadmap-loop-conductor.test.mjs` stays as it is and passes. Check:
  `node scripts/test-suite.mjs plugins/openspec/hooks/roadmap-loop-sessions.test.mjs plugins/openspec/hooks/roadmap-loop-conductor.test.mjs`
  passes.
- [x] 1.8 The skill (D-12) in `plugins/openspec/skills/devkit/SKILL.md`: the `## Roadmap` first
  paragraph, `### The typed command` steps 1 to 8 (step 1 with `run --recorded`, the `list_sessions`
  input, the listed rows' `sessionId` and `state`, and the `get_session` lookup with its row's `state` and
  `live`, exactly as D-12 says, as `proof/probe.txt` showed them), the places bullet of
  `### What stays`, the new `### An item's session` after `### What stays` and before `## Status`, the
  last sentence of `## Train` and the `## Never` items, with `### A tick` and the frontmatter
  (`disable-model-invocation: true`) not edited; T-27 in `roadmap-loop-sessions.test.mjs` (it pins
  `run --recorded`, `"linked": true`, `"include_archived": false`, `"limit": 100`, `sessionId`,
  `"failed"`, `mcp__ccd_session_mgmt__get_session` with `"session_id"` and `live` true, each case that
  sends a recorded session to the lookup (100 rows, not a JSON array, the tool errs or does not load,
  outside the family), `--live-unknown` only when `get_session` does not load, and no `"limit": 500`).
  The skill pins of D-15 changed as their rows say: in
  `roadmap-loop-conductor.test.mjs` 2050 removed, 2059 rewritten (T-27's typed part), 2181 edited to
  D-12's Never item, 2151 kept; in `plugins/openspec/hooks/roadmap-loop-followups.test.mjs` 574 to 585
  restricted to the tick part. Check:
  `node scripts/test-suite.mjs plugins/openspec/hooks/roadmap-loop-sessions.test.mjs plugins/openspec/hooks/roadmap-loop-conductor.test.mjs plugins/openspec/hooks/roadmap-loop-followups.test.mjs plugins/openspec/hooks/change-loop-declared-ends.test.mjs plugins/openspec/hooks/stage-models-table.test.mjs plugins/openspec/hooks/guard.test.mjs`
  passes, and `grep -n "disable-model-invocation: true" plugins/openspec/skills/devkit/SKILL.md` prints
  one line.
- [x] 1.9 The kept tests D-15 runs alone after the change to `run` (`remoteVerdict` judging ids with no
  folder): `plugins/openspec/hooks/roadmap-loop-upfront-check.test.mjs`,
  `plugins/openspec/hooks/roadmap-named.test.mjs`, `plugins/openspec/hooks/roadmap-board.test.mjs` and
  `plugins/openspec/hooks/tick-gate.test.mjs`, each run alone with
  `node scripts/test-suite.mjs <file>`, the output in `proof/alone-phase1-<file name>.txt`. Check: each
  file's `suite:` line still reads `0 fail`; of the four files only
  `plugins/openspec/hooks/roadmap-named.test.mjs` is in `git diff origin/main --stat` (taken after the
  branch's last merge of `origin/main`), for its two pins AC-14 and AC-4 (`proposal.md`, Kept tests the
  change replaces), and the other three are not.
- [x] 1.10 Gate: `node scripts/test-suite.mjs --own-files --direct && python3 scripts/check.py` green;
  AC-1, AC-2, AC-3, AC-6, AC-7, AC-9 by their tests (the live proof of AC-1, AC-2, AC-3, AC-4, AC-7
  and AC-10 in full and of AC-5 in part is task 2.6; of AC-6, the Workflow follow-up).

## 2. The locks, the readers, the live run and the documents (phase 2)

- [x] 2.1 The item's session in `plugins/openspec/hooks/guard.mjs` (D-10): `ITEM_LINE`, `itemOfMessage`,
  the item event of `transcriptEvents`, `roadmapRunOf` giving `roadmap item`, and `itemSessionOf`;
  T-30, T-31 and T-39 in `plugins/openspec/hooks/guard.test.mjs` (T-39 holds the text of
  `proof/probe-first-message.txt` from task 1.0 as a constant; a tick envelope, a plain first line,
  a malformed marker and the line in a later message give no item). Check:
  `node scripts/test-suite.mjs plugins/openspec/hooks/guard.test.mjs` passes.
- [x] 2.2 The ask and writer rules of an item's session (D-10): `inDrive` in place of `inTick` at every
  call site, `ask` refusing with `item-never-asks` and `ITEM_ASK_REFUSAL`, the gate-file refusal text of
  D-10 recorded in `tick-refusals.jsonl`; T-32 and T-33 in `guard.test.mjs`, each with its negatives
  (the typed run's session, a plain session, a session whose later message holds the line). The kept
  ask and writer tests of `guard.test.mjs` (2361 to 2392, 2404 to 2612) pass unchanged. Check:
  `node scripts/test-suite.mjs plugins/openspec/hooks/guard.test.mjs` passes.
- [x] 2.3 The stop, hand-off and train pull request rules (D-10): `roadmapStopDecision` and
  `roadmapAgentDecision` in `roadmap-loop.mjs` treating `roadmap item` as a driver, judging with
  `isConducted` (so the typed session of an items run gets the conducted stop rule, not the legacy
  refusal), and sending the typed session that holds the train claim to the train's stop; the train
  pull request rule of `guard.mjs` (`liveTrainClaim`, `inDrive` in place of `inTick`, its refusal text
  unchanged), which carries the modified requirement "The tick's session that holds the train's claim
  opens the train's pull request" of the `roadmap-conductor` delta; T-34 and T-35 in
  `roadmap-loop-sessions.test.mjs` and T-38 in `guard.test.mjs`, each condition with its negative (an
  item's session with no claim is refused a hand-off; a waiting session may stop; T-38's cases as its
  row lists, the typed run's session holding the claim allowed and an item's session refused). The
  conductor's 1899 stop test and `guard.test.mjs`'s `TRAIN_REFUSAL` (2535) are kept. Check:
  `node scripts/test-suite.mjs plugins/openspec/hooks/roadmap-loop-sessions.test.mjs plugins/openspec/hooks/roadmap-loop-conductor.test.mjs plugins/openspec/hooks/guard.test.mjs`
  passes.
- [x] 2.4 One conducted predicate (D-1, D-10): `conductedOf` of `guard.mjs` reads items and `ended` as
  D-1 says, T-36 holding it and `isConducted` equal on the same run files (an ended items run among
  them), and `guard.test.mjs`'s "conductedOf: some run file ... holds an object task" (2235) edited as
  D-15's row says. Check:
  `node scripts/test-suite.mjs plugins/openspec/hooks/guard.test.mjs plugins/openspec/hooks/roadmap-loop-sessions.test.mjs`
  passes.
- [x] 2.5 The readers of a conducted run (D-11), but `localFacts`' `boarded` and `endRun` (task 1.1)
  and `runCmd`'s `stop` (task 1.3): the board, `ownerWatch`, `testRun`, start anyway and `runFactsOf`
  (in `change-loop.mjs`) through `isConducted`; T-37 (with the ended items run: the owner-watch ends
  `no-task`) and T-41 in `roadmap-loop-sessions.test.mjs`; the conductor's
  owner-watch test (839) edited as D-15's row says. Check:
  `node scripts/test-suite.mjs plugins/openspec/hooks/roadmap-loop-sessions.test.mjs plugins/openspec/hooks/roadmap-loop-conductor.test.mjs plugins/openspec/hooks/roadmap-board.test.mjs plugins/openspec/hooks/tick-gate.test.mjs`
  passes.
- [x] 2.6 Conductor: the live run on the host (D-16, "The live run"; AC-10, and the live proof of AC-1,
  AC-2, AC-3, AC-4 and AC-7 in full and AC-5 in part), already made after tasks 2.1 to 2.5, partial,
  and recorded as text in `proof/live-run.txt`, in the scratch project of task 1.0 with this branch's
  packs at project scope and the roadmap `p1` and `p2 (after: p1)` with one place. Its sections: (1)
  the typed turn, opened by the coordinator session on the owner's typed words
  `6 o que voce achar melhor` with `/devkit roadmap` as the run's first message, starting both item
  sessions at once, each waiting (the run file's `items`, equal `at`, nothing refused or lost; `p2`'s
  one waiting line); (2) the order to `p1` by message (`orders.p1`, no `orders.p2`): `orders.p1.at`
  (14:10Z) is the order, and its `claimedAt` (22:14Z) is the later re-claim made when `p1`'s session
  was woken after the owner's grill answers, not the first claim; (3) `p1` opening its change with
  `change-loop.mjs open` and no typed command in its session (the scratch project's worktree and the
  `open p1` commit); (4) no scheduled task (`"task": null`); (5) `p1`'s grill questions asked and
  answered by the run's session, not by the item's session, and the wake recorded in `wakes.p1`;
  (6) where the run stopped, at `p1`'s plan stage: the app did not read the agents of a project plugin
  from a directory marketplace, installed after the app started and still not read after the app
  restarted (a fresh probe session confirmed it), a host limit, not a rule of this change. It proves
  AC-10 as `requirements.md` words it (two pending items, both sessions started and waiting, then one
  ordered session opening its change). It holds no failure path: what it left open (the end of `p1`,
  the order to `p2`, the `get_session` row and the failure paths (a) and (b)) is the first real run
  after the merge, in the Workflow follow-up, by the owner's decision (`proposal.md`, Deferred live
  proof). `proof/item-first-message.txt` and its read by
  `itemOfMessage` are recorded only if that file exists; the task does not require it. Check:
  `proof/live-run.txt` shows sections 1 to 6 as above.
- [x] 2.7 The documents (D-14) but ADR 0013's Note (task 1.1): `docs/openspec-flow.md` (the roadmap
  section's first paragraph, the new `**The item sessions.**` paragraph, the end-of-run paragraph, the
  train clause of the hook table's "Review and evidence before the PR" row as D-14 says;
  `**The conductor**` not edited), `docs/roles.md` (the roadmap-coordinator "Played today by" line),
  `plugins/openspec/README.md` (the `hooks/roadmap-loop.mjs` row), and the `## Purpose` of
  `openspec/specs/roadmap-conductor/spec.md`; T-40 in `roadmap-loop-sessions.test.mjs`. The ADR
  `docs/adr/roadmap-run-preopens-sessions.md` keeps status `proposed` and the owner's `4 aceito` apart
  from the coordinator's reading (AC-8). Check:
  `node scripts/test-suite.mjs plugins/openspec/hooks/roadmap-loop-followups.test.mjs plugins/openspec/hooks/roadmap-loop-sessions.test.mjs plugins/openspec/hooks/guard.test.mjs`
  and `python3 scripts/check.py` pass.
- [x] 2.8 Gate: `node scripts/test-suite.mjs --own-files --direct && python3 scripts/check.py` green;
  AC-2, AC-4, AC-5 and AC-8 by their tests and documents, and the live proof of AC-1, AC-2, AC-3,
  AC-4, AC-7 and AC-10 in full and of AC-5 in part (task 2.6); of AC-6, the Workflow follow-up.
- [x] 2.9 Review round 1, finding F1 of `reviews/spec-reviewer.md` (the scenario "The stopping run's
  typed session holding the train" of the `coordination-locks` delta): T-42 in
  `plugins/openspec/hooks/roadmap-loop-sessions.test.mjs`, where T-34 lives, pins that
  `roadmapStopDecision` allows the stop of the typed run's session that holds the live train claim
  while the run is stopping (its run word is `stop`). No product code changes: the base already lets
  the stop win (`roadmap-loop.mjs`, `if (current.stopping && !isDriver) return allow('stopping')`).
  Check: `node scripts/test-suite.mjs plugins/openspec/hooks/roadmap-loop-sessions.test.mjs` passes;
  the evidence gate of task 3.4 covers it again.
- [x] 2.10 Review round 1, the ADR's acceptance line: line 4 of
  `docs/adr/roadmap-run-preopens-sessions.md` (`Accepted by:`) cites the owner's own typed words
  `Aprovo o plano e aceito o ADR`, typed in the change's session before the delegated re-approvals,
  as the acceptance, and says the later plan re-approvals were delegated and accept no record
  (ADR 0052). Source of the words, verified by the conducting session: they are the owner's own
  typed message (origin human, not a relay) in the change's own session on 2026-12-06, the Claude
  Code session transcript with session id `158c321f-afca-4c1b-aa27-91671a0ba259`; the transcript is
  outside the repository, so the implementer does not re-read it and quotes the words exactly as
  given here. Line 4 may name that session id and date as the source of the owner's words. The
  status stays as it is and no other line of the ADR changes. Check:
  `python3 scripts/check.py` passes and `git diff` of the ADR shows only line 4 changed.

## 3. Validation (phase 3)

- [x] 3.1 `openspec validate roadmap-run-preopens-sessions --type change --strict`,
  `python3 scripts/gen-catalog.py --check`, `node plugins/compozy/kit/scripts/gen-agents.mjs --check`
  and `claude plugin validate .` pass. Check: each exits 0, outputs in `proof/validate.txt`.
- [x] 3.2 Conductor: when `origin/main` moved since `ad0204d4`, merge it, its conflicts handed to the
  tdd-implementer; a moved name or shape edits `proposal.md`, `design.md` and `tasks.md` in the merge's
  commit, and a rule of the base joined with a rule of the branch gets a test of each side before the
  next review round (CLAUDE.md). Check: `git merge-base --is-ancestor origin/main HEAD` exits 0.
- [x] 3.3 Conductor, the simulated train head (`devkit.delivery.train_head`, ADR 0046), since the change
  adds a decision record: after the last commit outside `openspec/` and with no uncommitted file outside
  `openspec/`, run
  `node plugins/openspec/hooks/train-head.mjs --output openspec/changes/roadmap-run-preopens-sessions/proof/train-head.txt`
  from the worktree, as a background command of the tool, never with a shell `&`, its JSON saved in
  `proof/train-head-run.txt`; run it again after any later commit outside `openspec/`. Check: the JSON's
  `result` is `passed` with exit 0 and `numbered` names the record, and
  `node plugins/openspec/hooks/deliver-check.mjs roadmap-run-preopens-sessions` reports no missing train
  head row once the pr-verifier wrote it.
- [x] 3.4 Gate: `node scripts/test-suite.mjs --own-files && python3 scripts/check.py` green; AC-1 to
  AC-10.

Evidence, for the evidence stage after the gate (the pr-verifier writes `evidence.md`; this is what it
copies): each gate part of 1.10, 2.8 and 3.4 as its own `pass` row with its `selected` and `suite:`
lines; `proof/probe.txt` with every section of task 1.0; `proof/live-run.txt` with sections 1 to 6
of task 2.6 (a partial run that holds no failure path; those are the Workflow follow-up); the outputs of 1.9 and 3.1; the train head row from
`proof/train-head-run.txt`. The evidence is committed before the first
review round.

## Workflow follow-up

- The delivery numbers ADR [roadmap-run-preopens-sessions] and writes the release of `release.md` at
  the merge.
- Retro roadmap line: item sessions on other machines (AC-9 lists them without a session today).
- Retro roadmap line: delete the tick's code, its prompt hook and the task fields (ADR
  [roadmap-run-preopens-sessions] decision 10).
- Retro roadmap line, when the live run shows it: the review round's Workflow path inside an item's
  session (D-12).
- The first real run of `/devkit roadmap` after the merge, in a project where the app loads the packs,
  proves what the live run of task 2.6 left open: `p1`'s end, the order to `p2`, the `get_session` row,
  and the two failure paths, (a) a start the host refuses on a turn the owner did not type and (b) a
  closed session, `lost`, and the second typed command starting a session for that item only (AC-6);
  covered here by T-8 to T-16, T-18, T-19 and T-24. It follows D-16, "The first real run after the
  merge". The deferral of this live proof past the merge is the owner's decision, made through his
  typed delegation of plan approvals to the coordinator
  (`REVISE SUAS ORDEM INICIAIS, QUAL É O SEU PAPEL AQUI E FACA ELE, NAO ME PESSA APROVACOES IMBECIES!`,
  relayed by the coordinator; a delegated gate as ADR 0044 decision 6 allows), recorded in
  `proposal.md`, Deferred live proof; until that run the unit tests above carry those rules.
- Retro roadmap line: a wake that `conduct` recorded in `wakes` but the run's session did not send is
  not redone until its key changes (found in the live run of task 2.6: `p1`'s wake was held because
  the agents were missing).
- Retro roadmap line, open question from review round 1 (F1): whether a stopping run's session that
  holds the train claim should release the claim or hand it over, instead of only being allowed to stop.
- Archive the change after the project's review requirements are satisfied.
