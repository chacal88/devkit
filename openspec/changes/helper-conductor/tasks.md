<!-- devkit-stage tasks result=passed attempt=12 commit=cb27477100c0a3c5054da1404309153220775a73 -->
# Tasks

Change: `helper-conductor` · Date: 2026-11-28 · Owner: Kaue (chacal88) · Base: `origin/main` at
`6f03a57` (the branch was opened on it), with `origin/multi-roadmaps` (its phases 1 to 6) merged at
`89bb20fd` and again at `2118f295`, `origin/main` merged at `4bf1ba8` before phase 4, and `origin/multi-roadmaps` (its review round 1, carrying
`origin/main`) merged again after phase 5, splitting `stage-models`, `change-loop`, `delivery-train` and
`roadmap-loop-upfront` test files, then `origin/main` at `9534776` (train 29, `multi-roadmaps` landed with
ADR 0039), then `origin/main` at `e1a8a7b` (`git rev-parse MERGE_HEAD` of that merge:
`round-29-link-and-criteria-fixes` landed with ADR 0040, `split-roadmaps` moved the roadmap lines to
`openspec/roadmaps/`, devkit-openspec 0.55.0 and devkit-core 0.18.7; this record numbered 0041 at
`af6cb407`, the next free number, and 0044 by the coordinator's assignment after the merge of `git-seam-tests` (its record takes 0041); the joined board condition is D-36), then `origin/main` at `9542659a` (`coordination-panels` landed
with ADR 0042 and the board's one placing `boardPlaces`, `compozy-driver-gaps` with ADR 0043; the
rules joined are D-40, their tests in `roadmap-board.test.mjs` and `guard.test.mjs`) · PRD / tech spec: n/a (`proposal.md`, `design.md`, `requirements.md` at attempt 8,
`decisions.md`, `release.md`, the phase 1 proof under `proof/`). This is the revision phase 1's
decision point asked for (`proof/decision.md`), brought in line with that merge: one run file and lock
per roadmap, one scheduled task per project (design D-2 to D-8), and field fact 13 (D-25, task 2.15).

"The record" is `docs/adr/0044-helper-conductor.md`, cited `ADR 0044` everywhere outside
test and fixture files; no task numbers it, renames it, bumps a version, writes a `CHANGELOG.md`
line or moves a CI pin line: the delivery writes them at the merge (`release.md`, ADR 0034). No test
or fixture cites the record (they are outside the citation rewrite).

Work only in this change's worktree, on its branch. Every name, text, field, rule and test is in
`design.md` (D-1 to D-40); the implementer copies them and makes no design choice. Test first in
every task that adds a test: write it, see it fail on the code before the task, then make it pass.
Before a test is changed, its commit names its invariant, the layer that owns it and the suite it
lives in (CLAUDE.md); D-15's table gives the class of each pinned test. A task that adds, moves or
removes a script or a test edits `scripts/test-map.json` in the same commit. Leave no scratch file in
the tree, and end every task with `git status --short`.

Every gate is one backticked command, run as written; the flow runs each `&&` part on its own. The
selective part is its own `pass` row in `evidence.md`, with the run's `selected` lines and its `suite:`
line (CLAUDE.md). Run each whole-suite run (6.7) as a background command of the tool, never with a
shell `&`, with no other suite on the machine, and record `uptime` beside it.

Phase 1 is a decision point. Probe 2 has run (`proof/p2-result.md`) and its answers are settled
facts of D-1: prompt form S-B with no entry skill, the envelope, every hand-off in the background,
the review round's `workflow` path, a run's status that is no lock. Phases 2 to 6 start once task
1.4 has recorded them in `proof/decision.md` and the plan's approval of this revision is recorded.
Task 3.6 is the headless half of a second decision point, before phase 4 (done, no stop case held,
`proof/p5-empty-tick.md`). Its scheduled half is task 6.1, after phases 4 and 5 are built: a scheduled
firing that does not pass through `UserPromptSubmit`, a blocked firing the app counts as a model call,
or a note that does not reach a task's session sends the plan back to the planner, the readiness
review and the owner's approval from phase 6, with phases 4 and 5 built (D-1, the residual risk the
design accepts and prices). None of those three cases occurred on the scheduled firings of the real
runs (`proof/p5-empty-tick.md`, "Scheduled firing").

The last column says, for each acceptance criterion, whether a real run on the owner's Mac proved it
("real run") or only the unit tests its tasks name do ("unit tests only"), as
`proof/real-run-summary.md` reads it claim by claim after round 5; each part that is unit tests only
and needs a later real run is a line of `openspec/roadmaps/coordinator.md`, "Round 30".

| Id | Slug | Tasks | Proven by (`proof/real-run-summary.md`) |
|---|---|---|---|
| AC-1 | `first-real-run` | 1.1 to 1.4, 1.8, 1.9, 3.6 | real run (`proof/p0-delete.md`, `p1-hooks.md`, `p2-result.md`, `p5-empty-tick.md`) |
| AC-2 | `one-typed-command` | 2.4, 4.2, 6.1 | real run for the script call the typed command makes; the command typed twice: unit tests only |
| AC-3 | `empty-tick-refused` | 2.17, 3.1, 3.6, 6.1 | real run |
| AC-4 | `tick-claims-one` | 2.5, 2.6, 4.1, 6.1 | real run |
| AC-5 | `resume-from-files` | 2.5, 2.6, 6.2 | real run |
| AC-6 | `no-owner-box` | 2.6, 3.3, 4.2, 4.3, 6.1 | real run |
| AC-7 | `waits-for-owner-one-place` | 2.6, 2.7, 2.9, 4.2, 4.5, 6.1, 7.16 | real run for the owner line and its request; the owner's typed answer and the next tick going on: unit tests only |
| AC-8 | `delegation-quoted` | 2.2, 2.7, 3.4, 4.4, 6.3 | real run for a gate not delegated (never recorded); a delegated gate recorded with its quoted words: unit tests only |
| AC-9 | `task-ends-blocked` | 1.2, 2.4, 2.5, 2.7, 3.1, 4.2, 4.5, 6.1 | real run for the end, the blocked firing and the `@run` line recorded; the line said in the typed session and the one-click delete: unit tests only |
| AC-10 | `sessions-removed` | 5.1 to 5.5, 6.6, 7.16 | the checks of 6.6 and their greps (no run needed) |
| AC-11 | `places-cap` | 2.1, 2.5, 3.1, 6.1 | real run |
| AC-12 | `adr-recorded` | 1.10, 4.1, 4.3, 5.6 | the record and its adr-reviewer pass (no run needed) |
| AC-13 | `compozy-untouched` | 5.7, 6.7 | the whole suite of 6.7 (no run needed) |
| AC-14 | `request-file-channel` | 2.3, 2.7, 3.4, 6.3 | real run for a decision request and its answer file; a grill question as a request file: unit tests only |
| AC-15 | `periodic-check` | 2.4, 2.5, 6.1, 6.2 | real run |
| AC-16 | `approval-summary` | 2.3, 2.7, 4.4, 6.3 | real run for the request's summary within 12 lines; the recorded approval's quote and 200 characters: unit tests only |
| AC-17 | `sibling-order` | 2.8, 4.4, 6.3 | unit tests only |
| AC-18 | `train-dispatch` | 2.9, 4.2, 6.4, 7.12, 7.13, 7.15 | real run |
| AC-19 | `open-precheck` | 2.10, 4.2, 6.4 | unit tests only (the id `open` refuses: real run, `proof/run-real-3.md`) |
| AC-20 | `escalation-rehand` | 2.11, 4.2, 6.4 | unit tests only |
| AC-21 | `machine-split` | 2.12, 6.4 | unit tests only |
| AC-22 | `test-capacity` | 2.14a, 2.14, 2.15, 4.2, 4.6, 6.4, 6.5 | real run (the ledger, the train suite through `test-run`, the archive pull request on its checks after `live-check`); the merge step held while a train is under way: unit tests only |

## 1. The real run and the decision point (phase 1)

- [x] 1.1 Conductor: set up the probe project of D-1: `/var/tmp/devkit-hc-probe/project` (a clone of
  this branch's head), `/var/tmp/devkit-hc-probe/bin/probe-gate.mjs` and the project's
  `.claude/settings.local.json` with the probe `UserPromptSubmit` hook and `DEVKIT_HOOK_LOG`. Nothing
  of it is committed. Check: `git -C /var/tmp/devkit-hc-probe/project status --short` lists only the
  settings file; this worktree's `git status --short` is clean.
- [x] 1.2 Conductor: P-0, the delete before any create: create `devkit-hc-probe-0`, remove it, list.
  Write `openspec/changes/helper-conductor/proof/p0-delete.md` (the tool names, the calls, the list
  before and after). Check: the last list shows no `devkit-hc-probe-` task; on no way to remove a task,
  stop at 1.9 with the stop-and-revise case.
- [x] 1.3 Coordinator's session: probe 2 on the owner's Mac (done 2026-11-28:
  `openspec/changes/helper-conductor/proof/p2-result.md`, run `local_b35eeb53-…`, status
  `succeeded`). A one-time task
  `devkit-helper-conductor-probe-2`, working folder `/Users/kauesantos/Documents/devkit`, with the
  prompt of `openspec/changes/helper-conductor/proof/probe-2-prompt.md` verbatim (the envelope, the
  slash command, the nested agent, the Workflow, the hooks, the overlap). Write
  `openspec/changes/helper-conductor/proof/p2-result.md` with the result file's lines verbatim and,
  from `list_task_runs`, the run's status and times and whether it read `running` while step 6's
  background `sleep` lived. The task is a one-time task: it is not deleted by any session (the owner
  removes it with one click, `proof/p0-delete.md`). Check: the file holds every key of the prompt's
  six steps (a `fail:` value counts) and the run's status line.
- [x] 1.4 Conductor: append to `proof/decision.md` a section "Probe 2" naming, each with its
  `p2-result.md` line, the values D-1 settled: the envelope (header, tag, the line
  `devkit-roadmap-tick: <root>`) for D-4 and D-11, prompt form S-B with no entry skill
  (`slash_command: no`), the review round's `workflow` path (`workflow_ran: yes`), every hand-off in
  the background (`nested_agent`), no stop hook refusal seen (`stop_hook_seen: none`), and a run's
  status that is no lock (`list_task_runs`). Check: each of the six is named with its source line.
- 1.5 to 1.7: removed in the revision of 2026-11-28; their probes are task 1.3 (P-2, P-3, P-4a,
  P-4b, P-6's background), task 3.6 (P-5, headless) and task 6.1 (P-5 on a scheduled firing, P-6's
  two runs, the cron, P-7).
- [x] 1.8 Conductor: remove every probe task (P-0's tool), list, and delete
  `/var/tmp/devkit-hc-probe` only after checking the session created it. Append the final list to
  `proof/p0-delete.md`. Check: no `devkit-hc-probe-` task in the list.
- [x] 1.9 Conductor: write `proof/decision.md` (D-1): Helper A, Helper B or stop-and-revise, S-A or
  stop-and-revise, the envelope regex D-4 will use, the cron, the remove tool and the notification
  tool, each with the proof file and line it rests on. Check: every case of D-1's list is named true
  or false with its source.
- [x] 1.10 Gate: `node scripts/test-suite.mjs --own-files && python3 scripts/check.py` green (it
  selects no test: only `openspec/` files changed); `proof/decision.md` names the prompt form and the
  review round's path from `proof/p2-result.md` (task 1.4); the record holds this revision's decisions
  (the adr-author's revision of decisions 1, 3, 9, 10 and 13 and the ADR 0008 and ADR 0022
  amendments), and the plan's approval of this revision is recorded. AC-1 (in part), AC-12 (in
  part).

## 2. The bookkeeping and the verbs (phase 2)

Order (coordinator's word of 2026-11-28): the tasks that only add files ran first, before the change
`multi-roadmaps` merged: 2.2, 2.3, 2.14a and 2.17, then the gate 2.18 (done). They edit none of the
files `multi-roadmaps` edits (`guard.mjs`, `run-file.mjs`, `roadmap-loop.mjs`, `change-loop.mjs`,
`deliver-check.mjs`, `conduct-check.mjs`, `status-line.mjs`, the devkit and ship-change `SKILL.md`,
`docs/openspec-flow.md`); they only import from them. `multi-roadmaps`' phases 1 to 6 are merged at
`89bb20fd` (`runFilePath(cwd, roadmap)`, `runLockPath`, `runFiles`, `runFileOfChange`,
`parseRoadmapArgs`); every other task of phases 2 to 6 starts on the coordinator's word, on that code.

- [x] 2.1 The run file (D-2, D-3): in `plugins/openspec/hooks/run-file.mjs`, `emptyRun` and `readRun`
  with `task`, `ended`, `queue`, `claims` (`{ session, at, heartbeat }`), `holds` (`elsewhere` with
  its 30-minute `recheckAt`, `delegated` with its gate and quote), `ownerWaits` (the `@train` and
  `@run` keys kept), `train` (its `hold` with `recheckAt`); the removed fields not read;
  `CLAIM_STALE_MS`; `tickReady(run, facts, now)` with every rule of D-3 (`no-task` after the end,
  `stopping` and `stopping-busy`, `archived` holds counting for `done`, rule 4a with
  `facts.train.hold`, rules 2 and 4a reading `facts.train`, `facts.trainOwnerWait` and
  `facts.boarded`, never `run.train`); `commonDirOf`, `localRunFilePath(root, roadmap = 'default')`
  (the per-roadmap form of `runFilePath`, `run-file.mjs:23-29`: `roadmap-run.json` for `default`,
  `roadmap-run-<name>.json` for a named one) and the new `localRunFiles(root)` (`node:fs` only,
  mirroring `runFiles`, `run-file.mjs:35-41`: the default always, then every `roadmap-run-<name>.json`
  with `isRoadmapName(name)`, sorted by name; `[]` with no common dir) in
  `plugins/openspec/hooks/guard.mjs`, re-exported by `run-file.mjs`, and `localFacts(root, run, env)`
  with `node:fs` only, `heldPlaces` the `run.occupied` ids that are open, `train` and
  `trainOwnerWait` from the default run file and `boarded` over every listed run file with a task
  (D-3), and the prune of `run.occupied` to the open ids that `tick` and `helper-next` run before
  `placeDecision`; `limitOf` and `DEFAULT_LIMIT` moved from `roadmap-loop.mjs:64-73` and re-exported
  there; `RECORD_FIELDS` of `runFileOfChange` (`run-file.mjs:43`) gains `claims`, `holds` and
  `ownerWaits`, and `records` (`:44`) reads `run.queue.includes(id)` too (D-2). The move of 2.17's
  interim copy (D-4), which this task also extends (2.17 wrote the one-file
  `localRunFilePath(root)`, `tick-gate.mjs:97-99`, and a `tickReady` reading `run.train`):
  `commonDirOf` and `localRunFilePath` go from `tick-gate.mjs` to `guard.mjs`, where
  `localRunFilePath` gains its `roadmap` argument and `localRunFiles` is added; `localFacts` and
  `tickReady` go to `run-file.mjs` with D-3's train facts; the hook's main path (`gate`,
  `tick-gate.mjs:272`) reads every run file of `localRunFiles(root)` as D-4 says (passes when any
  listed run passes, blocks when none does, the end's reason only when every listed run is `no-task`
  and one records `ended`, a listed file that does not parse prints nothing); and `tick-gate.mjs`
  deletes its copy, with its minimal copies of `limitOf`,
  `DEFAULT_LIMIT`, `isChangeId` and `CLAIM_STALE_MS` and its building of the run from the parsed
  object, and gets the four functions and `readRun` by its dynamic `import()` after the raw match
  (D-4), `limitOf` coming with `run-file.mjs`, so one copy is left. The hook still reads and parses
  the run file itself before it calls the moved functions: a missing file reads as no run (`no-task`,
  block), a file that exists but does not parse to a JSON object prints nothing, and only a missing
  file or one that parses goes on to `readRun`, `localFacts` and `tickReady` (D-3, D-4), for each
  listed file; so the process cases of `tick-gate.test.mjs` pass unchanged (each uses the default run
  file only), its unit cases change their import line to `guard.mjs` and `run-file.mjs`, and the cases
  whose fixture run file sets `train` write it into the default run file read through `localFacts`.
  New `tick-gate AC-3 ` cases, first seen failing: `localRunFilePath(root, 'alpha')` names
  `roadmap-run-alpha.json`; `localRunFiles` lists the default first (also when its file is missing),
  then the named files by name, leaves out `roadmap-run-Beta.json` and `roadmap-run-stop.json`, and
  gives `[]` with no common dir; as a process, a default run with nothing ready and an `alpha` run with
  an item ready print one note, both blocked block with the first non-`no-task` reason, an `alpha` file
  that does not parse prints nothing, and an ended default run with no `alpha` task gives the end's
  reason. Tests in the new `plugins/openspec/hooks/roadmap-loop-conductor.test.mjs`
  (`conductor AC-4 `, `AC-11 `): each D-3 rule, a broken run file read by `readRun` as `emptyRun()`
  (`no-task` for the `tick` verb, D-3), a non-id queue entry; on one
  fixture repository (a main checkout, two worktrees, one removed folder) `localRunFilePath` equals
  `runFilePath` from the main checkout and from a worktree, for `default` and for `alpha`,
  `localRunFiles` equals `runFiles` with a named run file present, `runFileOfChange` finds a change by
  its `claims` entry and by its `queue` entry, `localFacts`' `open` equals the change
  folders of `listWorktrees`' paths, and it reads the same with a `PATH` whose `git` exits 1;
  `heldPlaces` counts an `occupied` entry of an open change with no claim, and leaves out one of a
  change no longer open; with an `occupied` entry of a removed change and one place, `placeDecision`
  after the prune gives the place to the next change, as the hook's `tickReady` does. The existing tests that import `limitOf` from `roadmap-loop.mjs` pass
  unchanged. Map: the new test linked to `run-file.mjs` and `roadmap-loop.mjs`, and marked `slow`;
  `run-file.mjs`'s list gains `tick-gate.test.mjs` (the hook calls its functions).
  Check: `node scripts/test-suite.mjs --test-name-pattern="^(conductor |roadmap-loop setting:|tick-gate )"` passes.
- [x] 2.2 The standing answers (D-8): `plugins/openspec/hooks/standing-answers.mjs` and
  `plugins/openspec/hooks/standing-answers.test.mjs` with the seven cases of D-15. Map: a `files` key
  for the module. Check: `node scripts/test-suite.mjs --test-name-pattern="^standing "` passes.
- [x] 2.3 The request files (D-17, D-19): `plugins/openspec/hooks/request-file.mjs` (write, parse, the
  12-line summary refusal, the answer file, the 200-character cut of an approval's words) and
  `plugins/openspec/hooks/request-file.test.mjs`. Map: its `files` key. Check:
  `node scripts/test-suite.mjs --test-name-pattern="^request "` passes.
- [x] 2.4 The typed command and the task (D-5): `run` reads `multi-roadmaps`' words
  (`parseRoadmapArgs`, `[<name>] [round <k>] [<n> | stop]`) and writes that roadmap's run file
  (`runFilePath(start, <name>)`), records its queue (round `<k>`'s lines only when named, written anew,
  never appended) and prints `install-task` (only `run` prints it) only when no run file of `runFiles`
  records a task, else copies the recorded task into its own file; `OUTLIVES` (`change-loop.mjs:901`)
  gains `task`, `queue`, `claims`, `holds`, `ownerWaits`, `train` and `capacity`; `NOT_A_NAME`
  (`guard.mjs:1771`) gains `tick`, with the case `tick` added to `roadmap-named.test.mjs` "D-1
  isRoadmapName refuses …" (class E, D-15) and a `listRoadmaps` case listing `openspec/roadmaps/tick.md`
  invalid; `--after task=installed|exists|refused` on the words' run file; a typed `run` clears that
  file's `ended` and `@run` line; `[<name>] stop` sets `stopping` in that run file only, and with no live claim records the end at once (D-6 rule
  3's record) and prints `roadmap-ended-stopped` with the `@run` line's words; the replies
  `roadmap-task-left` (D-9's new words) and `gate.task-left` in both languages of `change-loop.mjs`
  (grep the tests for the message table's key lists first, CLAUDE.md); the task id, the `*/5` cron
  (or `decision.md`'s) and D-5's two-line S-B prompt, with the task id `devkit-roadmap-tick-…`; `--change-sessions`,
  `--cron` and `--after task=deleted` refused as unknown. Tests `conductor AC-2 `, `AC-9 `: typed
  twice gives one `install-task`; typed after an end with the old task listed gives `install-task`
  whose `exists` report records the same id (no second task); `/devkit roadmap alpha 1` typed while
  the default run records the task prints no `install-task` and `roadmap-run-alpha.json` records the
  same task; typed again from another session the run keeps its task, queue, claims and lines;
  `alpha round 2` queues round 2's lines only; `tick` and `next` never print
  `install-task`; stop with no live claim records `ended` and `task: null`; no decision of `run`,
  `stop` or `tick` names a delete, an update or a run of a task. Check: as in 2.1.
- [x] 2.5 The tick, its claim and its sweep (D-6, D-18): `tick --session`, `tick-recorded`, over the
  run files of `runFiles` (the default first, then the named ones by name), acting on the first run
  each rule matches and printing that run's line (`devkit-roadmap: <places>`, or `devkit-roadmap:
  <name> <places>` for a named run); the sweep; the claim under that run file's `updateRun` and
  `runLockPath` lock (`{ claim: { change, root } }`, no model and no brief); the stale takeover; the
  places cap of each run; rule 3's end (`ended`, `task: null`, and the `@run` line only when no other
  run file records the task) for `done` and for `stopping`, and `stopping-busy`. Tests `conductor AC-4 `, `AC-5 `, `AC-9 `, `AC-11 `, `AC-15 `: two
  items one claim, a live claim left alone, every place with a drive in flight, two `tick` processes
  at once leave one claim, a stale claim taken over, a merged pull request swept; the last archive
  gives `roadmap-ended-done` with `ended.why` `done`, `task: null` and one `@run` line of gate
  `task-left` naming the task id; a stopping run with no live claim gives `roadmap-ended-stopped`
  the same way, with a live claim `{ end: null }`, and with a stale claim the end; after the end
  `tickReady` gives `no-task` and `tick` replies `roadmap-no-run`; with a default run with nothing
  ready and an `alpha` run with `a` ready, `tick` claims `a` in `roadmap-run-alpha.json` and prints
  `devkit-roadmap: alpha <places>`; with both ready it claims the default's item; `alpha` done while the
  default run records the task ends `alpha` with no `@run` line, and the default's later end writes it.
  Check: as in 2.1.
- [x] 2.6 The drive's verbs (D-7, D-14): `helper-next` from `session-next`'s place, load, dependency,
  merge-base and budget logic, on the run file of its change (`runFileOfChange`, a named run's
  included), with D-7's table of ends (a `blocked` end writes its hold and the
  owner line of gate `decision`; an `archived` end its hold and no line; a `delegated` end its hold
  and no gate file written; `run.stopping` the `stopping` end that releases the claim);
  `helper-release`; every `agent` action carrying its stage's model as a lone change's does (no
  `helperModel`). Tests `conductor AC-7 blocked`: the blocked end's line and hold, `answered --gate
  decision` deleting both, the next `tick` claiming the item; an archived end with no line, and the
  last archived end making `tickReady` give `done`; `conductor AC-9 stopping`: a `helper-next` call on
  a stopping run releases the claim and hands nothing. Rewrite the
  class M tests of D-15 that drive `session-next` onto `helper-next` (in
  `roadmap-loop-followups.test.mjs`, `roadmap-loop-upfront.test.mjs` (split by the multi-roadmaps base
  into `roadmap-loop-upfront-check.test.mjs` and `roadmap-loop-upfront-board.test.mjs`),
  `change-loop-remote-state.test.mjs`,
  `change-loop-declared.test.mjs`), each keeping its invariant. Check: as in 2.1, and
  `node scripts/test-suite.mjs --test-name-pattern="^upfront AC-(8|9|10) "` passes.
- [x] 2.7 The owner's place (D-8, D-17, D-19): `request`, `answer`, `owner-waits [--session]`,
  `owner-watch`, `answered` (`--change @run --roadmap <name> --gate task-left` included), `pushed`,
  `record-delegated`, each `--change <id>` verb on `runFileOfChange`'s file; `owner-waits` over every
  run file of `runFiles` (each line with its `roadmap`) and `owner-watch` exiting on a line of any run
  file or when no run file records a task;
  a grill line holds its questions; an approval line its summary; the `@run` line shown once and
  pushed once. Tests `conductor AC-7 `, `AC-8 `, `AC-9 line`, `AC-14 `, `AC-16 `: `owner-watch` exits
  on a new `@run` line and when `task` is null; `owner-waits --session` marks it shown. Check: as in
  2.1.
- [x] 2.8 The siblings (D-20): `siblings --change`, and the `- Siblings:` line the approval adds. Tests
  `conductor AC-17 `, with a test that `deliver-check.mjs` answers the same with and without the line.
  Check: as in 2.1.
- [x] 2.9 The train's claim (D-21, its CLI part): the `boarded` hold, `@train` readiness (rule 4a with
  `facts.train.hold`), the train's claim (`{ claim: { train: true, root } }`) and `ownerWaits['@train']`
  in the default run file only, and `train-end` with every row of D-21's table of ends, a left
  change's hold written in its own run file; `answered`
  and `pushed` with `--change @train`. Tests `conductor AC-18 `: a boarded change gives a train claim
  before any change; no second train while one is live; a departed train's `github` hold dispatches
  nothing before its `recheckAt`; an owner end writes `ownerWaits['@train']` (gate `merge`, and gate
  `decision` for `base-red`) and dispatches nothing until `answered`; a left change with `why: red`
  gets `blocked` with `train-red` and its line, one with `why: conflict` loses its hold and is
  claimable; a boarded change of `alpha` and one of the default run give one train claim, in
  `roadmap-run.json`. Check: as in 2.1.
- [x] 2.10 The check before an opening (D-22): `precheck`, `skip`. Tests `conductor AC-19 `: a parked
  branch on a local bare `origin` fixture is reused, a branch with no folder is `branch-taken`, a skip
  records `skipped` and its request. Check: as in 2.1.
- [x] 2.11 The escalation's re-hand (D-23): the `escalated` hold, its request, readiness on the
  answer file, the plain `helper-next`. Tests `conductor AC-20 `. Check: as in 2.1.
- [x] 2.12 The machines (D-13, conservative): in a conducted run `open` never takes `--machine` and
  a loaded machine holds the item; the push after `open` (`push --what open`); the `elsewhere` hold;
  the takeover of a released or stale claim by a fetch and a worktree from the pushed branch;
  `remoteSessionStartOf` no longer called. Tests `conductor AC-21 ` with two clones of one bare
  `origin` in the test's folder: with the machines setting listing `avel` and this machine loaded,
  the item is held `load` and never opened for `avel`; with this machine holding more open changes
  than `avel`, the item opens here; the claim naming `avel` gives this machine an `elsewhere` hold
  with `recheckAt` 30 minutes, no worktree, no drive and no `occupied` entry, `tickReady` not ready
  before `recheckAt`; at `recheckAt` with the claim released the tick claims it and the worktree is
  added from `origin/<id>`. The class M tests of D-15 that place a change on `avel` in a run with a
  task are rewritten to the same rule (the legacy run file with no task keeps ADR 0020's placement).
  Check: as in 2.1.
- [x] 2.13 ADR 0013's Note (D-2) and the class M test "followups AC-3 run file" reading it. Grep the
  tests for `0013-the-roadmap-coordinator-is-the-owners-session.md` first (D-15's pin rule). Check:
  `node scripts/test-suite.mjs --test-name-pattern="^followups (AC-3|ADR 0014) "` passes.
- [x] 2.14a The test-slot ledger, add-only part of D-25: the new
  `plugins/openspec/hooks/test-slots.mjs` with the exports D-25 names ("The ledger module's
  contract": `SLOTS_LOCK`, `SLOT_STEP_MS`, `slotsPaths`, `readSlots`, `tryTakeSlot`, `releaseSlots`,
  `waitForSlot`), the ledger under `withLockFile` imported from `change-loop.mjs`, where it lives
  today, the dead-pid drop and the train's `trainWaiting`, which holds the gates as well as a change's
  whole suite. This task owns the module and every ledger case; 2.14 adds none. Tests first, seen
  failing, in the new `plugins/openspec/hooks/test-slots.test.mjs` (`capacity AC-22 `), driving the
  module's exports with `DEVKIT_STATE_DIR` a fixture folder, `gates` passed in, an injected `alive`
  and `sleep` and a recording `log`: a second whole suite gets `wait` (`devkit-test: waiting for a
  whole-suite slot (<owner>)`) while the first holds the slot and takes it after `releaseSlots` of
  the first's pid; a train's suite waiting (`trainWaiting` written with its pid) keeps a change's
  suite from taking the slot, and the train takes it first once the slot is free; while the train's
  suite runs or waits a new gate gets `wait` with the line `devkit-test: waiting for the train's
  suite`, and takes a slot after the train's entries are released; the train's suite waits for the
  gates in flight (`devkit-test: the train waits for <n> test runs to end`) and takes the slot when
  they are released, clearing its `trainWaiting`; a third gate waits at `gates` 2 (`devkit-test:
  waiting for a gate slot (2 of 2 in flight)`); `waitForSlot` logs its first wait line once and
  nothing on later rounds, and sleeps `SLOT_STEP_MS` (15 seconds) between rounds; a dead pid's slot
  is taken (with `alive` the default `process.kill(pid, 0)`, on a child that has exited); a ledger
  that does not parse, and a missing one, read as empty; two clones (two `clone` roots) on one
  `DEVKIT_STATE_DIR` share the whole-suite slot; `releaseSlots(pid)` removes that pid's `suite`,
  gate and `trainWaiting` entries and no other. The `test-run` verb, `capacity` in the run file, the
  settings, `DEVKIT_TEST_CONCURRENCY` and the brief's sentence are 2.14's. Map: a `files` key for
  `test-slots.mjs` linking `test-slots.test.mjs`; `change-loop.mjs`'s list is left as it is, because
  the test-map-hub-links AC-3 test (`plugins/openspec/hooks/test-suite.test.mjs:1188`) pins it to its kept readers. Check:
  `node scripts/test-suite.mjs --test-name-pattern="^capacity AC-22 "` passes.
- [x] 2.14 The test capacity (D-25), the rest once 2.14a is done: `capacity` in `emptyRun`/`readRun`
  with `gatesOf` and `concurrencyOf` in `plugins/openspec/hooks/run-file.mjs`; `run --test-gates
  --test-concurrency`; the two `userConfig` settings in `plugins/openspec/.claude-plugin/plugin.json`;
  the `test-run` verb of `roadmap-loop.mjs`, which calls 2.14a's `waitForSlot` with
  `capacity.gates` (D-25's defaults when `capacity` is null) and `releaseSlots` and creates no other
  ledger code and is capped when any run file of `runFiles` records a task (the caps from the
  change's run file when it records one, else, and for `--train`, from the first run file with a
  task, D-25); the ceiling of `DEVKIT_TEST_CONCURRENCY` in `scripts/test-suite.mjs`; the cap sentence
  `helper-next` appends to every `agent` brief. Tests first, seen failing: the verb's cases extend
  `plugins/openspec/hooks/test-slots.test.mjs` (`capacity AC-22 test-run `), run as a process on a
  fixture clone with `DEVKIT_STATE_DIR` a fixture folder: no run file or no `task` in any run file
  runs the command at once with no slot; with only `roadmap-run-alpha.json` recording a `task` a
  default change's gate is capped by `alpha`'s caps; with a run file whose `task` is set it takes its slot, the child sees
  `DEVKIT_TEST_CONCURRENCY=<concurrency>`, and the child's exit code is `test-run`'s; `SIGTERM` to
  `test-run` frees its slot (the ledger has no entry of its pid after it exits); no `--`
  or an empty command exits 3 with nothing taken. `conductor AC-22 ` in
  `roadmap-loop-conductor.test.mjs` (`run` records the defaults, the settings' values, and the
  defaults for `0`, `x` and an unfilled `${user_config.test_gates}`; a typed `run` again rewrites
  `capacity`; every `agent` action of `helper-next` carries the sentence with `--concurrency=<c>`,
  and a lone change's `next` brief does not; a change at its review waiting on GitHub with no claim
  holds a place, a helper at a grill holds none); `suite-capacity AC-22 ` in
  `plugins/openspec/hooks/test-suite.test.mjs` (`DEVKIT_TEST_CONCURRENCY=1` with `--concurrency=2`
  runs one file at a time and the `suite:` line reads `concurrency 1`; `0`, `x` and empty are
  ignored). The class E rows of D-15 for `roadmap-loop setting: the load_limit user setting` and
  `test-suite.test.mjs`'s `BLANK_ENV` in the same commit. Map: `roadmap-loop.mjs`'s list gains
  `test-slots.test.mjs`, and `plugin.json` links `roadmap-loop-followups.test.mjs` (the
  `test-slots.mjs` key is 2.14a's). Check:
  `node scripts/test-suite.mjs --test-name-pattern="^(capacity |conductor AC-22 |suite-capacity |roadmap-loop setting:)"`
  passes.
- [x] 2.15 The `openspec/`-only pull request (D-25): `conductedOf(root)` in
  `plugins/openspec/hooks/guard.mjs` (`node:fs` only, true when some run file of `localRunFiles(root)`
  parses and holds an object `task`); in
  `plugins/openspec/hooks/deliver-check.mjs` `collectState` leaves the `train` facts out and records
  `openspecOnly: true` for a conducted run whose open pull request's files (`prFiles`) are all under
  `openspec/`, at the archive (`:3099`) and the change (`:3152`) sites. Tests first, seen failing, in
  `plugins/openspec/hooks/delivery-train-next.test.mjs` (`train AC-22 openspec-only `; the
  multi-roadmaps base split `delivery-train.test.mjs`), on its train
  fixtures with a run file whose `task` is set: an archive pull request of `openspec/` files only
  gives `enable-auto-merge` under `trunk-auto` and `archive-pr-ready` under `trunk`, never
  `boarded`; `boardedSet` leaves it out; a change pull request with a file outside `openspec/` still
  boards; with no run file, a run file with no `task`, or one that does not parse, the archive boards
  as before; a run file `roadmap-run-alpha.json` with a `task` and a default one with none make the
  run conducted. The merge held during a train (D-25, field fact 13): in `roadmap-loop.mjs`
  `helper-next` turns a merge step (`enable-auto-merge`, `merge`) of a conducted run into the hold
  `github` with `params.why: 'train'` and `recheckAt` 10 minutes while the default run file's
  `train.claim` is live or its `train.hold` is `github`, and releases the claim. Tests first, seen
  failing, `conductor AC-22 train-merge` in `roadmap-loop-conductor.test.mjs`: an archive at
  `enable-auto-merge` with a live train claim gets that hold and no merge step; with the train's hold
  `github` the same; with the train ended (claim and hold null) the next `tick` claims it and
  `helper-next` hands `enable-auto-merge`. The live check (D-25, field fact 13): `delivery.live` in
  `DELIVERY_KEYS` (`guard.mjs:111`) with the unclosed-quote refusal and `liveSetting(block)` beside
  `trainSetting`; `liveChecked` in `emptyRun`/`readRun` (D-2); `helper-next` gives the `live-check`
  step before a merge step of an `openspecOnly` pull request whose head is not `liveChecked[id].head`;
  the verb `live-check --change <id>` (the worktree at the pull request's head or exit 3; `delivery.live`
  through `test-run --change <id> --kind gate`; exit 0 records `liveChecked`, any other exit the
  `blocked` hold `live-docs-red` and its owner line); this repository's `openspec/config.yaml` gains
  `delivery.live` with D-25's command naming the 8 files. Tests first, seen failing, `conductor AC-22
  live-check` in `roadmap-loop-conductor.test.mjs`, with `delivery.live` a fixture command (`sh -c 'exit
  0'`, then `exit 1`): an archive at `enable-auto-merge` gets `live-check` first, then the merge step
  after a passing run; a red run gives the `blocked` hold and the owner line and no merge step; a new
  head runs the check again; with no `delivery.live`, or outside a conducted run, no `live-check`; a
  worktree off the head exits 3 and records nothing; and in `guard.test.mjs` `conductor AC-22 live
  setting`: `liveSetting` reads the key, an unclosed quote is refused, no key gives none. Before the
  edit, grep the tests for `DELIVERY_KEYS` and for helpers that compare the delivery block by its key
  list (CLAUDE.md). Grep the delivery-train and deliver-check tests for `boarded` on an archive
  first; a test that pins the archive's boarding in a fixture with a run file is a row of D-15 edited
  in this commit. Map: `guard.mjs` and `deliver-check.mjs` already link the `delivery-train-*.test.mjs` parts.
  Check: `node scripts/test-suite.mjs --test-name-pattern="^(train AC-22 |delivery-train |conductor AC-22 (train-merge|live-check|live setting))"` passes.
- [x] 2.16 Gate: `node scripts/test-suite.mjs --own-files && python3 scripts/check.py` green; AC-2,
  AC-4, AC-5, AC-7, AC-8, AC-9, AC-11, AC-14 to AC-22 (their code).

- [x] 2.17 The tick's hook module, add-only part of 3.1 (D-4): `plugins/openspec/hooks/tick-gate.mjs`
  with the interim home of D-3's functions (D-4, "The interim copy"): `commonDirOf`,
  `localRunFilePath`, `localFacts` and `tickReady`, exported from `tick-gate.mjs` itself with D-3's
  rules and signatures. It reads the run file itself with `node:fs` and builds the run from the
  parsed object with D-2's type rules for the fields D-3 reads: a missing run file reads as no run, so
  `tickReady` gives `no-task` and the hook blocks; a run file that exists but does not parse to a JSON
  object (empty, not JSON, an array) prints nothing (D-3's last paragraph, D-4). Since `localFacts`
  and `tickReady` are synchronous, the module holds its own unexported minimal copies of what they
  call: `limitOf` and `DEFAULT_LIMIT` (the same lines as `roadmap-loop.mjs:62-71`), `isChangeId`
  (as `guard.mjs:1868`) and `CLAIM_STALE_MS` with its `DEVKIT_CLAIM_STALE_MS` override (D-2); it has
  no import from `roadmap-loop.mjs` or `run-file.mjs`. Its imports follow D-4: Node built-ins at the
  top, and `findRoot` and `optedIn` from `guard.mjs` by the dynamic `import()` awaited on the hook's
  asynchronous main path after the raw match (no synchronous function calls them). Task 2.1 moves the
  four functions to their D-3 homes, deletes the minimal copies and the building of the run, and
  leaves one copy. Tests first, seen failing, in the
  new `plugins/openspec/hooks/tick-gate.test.mjs` (`tick-gate AC-3 `): the unit cases on fixture run
  files, each D-3 rule of `tickReady` (`no-task` before the task and after `ended`, `stopping-busy`
  with a live claim and with a live `train.claim`, `stopping`, `done` with `archived` and `skipped`
  holds, `helpers-full`, each hold kind of rule 5, rule 4a with `train.hold`, `nothing-ready`, a
  non-id queue entry skipped), and on one fixture repository (a main checkout, two worktrees, one
  removed folder) `commonDirOf` from the main checkout and from a worktree equal to the real
  `git rev-parse --git-common-dir` (the one case that runs `git`), `localRunFilePath` null
  with no common git folder, `localFacts`' `archived`, `open` (the removed folder left out) and
  `heldPlaces` (an `occupied` entry of an open change counted, one of a change no longer open left
  out); and the process cases, the hook run with a payload on stdin, with the envelope of
  `proof/p2-result.md` and again with the bare stored prompt, on that fixture repository and with a
  `PATH` whose `git` and `gh` stubs exit 1: every case 3.1 lists except the held place checked
  against the conductor test's `tick`, which needs the `tick` verb and stays in 3.1. No `hooks.json`
  entry yet (3.1 adds it), so nothing of the repository fires the hook. Map: a `files` key for
  `tick-gate.mjs` linking `tick-gate.test.mjs`, and `guard.mjs`'s list gains `tick-gate.test.mjs`
  (the module imports from it; it imports nothing from `roadmap-loop.mjs`). Check:
  `node scripts/test-suite.mjs --test-name-pattern="^tick-gate "` passes.
- [x] 2.18 Gate of the add-only tasks: `node scripts/test-suite.mjs --own-files --concurrency=2 && python3 scripts/check.py`
  green, its `selected` lines recorded. AC-3 (the hook's part), AC-6 and AC-14 (the modules' part),
  AC-22 (the ledger's part).

## 3. The tick's hook, the locks and the blocked tick, headless (phase 3)

- [x] 3.1 The tick's prompt hook (D-4), what 2.17 and 2.1 left: the first `UserPromptSubmit` entry
  of `plugins/openspec/hooks/hooks.json` naming `plugins/openspec/hooks/tick-gate.mjs` (built-ins at
  the top, `guard.mjs` and `run-file.mjs` by dynamic `import()` after the raw match; `readRun`,
  `localRunFiles`, `localRunFilePath`, `localFacts`, `tickReady` (and `limitOf` with `run-file.mjs`)
  from their D-3 homes since task 2.1, which moved `commonDirOf` and the other three out of
  `tick-gate.mjs`, added `localRunFiles` and deleted its minimal copies; the hook's own read and
  parse of each listed run file before `readRun` kept, D-4), and the last case of
  `plugins/openspec/hooks/tick-gate.test.mjs`: a held place blocks as the conductor test's `tick`
  claims nothing on the same run files (a default run and an `alpha` run, each with its place held). The cases 2.17 wrote, listed here as the hook's whole
  contract, pass unchanged: run as a
  process with the envelope of `proof/p2-result.md` (`envelope:`, `envelope_tag:`: the scheduler's
  header, the `<scheduled-task name="devkit-roadmap-tick-…" file="…">` tag, the host's sentence,
  the stored prompt) as the fixture payload's `prompt`, and again with the bare stored prompt, on a fixture repository with a main checkout and a
  linked worktree, and with a `PATH` whose `git` and `gh` stubs exit 1 in every case: the envelope
  with nothing ready blocks (from the main checkout and from the worktree), `stopping-busy` blocks,
  `no-task` blocks (a run file with no `task`, and a missing run file), a run file with `ended` set blocks with the reason naming the deletion in the
  app; an item ready, done and stopping with no live claim print only the tick's note (its
  `additionalContext` naming the payload's session id, the hook's own `CLAUDE_PLUGIN_ROOT` paths, the
  settings from `CLAUDE_PLUGIN_OPTION_*`, and an unset setting left out of the call); any other
  prompt, a tag of another task's name, a first line naming another root, a run file that exists
  but does not parse to a JSON object (empty, not JSON, an array), no common git folder and another root print nothing; the envelope run ends within the hook's 10-second
  timeout, its time recorded in the test's message. Map: `hooks.json`'s list links
  `tick-gate.test.mjs` (the `tick-gate.mjs` key and `run-file.mjs`'s link are 2.17's and 2.1's).
  Check: `node scripts/test-suite.mjs --test-name-pattern="^tick-gate "` passes.
- [x] 3.2 The stop and hand-off locks of a conducted run (D-11): `roadmapStopDecision` with the
  tick's stop rule (a live claim of its session with no hold and no background task refused once
  naming `helper-next` and `helper-release`; a background stage agent or review round allowed, its
  notice waking the session; a drive ended at a delegated gate allowed; nothing claimed allowed; a repeat allowed; the
  typed session allowed with `task` or `ended`), and `roadmapAgentDecision` (a role of the claimed
  change's script and `devkit-core:codebase-researcher` with the claimed change's brief allowed;
  another change's brief, a general-purpose agent and any hand-off with no live claim refused; no
  helper agent allowed). Tests `conductor locks ` for each scenario of "A conducted run's sessions
  stop as its ticks need" and the hand-off scenarios of "In a roadmap run a hand-off names its
  change"; the class K `roadmap-loop lock stop: RS…` and `lock agent: RH…` tests pass unchanged.
  The run detection of a tick's session (D-11): `roadmapRunOf` (`guard.mjs:1479`) reads the first
  user message's scheduler header, `devkit-roadmap-tick-…` tag and `devkit-roadmap-tick: <root>` line
  as a typed `/devkit roadmap tick`, then `multi-roadmaps`' run line; tests `conductor locks envelope `:
  probe 2's first message plus the `devkit-roadmap:` line is a run in `roadmap tick`; with
  `devkit-roadmap: alpha 1` it is the `alpha` run, and its stop rule reads `roadmap-run-alpha.json`; without that line, with another task's tag,
  another root, the line outside the tag, or the text typed in a later message, it is no run; an
  unreadable transcript is no run; the AskUserQuestion refusal of 3.3 holds in that session. No
  `Skill` entry is added. Check:
  `node scripts/test-suite.mjs --test-name-pattern="^(conductor locks|roadmap-loop lock) "` passes.
- [x] 3.3 No question box (D-10): the `PreToolUse` `AskUserQuestion` entry and `guard.mjs ask`. Tests
  in `guard.test.mjs` (`conductor AC-6 ask`): refused in a tick's session, from its main thread, a
  stage agent and a review round's agent; allowed elsewhere; an error lets it through. Check:
  `node scripts/test-suite.mjs --test-name-pattern="^conductor AC-6 "` passes.
- [x] 3.4 The writers (D-8, D-11, D-17): `classify` in `guard.mjs` makes
  `openspec/standing-answers.md` owner-only, `requests/*.answer.md` main-session only, and refuses a
  gate file a tick's session writes with no `record-delegated` for that change and gate. Tests
  `conductor writers ` in `guard.test.mjs`. Check:
  `node scripts/test-suite.mjs --test-name-pattern="^conductor writers "` passes.
- [x] 3.5 The state (change-state delta): `runFactsOf` and `changeState` read claims, holds and lines;
  the class E tests of `change-loop-remote-state.test.mjs` in D-15 edited. Check:
  `node scripts/test-suite.mjs --test-name-pattern="^change-state "` passes.
- [x] 3.6 Conducting session, on `avel` (moved 2026-11-28 by the coordinator's word: a scheduled
  task cannot be pointed at a scratch project, since `create_scheduled_task` takes no working folder
  and a task runs in the project of the session that created it, and installing the hook in this
  repository's settings is ruled out): the blocked tick measured without a task. The scratch project
  of `proof/probe-3-setup.mjs` (`/var/tmp/devkit-hc-tick/project`, the raw payload logger then this
  branch's `tick-gate.mjs` as its `UserPromptSubmit` hooks, `DEVKIT_HOOK_LOG`,
  `DEVKIT_CLAIM_STALE_MS=86400000`, a run file whose one item has a live claim); in it, three
  headless `claude -p "<the D-5 prompt>" --output-format json` runs, bare and in the scheduler's
  envelope of `proof/p2-result.md`, each blocked (`helpers-full`), and one control run with the item
  ready and `--max-turns 2`. Write `proof/p5-empty-tick.md`: per run the exit, the `result`, the
  turns, the API time and the usage (tokens, cost, models); the hook log; the payload forms the raw
  logger saw. Check: the three blocked runs read 0 turns, 0 tokens and cost 0, or `decision.md`
  names the stop-and-revise case; the scratch folder is removed after checking this session created
  it; `git status --short` in this worktree lists nothing of it. The measurement on a real scheduled
  firing (the observations this task held before the move) is task 6.1's.
- [x] 3.7 Gate: `node scripts/test-suite.mjs --own-files && python3 scripts/check.py` green; AC-1,
  AC-3, AC-6, AC-8, AC-14.

## 4. The tick's drive and the texts (phase 4)

Before task 4.1, and again before the delivery, merge `origin/main` into this branch (since `6f03a57`
it changed `plugins/core/skills/review-change/SKILL.md` and `review-round.*`, which task 4.1 edits;
`multi-roadmaps`' later phases or its archive may be on it too), re-read `openspec/config.yaml`, and in
the same commit edit this file's header (its base line) and any task the merge supersedes (CLAUDE.md).

- [x] 4.1 The review round in a tick's session (D-7, D-9; probe 2 ran the Workflow):
  `plugins/core/skills/review-change/SKILL.md` "Which path runs" gains D-9's sentence for the
  scheduled prompt of a conducted run. Grep
  `plugins/core/skills/review-change/scripts/review-round.test.mjs` and the other tests for that
  sentence first; an asserting test is edited in this commit with its invariant named. Tests
  `review-round conductor `: the sentence names `devkit-roadmap-tick:` and keeps "Use the Workflow
  tool for anything but this round" in `Never`. Map: `review-change/SKILL.md` already links
  `review-round.test.mjs`. Check:
  `node scripts/test-suite.mjs --test-name-pattern="^review-round "` passes.
- [x] 4.2 The devkit skill and the tick's drive (D-7, D-9): `plugins/openspec/skills/devkit/SKILL.md`
  `## Roadmap` rewritten as "The typed command" (the task created on the typed turn, the `@run` line
  said once), "A tick" (the drive of D-7: every rule of "The drive", the precheck, the escalation,
  the push after open, the train with its `depart` through `test-run --train --kind suite` (D-21,
  D-22, D-23), its own test commands through `test-run` (D-25), every hand-off in the background
  with the turn ended after it and the drive going on at its notice, the sweep as the only place a
  gate file is written), "What stays"; "A tick" readable whole as a file at the note's path; the `Never` item on crons and tasks; the `argument-hint`; the
  settings list's `test_gates` and `test_concurrency` and `run`'s `--test-gates`/`--test-concurrency`
  (D-25). No skill is added and `devkit` keeps `disable-model-invocation: true`. Tests
  `conductor skill ` for each sentence D-9 names, and `conductor AC-6 skill` / `conductor AC-22
  skill`: the tick's part names `helper-next`, `request`, `helper-release` and `test-run`, never
  names AskUserQuestion but as forbidden, and names no `delete_scheduled_task`,
  `update_scheduled_task` or `run_scheduled_task` but as forbidden; no file of `plugins/openspec/agents/`
  is named `roadmap-helper` and no `plugins/openspec/skills/devkit-tick/` exists; the `roadmap-loop setting` test's loop over `${user_config.*}` keys
  passes. Check: `claude plugin validate .` exits 0 and
  `node scripts/test-suite.mjs --test-name-pattern="^conductor (skill|AC-6 skill|AC-22 skill)"` passes.
- [x] 4.3 The grill and its rule (D-9): step 2c of `plugins/core/skills/requirements-grill/SKILL.md`;
  the rule in `openspec/config.yaml`, `plugins/openspec/schemas/devkit/schema.yaml`,
  `plugins/openspec/schemas/devkit-lite/schema.yaml`, `openspec/schemas/devkit/schema.yaml`,
  `openspec/schemas/devkit-lite/schema.yaml`; the class E test "upfront AC-5 skill: the grill rule..."
  of `guard.test.mjs` and "upfront AC-5 skill: the grill skill and the devkit skill hand the triage..."
  of `change-loop-compozy.test.mjs`. Check:
  `node scripts/test-suite.mjs --test-name-pattern="^upfront AC-5 "` passes.
- [x] 4.4 The `ship-change` rows (D-19, D-20): `plugins/openspec/skills/ship-change/SKILL.md`
  `stop-plan-approval` and `stop-retro-answers`: the summary, the delegated words (written by a
  tick's session in its sweep, after its `record-delegated` action, never in the drive that reached
  the gate), the siblings line, the cron-started sentence. Tests `conductor AC-16 rows`. Check: as in 4.2, and the class K test
  "stage-roles gates: an approved mock-up..." passes unchanged.
- [x] 4.5 The messages and the board (D-9, the roadmap-coordination delta): the new keys in both
  languages in `change-loop.mjs` (before adding them, grep the tests for the key names and for the
  helpers and sample tables that render every key, CLAUDE.md); `boardOf`'s owner block from `ownerWaits` with
  `status-owner-here`, the `@run` line (`gate.task-left` with the task id), the "goes on at the next
  tick" row. Tests `conductor AC-7 board`; the
  message-table parity tests pass. Check: as in 4.2.
- [x] 4.6 The docs (D-16): `docs/openspec-flow.md` (with D-25's test capacity),
  `docs/coordination-design.md`, `docs/roles.md`, `plugins/openspec/README.md` (with
  `test-slots.mjs` and the two settings). Grep the tests for each paragraph's old sentences first; an asserting
  test is a row of D-15 edited in this commit. Check: `python3 scripts/check.py` exits 0.
- [x] 4.7 Gate: `node scripts/test-suite.mjs --own-files && python3 scripts/check.py` green; AC-2,
  AC-4, AC-6, AC-7, AC-8, AC-9, AC-12 (rule, ADR 0008's sentence), AC-16 to AC-20 and AC-22 (texts).

## 5. The removal (phase 5)

- [x] 5.1 The tickets and the change sessions in `roadmap-loop.mjs` and `run-file.mjs` (D-12 rows 1,
  2, 3, 5, `sessionBackground` included; `tickets` and `startedSessions` leave `RECORD_FIELDS`,
  `run-file.mjs:86`, `OUTLIVES`, `change-loop.mjs:901`, and `startedSessions` in `namedByRun`, which the
  state listing's `listingIds` reads, D-3): delete them and every class R test of
  D-15 that tests them (`followups F-3 decide` and `followups AC-13 background` among them, and the
  `roadmap-named.test.mjs` tests D-15's note names, classified and added to the table in this
  commit); edit the class E fixtures,
  `putRun` of `plugins/openspec/hooks/test-fixtures.mjs` (a `shared` file: its edit selects every
  test, so the 5.8 gate runs them all) included.
  Check: `node scripts/test-suite.mjs --test-name-pattern="^(upfront|followups|remote|stage-models) "`
  passes, `node scripts/test-suite.mjs plugins/openspec/hooks/roadmap-named.test.mjs` passes, and
  `node scripts/test-suite.mjs plugins/openspec/hooks/change-state-listing.test.mjs` passes (its
  `listingIds main side` and `roadmap side` tests name ids through `starting`, class K).
  As built (`9191dc3a`, design D-12 "What phase 5 did"): two behaviours are new, each written red
  first: `next --start-anyway` on a conducted run records in `anyway` the changes the load holds now
  (`upfront AC-9 next: start anyway records the changes held by the load now, …`), and the board's
  places taken in a conducted run count the run's `occupied` (the two `upfront D-18 place` tests).
  The push action leaves `next` with `unpushedOf` and `filesPushed`; the `push` verb stays, and the
  three `upfront AC-12` tests of `next` are rewritten onto it (`upfront AC-12 push: …`). The held end
  of a conducted run builds the state's S13 facts from the hold, and the `owner` held branch goes.
  D-15's table gains the rows of the tests the phase deleted or rewrote (the `roadmap-named.test.mjs`
  ones of the note included) and the Class cells of the rows it reclassified.
- [x] 5.2 The session cron (D-12 row 4): `CHECK_CRON`, the prompt, `schedule-check`, `delete-check`,
  `checkCmd`, `check`, the `--check-*` flags; the class R tests `upfront AC-13`, `AC-14`, `AC-15`,
  `AC-16 skill`. Check: as in 5.1.
- [x] 5.3 The session models (D-12, D-14): the step-down actions and their keys; the class R tests of
  `stage-models.test.mjs` (`AC-6`, `AC-7`, `AC-10 with a session per change`; the multi-roadmaps base
  split it, these tests now leave `stage-models-roadmap.test.mjs`), the stage-models
  delta's new scenario as `conductor AC-11 model` in the conductor file. Check:
  `node scripts/test-suite.mjs --test-name-pattern="^stage-models "` passes.
- [x] 5.4 The entry (D-12 rows 8, 9): `ENTRY_SKILL`, `namesEntrySkill`, `skillEntry`, `START_LINE`,
  mode `skill`, the `Skill` entry of `hooks.json`, `changeSessionStopDecision`'s branch; delete
  `plugins/openspec/skills/devkit-session/`; the class R tests of `guard.test.mjs` and
  `change-loop-compozy.test.mjs` ("upfront AC-1 guard: …"), the class E tests of
  `change-loop-declared.test.mjs` that name `devkit-session`, and `SESSION_SKILL_PATH` and
  `SKILL_INPUT` of `plugins/openspec/hooks/roadmap-loop-fixtures.mjs`. Regenerate `docs/catalog.md` with
  `python3 scripts/gen-catalog.py`. Check: `python3 scripts/gen-catalog.py --check` exits 0.
- [x] 5.5 The messages (D-9's removed keys) and `runFactsOf`'s `sessionMode`/`started`. Check:
  `grep -rn 'devkit-start:\|ticket-unknown\|devkit-roadmap-check:' plugins/` prints nothing, and
  `grep -rn 'roadmap-session-\|roadmap-waits-turn\|roadmap-check-\|session-held-owner\|roadmap-woken' plugins/`
  prints nothing, and `grep -rln 'devkit-session' plugins/` prints nothing.
  As built (`9191dc3a`): `docs/openspec-flow.md` loses its three Troubleshooting rows of the removed
  modes (the turn wait, the step-down, the host-default model), and its model paragraph and its state
  paragraph are rewritten without the change sessions (design D-12, D-14); the tests
  `stage-models AC-1 the flow document …` and `stage-models AC-10 … the two model rows` assert it, and
  the `next --start-anyway`, places-taken, push and held-end changes of 5.1 are the same commit's.
- [x] 5.6 The records (D-16): ADR 0021's status line, the `- Amended by ADR 0044` lines
  of ADR 0004, 0006, 0008, 0010, 0011, 0013, 0014, 0017, 0020,
  0022, 0023 and 0026, after the pin rule's grep; the class E test "upfront ADR 0021: the documents follow";
  the class K tests of ADR 0022 and ADR 0026 (`guard.test.mjs` "setup AC-2 records",
  `release-note.test.mjs` "release-note AC-14 texts", its subtest "records: ADR 0022 and ADR 0025")
  run unchanged. Check:
  `node scripts/test-suite.mjs --test-name-pattern="^(upfront ADR 0021|followups ADR 0014|setup AC-2 records|release-note AC-14) "`
  passes.
- [x] 5.7 The map and CompozyOS: `scripts/test-map.json` has no entry for a deleted file and links
  every new test; the CompozyOS tests run unchanged. As built: `9191dc3a` drops the
  `plugins/openspec/skills/devkit-session/SKILL.md` key, and the merge `ce6a9466` adds the `direct`
  keys `request-file.mjs`, `standing-answers.mjs`, `test-slots.mjs` and `tick-gate.mjs` (each listing
  its own test file) with their `DIRECT_ENTRIES` lines in `plugins/openspec/hooks/test-suite.test.mjs`. Check: `node scripts/test-suite.mjs --own-files`
  refuses no map entry, and `node scripts/test-suite.mjs --test-name-pattern="^compozy"` passes
  (AC-13).
- [x] 5.8 Gate: `node scripts/test-suite.mjs --own-files && python3 scripts/check.py` green; AC-10,
  AC-12, AC-13.

## 6. The real run and the checks (phase 6)

Round 2 of 6.1 to 6.4 ran on the owner's Mac (`proof/run-1.md` to `proof/run-4.md`) and found the
defects phase 7 fixes (design D-26 to D-31; D-32 and D-33 from the Mac's run on `5d16c21c`; D-34 from its re-run of 6.4). Tasks 6.1 to 6.4 ran again after
phase 7's gate (7.9), on the recipe `proof/real-run-recipe.md` as D-31 rewrote it: the ids `a`, `b`,
`c` read as `item-a`, `item-b`, `item-c` (ids `open` accepts, D-27), the items run on the full
script (`schema: devkit`), a mid-stage end kills the session's process, and 6.1's regex part is the
record of task 7.7 (both forms stay, D-4). Tasks 6.6 and 6.7 stay ticked for round 2 and ran again in
7.8, again in 7.24 after 7.23, and again in 7.26 after the merge of `origin/main` `9542659a`
(`142bb0a0`) and the two fixes of 7.27 (`3be56614`, `efc08111`). Round 5 (the recipe's section 6c, a fresh scratch project, packs
from `0b889100`) ran after 7.25 (`proof/run-real-6.md`): two items went from their line to ARCHIVED
with no hand step after the setup merge, and the run ended itself `done`.

**The revision of 2026-11-30 narrows tasks 6.1 to 6.5 to what the real runs proved.** Every claim of
their earlier text is read in `proof/real-run-summary.md` against the proof files of round 1 to
round 5 (proven, narrowed or not proven, each with its file and line). No round was started by a
command the owner typed and no answer in any round is the owner's, so the parts only the owner's
typed session gives, and the cases no round reached, are taken out of these tasks: each is named in
its task as "not proven in a real run" with the reason and the unit tests that cover it, and each one
that needs a later real run is a line of `openspec/roadmaps/coordinator.md`, "Round 30". The
revision changes no rule, test or file of the product; a task is ticked because its revised text is
met.

- [x] 6.1 Conductor (the coordinator's session on the owner's Mac, where scheduled tasks run): the
  real run, in a scratch project with the roadmap `item-a`, `item-b` (after `item-a`), `item-c`, on
  the installed packs built from this branch. Narrowed by the revision of 2026-11-30
  (`proof/real-run-summary.md`, "6.1"); proven in the real runs: the script call `/devkit roadmap 1`
  makes, run twice, gives one task (AC-2); a blocked empty firing in `DEVKIT_HOOK_LOG` (AC-3); a
  claim per tick and its drive in the tick's own session, handing each stage one level below it
  (AC-4); never more live claims than the run's places (AC-11); no question box and no
  AskUserQuestion call (AC-6); the tick's stop refused once while its claim had no wait (a `stop`
  line of `DEVKIT_HOOK_LOG`); `item-a`'s review round run as the Workflow (`review.md`'s path line
  `workflow`); the drive's turns each ended after a background hand-off and woken by its notice;
  `item-b`'s and `item-d`'s plan approval as one owner line each, with its request (AC-7, the line); `roadmap stop` by the
  same script call: the run file's `ended`, the next firing blocked in `DEVKIT_HOOK_LOG` with no
  model call, the `@run` line recorded once and the task still listed after the end (AC-9); whether
  the pack settings (`CLAUDE_PLUGIN_OPTION_*`) reach the tick hook, recorded (a project-scope install
  passes none; the note names the defaults, D-30). In the same runs, the scheduled firing measured
  with the hook the plugin registers (moved here from task 3.6), in `proof/p5-empty-tick.md` under
  "Scheduled firing": the firings with nothing ready, each a `block` line, `list_task_runs` reading 0
  turns and no assistant message; one passing firing with its tokens, its model and the note; the
  `*/5 * * * *` schedule accepted; no pause for a tool approval; the payload form the raw logger saw
  (the envelope, never the bare form); none of D-1's three stop-and-revise cases occurred, and D-4's
  two forms both stay (`decision.md`, task 7.7). Not proven in a real run, because each needs the
  owner typing in a session opened in the scratch project (line
  `conductor-real-run-owner-typed`): the command typed twice (unit tests `conductor AC-2 run: typed
  twice gives one install-task` and `conductor AC-2 run: the first typed command`), the owner's typed
  answer of the plan approval in the typed session and the next tick going on (`conductor AC-7
  helper-next: a plan at its approval`, `conductor AC-7 owner-waits`, `conductor AC-7 owner-watch`,
  `conductor AC-7 answered`), the `@run` line said once in the typed session (`conductor AC-9 tick:
  the last archive ends the run`, `conductor AC-7 answered and pushed`), and the owner's one-click
  delete of the task (the host's; `conductor AC-2 run: no decision of run or stop names a delete`).
  Recorded as not taken, as the earlier text allowed (no stop case, no later run): the tokens the app
  shows for a blocked firing (0 turns settle D-1's cost case), the shortest interval, a second run in
  flight and the notification tool's name. Proof: `proof/run-1.md`, `proof/run-real-3.md`,
  `proof/run-real-6.md`, `proof/p5-empty-tick.md`. Check: every row of `proof/real-run-summary.md`
  "6.1" marked proven or narrowed cites a proof file and line, and
  `node scripts/test-suite.mjs --test-name-pattern="^tick-gate "` passes.
- [x] 6.2 Conductor: in a real run, end a tick's run mid-stage by killing that session's process
  (round 2 killed `item-d`'s; the app's stop of a run stops only its turn, `proof/run-2.md`); after
  the stale bound (lowered for the run with `DEVKIT_CLAIM_STALE_MS`, an env override `run-file.mjs`
  reads for tests and proofs only), the next tick takes the claim over and the stage is handed again
  from the files; a five-minute tick sweeps the run (AC-5, AC-15). The failure path names the hook
  that sees it (the prompt hook passes on the stale claim; the stage agent that lost its session left
  no stage file) and the files left (the claim's old heartbeat, the partial stage files). Narrowed by
  the revision of 2026-11-30 (`proof/real-run-summary.md`, "6.2"): the re-handed stage agent's
  `subagent-stop` judged as any stage's is not proven on the kill (round 2's packs read every line of
  a drive in a worktree `no-run`, defect 7); after D-32 every stage's `subagent-stop` is judged in the
  real runs (`proof/run-real-6/hook.jsonl`, no `no-run` line), and the unit tests `conductor locks
  envelope run: a tick's session whose hook payload's cwd is a linked worktree` and `conductor locks
  real firing: from the claimed change's worktree` cover it; no later run is needed, since the
  judging does not depend on the kill. Proof: `proof/run-2.md`, `proof/run-real-3.md` ("6.2: a real
  mid-stage kill"). Check: the files show the takeover and the re-hand.
- [x] 6.3 Conductor: the standing answers and the request files in a real run. Narrowed by the
  revision of 2026-11-30 (`proof/real-run-summary.md`, "6.3"); proven in the real runs: a gate the
  standing answers do not delegate is never recorded by the conductor (every delegation the proof
  session wrote as a stand-in was refused and a fresh request written, AC-8's second half); the plan
  approval's request with its summary within 12 lines (AC-16, the summary); a decision request with
  its answer file beside it (AC-14); the triage answering grill questions from the files, each
  citing its source by file and line (AC-6). Not proven in a real run (line
  `conductor-real-run-delegation-and-siblings`): the delegation line written by the owner on a typed
  turn and the approval a tick records from it with the quoted line and its words within 200
  characters, which needs the owner (`conductor AC-8 record-delegated`, `conductor AC-7 helper-next:
  a gate the standing answers delegate`, `conductor AC-14 answer`); the sibling line of two changes
  sharing a file, which no round reached at an approval (`conductor AC-17 siblings`, its four rows);
  a grill question answered as a request file, which the drives sent as owner lines instead
  (`conductor AC-14 request: a grill request writes the file`). Proof: `proof/run-3.md`,
  `proof/run-real-3.md` ("6.3: approval, siblings, one request file"). Check: the requests and their
  answers are copied in the files.
- [x] 6.4 Conductor: a boarded change dispatched by the next tick (AC-18); an archive pull request
  of the run (`openspec/` files only) merged on its required checks with no train (AC-22), after the
  drive's `live-check` step (design D-25: `helper-next` gives it while `liveChecked[<id>].head` of the
  run file is not the pull request's head) ran `delivery.live` and recorded the head in the run
  file's `liveChecked`, both copied into the proof (readiness round 14, L4). Narrowed by the revision
  of 2026-11-30 (`proof/real-run-summary.md`, "6.4"): no round had a parked branch, a delivered line,
  a planner escalation or access to `avel`, so these are not proven in a real run (line
  `conductor-real-run-precheck-escalation-machines`): a parked branch reused and an
  already-delivered item skipped (AC-19; `conductor AC-19 precheck` and `conductor AC-19 helper-next`
  rows, `conductor AC-19 skip`), a planner escalation answered and re-handed (AC-20; `conductor AC-20
  escalation`, its two rows), and the machine split with `avel` listed (AC-21; `conductor AC-21
  helper-next`, `conductor AC-21 tick` and `conductor AC-21 push` rows). Proof: `proof/run-real-4.md`,
  `proof/run-real-6.md` and `proof/run-real-6/` (`proof/run-4.md` records round 1). Check: the files
  show the dispatch, the archive pull requests merged and `liveChecked`.
- [x] 6.5 Conductor: the test capacity on one machine, in the scratch project of 6.1 with its run's
  defaults (2 gates, 4 files) and `DEVKIT_STATE_DIR` in the scratch folder: two helpers' gates and a
  third `test-run --kind gate` started at once (the third waits), a change's whole suite then a
  train's started while it runs (the train's waits for it and for the gates in flight, a second
  change's suite and a new gate started after the train asked wait for the train's end), the
  commands run with `DEVKIT_TEST_CONCURRENCY=4`, a briefed stage agent running its gate through
  `test-run`, and one `test-run` killed with `SIGKILL` whose slot the next one takes. The failure
  path names what sees it (the next `test-run`'s read drops the dead pid) and the file left (the
  ledger with the dead entry). Narrowed by the revision of 2026-11-30 (`proof/real-run-summary.md`,
  "6.5"): the commands were stand-in scripts, so the proof is the value each saw (`conc=4`), not a
  `suite:` line, which the unit test `suite-capacity AC-22 DEVKIT_TEST_CONCURRENCY=1` covers; the
  stage agent's gate through `test-run` is shown by the agents' own records
  (`proof/run-real-4/item-k-evidence.md`, the verifier's row), not a copied transcript line. No later
  run is needed. `proof/run-5.md`, with the ledger at each step and `uptime` beside each run. Check:
  the file shows each observation (AC-22).
- [x] 6.6 The checks: `claude plugin validate .`, `python3 scripts/gen-catalog.py --check`,
  `node plugins/compozy/kit/scripts/gen-agents.mjs --check`, and the AC-10 greps of 5.5. Check: each
  exits 0 or prints nothing.
- [x] 6.7 Conductor: the whole suite after the last merge of the base, alone on the machine:
  `node scripts/test-suite.mjs`, as a background command, with `uptime`. Check: its `suite:` line ends
  `0 fail`.
  After the merge at `142bb0a0` and the two fixes of 7.27 (`3be56614`, `efc08111`) the run of record
  for 6.6 and 6.7 is task 7.26's: `proof/checks-final.txt` for 6.6, and for 6.7 the train's command on
  a simulated train head built from `efc08111` (`proof/gate-final-train-head.txt`, `suite: 80 files,
  4884 tests, 4880 pass, 0 fail, 744.2s`); 6.7 is met again with 7.26 ticked.
- [ ] 6.8 Gate (after 7.26): `node scripts/test-suite.mjs --own-files && python3 scripts/check.py` green; every AC
  from AC-1 to AC-22 has its row in `evidence.md` by the verifier, naming the real-run proof file and
  line where the acceptance-criteria map above says "real run", and the unit tests where it says
  "unit tests only" (`proof/real-run-summary.md` names both for each claim).
  The own-files row of `evidence.md` is taken at the final head of the branch. No commit that changes
  product or test code follows `efc08111` (`git diff --name-only efc08111 HEAD` lists files under
  `openspec/changes/helper-conductor/` only), so 7.26's fake-git `--own-files` run at `efc08111`,
  `proof/gate-final-fake.txt`, serves as that row: its summary copies the run's `selected` line
  (`selected the whole suite: no entry of scripts/test-map.json covers
  plugins/openspec/skills/devkit-session/SKILL.md`) and its `suite:` line (`80 files, 4884 tests,
  4880 pass, 0 fail, 371.6s`), and only `python3 scripts/check.py` is run again at the final head. A
  later commit that changes product or test code runs `--own-files` again at the final head into
  `proof/gate-6.8-own-files.txt`.

## 7. The real-run fixes (phase 7)

Round 2 of tasks 6.1 to 6.4 on the owner's Mac (`proof/run-1.md` to `proof/run-4.md`, the raw data
in `proof/run-real-2/`, merged at `cb274771`) found five defects and one fault of the recipe; design
D-26 to D-31 decide them. The owner's Mac then ran round 2's recipe again on `5d16c21c` (7.1 to 7.7
built): defects 1 and 5 were gone, and defects 7 and 8 were found, which D-32 and D-33 decide and
tasks 7.10 and 7.11 build, before 7.8 and 7.9. Its re-run of 6.4 found defect 9 (a boarded
change's end recorded as an owner line, so no train is dispatched), which D-34 decides with the
`boarded` holds a merged train leaves behind; tasks 7.12 and 7.13 build it and 7.14 writes the
follow-up lines of two smaller findings D-34 leaves out of scope. The Mac's round 2 on a real train
then reported defect 10 (a change the train delivered kept its `boarded` hold, so it was never claimed
again for its archive), which D-34 decides and task 7.13 now proves the whole way, finding (a) (a
double-quoted settings value cut at its first escaped quote), which D-35 decides and task 7.15
builds, and finding (b) again, which D-34 answers and leaves to its follow-up line. The merge of
`origin/main` at `e1a8a7b` joined `round-29-link-and-criteria-fixes`' board rows of a named roadmap's
change with the conductor's run facts in one condition (`boardRows` and `stateRow`; `boardPlaces` and `stateRow` since the merge of
`origin/main` at `9542659a`, D-40), which D-36 records and task 7.16 tests on each side. The Mac's round 2b on `9fa54e09` (`proof/run-real-3.md`,
"Round 2b", its data in `proof/run-real-3/round-2b/`) reported one table of fourteen defects in its
own numbering, which D-37 maps row by row to this branch's decisions and commits; its three open
rows are decided there and built by tasks 7.17 (`test-run` keeps an inline command's words), 7.18 (a
re-hand that changed nothing, read by its open tasks) and 7.19 (the planner's tasks instruction, and
the roadmap line `lite-task-checks-before-commit` ticked as delivered). The Mac's round 3 on
`55c1c467` (`proof/run-real-4.md`, its data in `proof/run-real-4/`) reached the train and stopped at
the retro with three new defects, which D-38 decides: task 7.20a revises the record, 7.20 merges a
train pull request GitHub can already merge, 7.20b gives every train end its `train-end` kind and
takes over an idle train claim, 7.21 lets the tick holding a change write its retro's proposals, and
7.22 names a refused write instead of reading it as no progress. The Mac's round 4 on `a3d7347b`
(`proof/run-real-5.md`, its data in `proof/run-real-5/`) reached the train's pull request and found
defect 18, which D-39 decides: the guard refused the conducted train's own `gh pr create` with two
change folders active on the base; task 7.23 lets the tick's session that holds the train's live
claim open it, and 7.24 and 7.25 run the checks, the whole suite and the gate again after it (7.8
and 7.9 stay ticked as the record of their runs before 7.23). Phase 7 starts once the re-approval of this revision is recorded (the
coordinator records it, given in advance under the owner's delegation), and its gate (7.9, then 7.25
after 7.23) passes before 6.1 to 6.4 run again. Every task is test first: write the D-15 rows of its decision ("The rows
of phase 7"), see each new one fail on the code before the task (a row that says it pins what passes
is seen passing instead), then make them pass; each edited test's commit names its invariant, its
layer and its suite. No test file is added or moved; `scripts/test-map.json` gets one edit, in task
7.13's commit (D-15); task 7.16's tests go in `roadmap-named.test.mjs`, already a test of
`roadmap-loop.mjs` in the map. The tasks run in the order listed (7.10 to 7.13 and 7.15, then 7.14 and
7.16, then 7.17 to 7.19, then 7.20a, 7.20, 7.20b, 7.21 and 7.22, before 7.8, and 7.9; then 7.23,
7.24, and 7.25; then 7.27 after the merge at `142bb0a0`, and 7.26 after 7.27, before 6.8). Run each file through `node scripts/test-suite.mjs`, never bare `node --test`.

- [x] 7.1 The record (D-26, D-28): the adr-author already revised `ADR 0044` at `dd27f311` (its context
  bullet on probe 2's envelope names the real firing's form, the tag first with no header; decision
  2's detection reads the `<scheduled-task name="devkit-roadmap-tick-...">` tag with or without the
  scheduler's header and the line `devkit-roadmap-tick: <root>` inside it; decision 3's sweep says a
  sweep action the tick's session did not carry out waits for the run's next claim). This task is the
  adr-reviewer agent's pass on the record as revised there; the adr-author is handed it again only
  for a finding of that review. The decisions themselves stay. Files:
  `docs/adr/0044-helper-conductor.md` (only on a finding). Check: the adr-reviewer agent passes the
  record, and `python3 scripts/check.py` exits 0 (green since this plan revision put round 2's
  Portuguese quotes in backticks).
- [x] 7.2 A real firing's first message (D-26): the six D-26 rows first (four new tests in
  `plugins/openspec/hooks/roadmap-loop-conductor.test.mjs`, the edited `conductor locks envelope
  run: no run without the line …`, the `real firing` form of the loop in
  `plugins/openspec/hooks/tick-gate.test.mjs` with its `FIRING` constant), with `firingOf` in
  `plugins/openspec/hooks/roadmap-loop-fixtures.mjs`; then `tickRootOf` with no header test and the
  list form in `transcriptEvents` (`plugins/openspec/hooks/guard.mjs`), `SCHEDULED_HEADER` removed
  from `guard.mjs`. Check: `node scripts/test-suite.mjs --test-name-pattern="^(conductor locks|tick-gate AC-3 hook)" plugins/openspec/hooks/roadmap-loop-conductor.test.mjs plugins/openspec/hooks/tick-gate.test.mjs`
  passes, and `grep -c SCHEDULED_HEADER plugins/openspec/hooks/guard.mjs` prints `0`. A hand-off the
  `conductor locks real firing` test finds refused is brought back to the planner, not fixed here.
- [x] 7.3 An id `open` refuses (D-27): the D-27 rows first (the two new `conductor AC-19` tests, the
  new `conductor skill tick: a precheck that answers name-invalid …`, and the edited ids of the two
  `conductor AC-19 precheck` tests, `conductor AC-21 helper-next: … the item opens here …` and
  `conductor AC-4 helper-next: …`); then `precheckCmd` and `openingOf` with `open`'s rule, the one
  write of the hold, the `declared` entry, the owner line and the release (`helperNext`), in
  `plugins/openspec/hooks/roadmap-loop.mjs`, and the `precheck` item of "A tick" in
  `plugins/openspec/skills/devkit/SKILL.md`. Check: `node scripts/test-suite.mjs --test-name-pattern="^conductor (AC-19|AC-21|AC-4|skill tick)" plugins/openspec/hooks/roadmap-loop-conductor.test.mjs`
  passes.
- [x] 7.4 The sweep that starves no queue (D-28): the D-28 rows first (the two new `conductor AC-8
  tick` tests and the new `conductor skill tick: a record-delegated action the session does not
  record …`; `conductor AC-5 tick-recorded …` read and kept); then rule 2's `handedAt`, rule 4's skip
  of a delegated item and its clearing of the marks, and rule 4b in `tickCmd`
  (`plugins/openspec/hooks/roadmap-loop.mjs`), and the `record-delegated` item's sentence in
  `plugins/openspec/skills/devkit/SKILL.md`. Check: `node scripts/test-suite.mjs --test-name-pattern="^(conductor (AC-8|AC-5|skill tick)|tick-gate AC-3 rule 5 delegated)" plugins/openspec/hooks/roadmap-loop-conductor.test.mjs plugins/openspec/hooks/tick-gate.test.mjs`
  passes.
- [x] 7.5 `helper-next` from a freshly fetched base (D-29): the D-29 rows first (the new `conductor
  AC-19 helper-next: a change its worktree archived …` and `fresh-base-check 21` in
  `plugins/openspec/hooks/roadmap-loop.test.mjs`; `fresh-base-check 11` read and kept); then the
  fetch, the record passed to `nextAction` and the open or done judgement in `helperNext`
  (`plugins/openspec/hooks/roadmap-loop.mjs`, `refreshBase` and `knownChange` imported from
  `change-loop.mjs`). Check: `node scripts/test-suite.mjs --test-name-pattern="^(conductor AC-19|fresh-base-check)" plugins/openspec/hooks/roadmap-loop-conductor.test.mjs plugins/openspec/hooks/roadmap-loop.test.mjs plugins/openspec/hooks/change-loop-release-note.test.mjs`
  passes.
- [x] 7.6 The pack's options and their defaults (D-30): the D-30 rows first (the edited `tick-gate
  AC-3 hook (<form>): an unset setting is left out of the tick call …` and the new `conductor docs
  settings: …` in `plugins/openspec/hooks/guard.test.mjs`); then the note's second line in `noteOf`
  (`plugins/openspec/hooks/tick-gate.mjs`) and the two sentences of "The conductor" in
  `docs/openspec-flow.md`. Check: `node scripts/test-suite.mjs --test-name-pattern="^(tick-gate AC-3 hook|conductor docs settings)" plugins/openspec/hooks/tick-gate.test.mjs plugins/openspec/hooks/guard.test.mjs`
  passes.
- [x] 7.5b A change no checkout of the clone holds (D-29, found when 7.5 was built): the 7.5b rows
  first, test first (the edited `conductor AC-19 helper-next: a change its worktree archived … ends
  blocked base-only naming the folder, its claim released in the same write`, whose `item-b` half now
  asserts the blocked end, the hold, the owner's line, the `declared` entry and the released claim;
  the new `conductor AC-19 helper-next: a change archived only on the fetched origin, in no checkout of
  the clone, ends archived and releases its claim in the same write`), each seen red at 0d8c4764
  (exit 3, the claim live); `roadmap-loop replies: a blocked line renders every blocked reason …` and
  `project-loop start: every new message key renders …` read and kept. Then, in `helperNext`
  (`plugins/openspec/hooks/roadmap-loop.mjs`), for an id not in `open` with `knownChange` null: the
  archived stand-in when `archivedOnDefault` has it, else the `base-only` blocked stand-in when the
  fetched `origin/<base>` holds its folder, each recorded through `helperEnd` in the call's one
  `updateRun` with no `nextAction`, `sessionFacts` or `sessionDecide`, and the `declared` entry of the
  blocked one; and the key `blocked-why.base-only` in both tables of `MESSAGES`
  (`plugins/openspec/hooks/change-loop.mjs`), the texts D-29 gives. Files:
  `plugins/openspec/hooks/roadmap-loop.mjs`, `plugins/openspec/hooks/change-loop.mjs`,
  `plugins/openspec/hooks/roadmap-loop-conductor.test.mjs`. Check: `node scripts/test-suite.mjs --test-name-pattern="^(conductor AC-19|fresh-base-check|roadmap-loop replies|project-loop start)" plugins/openspec/hooks/roadmap-loop-conductor.test.mjs plugins/openspec/hooks/roadmap-loop.test.mjs plugins/openspec/hooks/change-loop-release-note.test.mjs plugins/openspec/hooks/project-loop-rounds.test.mjs`
  passes.
- [x] 7.7 Conductor: D-4's regex commit and the recipe (D-4, D-31): append to `proof/decision.md` a
  section "Payload form (task 6.1, round 2)" saying the envelope was seen on all 28 firings, the bare
  form never, and that both forms stay as D-4 decides (no regex commit; this is 6.1's regex part);
  bring `proof/real-run-recipe.md` (rewritten for round 3 in this revision, D-31) to the pack
  versions of the branch as built after 7.5b. (Round 2's Portuguese quotes in `proof/run-1.md` and
  `proof/run-real-2/item-c-request-1-decision.md` were put in single-line backtick spans by the plan
  revision that answered readiness round 18.) Files: `proof/decision.md`,
  `proof/real-run-recipe.md`.
  Check: `grep -n "Payload form (task 6.1, round 2)" openspec/changes/helper-conductor/proof/decision.md`
  prints one line, and `python3 scripts/check.py` exits 0.
- [x] 7.10 A tick's session from its change's worktree (D-32, defect 7): the D-32 rows first, test
  first (the new `conductor locks envelope run: a tick's session whose hook payload's cwd is a linked
  worktree of the root …` and `conductor locks real firing: from the claimed change's worktree …` in
  `plugins/openspec/hooks/roadmap-loop-conductor.test.mjs`), each seen red at 5d16c21c (null from the
  worktree; `allow no-run` where the main checkout's payload gives `refuse claim-open`);
  `conductor locks envelope run: no run without the line, … another root …` and `tick-gate AC-3 hook
  (<form>): nothing ready blocks, from the main checkout and from a worktree` read and kept. Then
  `sameClone` (`sameRoot`, or the same `commonDirOf` of both, with `node:fs` only) in
  `plugins/openspec/hooks/guard.mjs`, called by `roadmapRunOf` where it calls `sameRoot` today;
  `tick-gate.mjs` and `roadmap-loop.mjs` unchanged (D-32 says why). Files:
  `plugins/openspec/hooks/guard.mjs`, `plugins/openspec/hooks/roadmap-loop-conductor.test.mjs`.
  Check: `node scripts/test-suite.mjs --test-name-pattern="^(conductor locks|tick-gate AC-3 hook)" plugins/openspec/hooks/roadmap-loop-conductor.test.mjs plugins/openspec/hooks/tick-gate.test.mjs`
  passes, and `grep -c "sameRoot(findRoot" plugins/openspec/hooks/guard.mjs` prints `0`.
- [x] 7.11 The task id the app gave (D-33, defect 8): the D-33 rows first, test first (the new
  `conductor locks envelope copies: … followed by -<n> …`, the two new `conductor AC-2 run: --after
  task=installed:<taskId>-2 …` and `… records nothing and prints the reply roadmap-task-id-unread`,
  the new `conductor skill typed: a listed task with the taskId or the taskId followed by -<n> …` in
  `plugins/openspec/hooks/roadmap-loop-conductor.test.mjs`; the new `tick-gate AC-3 hook: a tag named
  the root's task id followed by -2 …` and the edited `tick-gate AC-3 hook: a devkit-roadmap-tick tag
  whose name is neither …` in `plugins/openspec/hooks/tick-gate.test.mjs`), each new or edited one
  seen red at 5d16c21c except the `-2` record row, which pins what passes and is seen passing; the K
  rows of D-33 read and kept. Then `isTaskIdOf`, its use in `rootOfPrompt`, `unreadTaskOf` and the
  unread block with its log line in `gate` (`plugins/openspec/hooks/tick-gate.mjs`); the same rule in
  `rootOfTickPrompt` beside `tickTaskId` (`plugins/openspec/hooks/guard.mjs`); the report check in
  `runCmd` (`plugins/openspec/hooks/roadmap-loop.mjs`, `isTaskIdOf` imported from `tick-gate.mjs`);
  the key `roadmap-task-id-unread` in both tables of `MESSAGES`
  (`plugins/openspec/hooks/change-loop.mjs`), the texts D-33 gives; and, in the commit that edits
  `roadmap-loop.mjs`, the `install-task` sentence of "The typed command" in
  `plugins/openspec/skills/devkit/SKILL.md`. Files: those five, and the two test files. Check:
  `node scripts/test-suite.mjs --test-name-pattern="^(conductor (locks|AC-2|skill typed)|tick-gate AC-3 hook|change-loop replies|project-loop start)" plugins/openspec/hooks/roadmap-loop-conductor.test.mjs plugins/openspec/hooks/tick-gate.test.mjs plugins/openspec/hooks/change-loop-next.test.mjs plugins/openspec/hooks/project-loop-rounds.test.mjs`
  passes.
- [x] 7.12 A boarded change's end holds it boarded (D-34, defect 9): the D-34 rows first, test first,
  each fed the end change-loop really produces, built by `test-fixtures.mjs`'s `run` (the loop's
  `decide`, with `rowOf(<step>)` and the facts D-34 names) or taken from `mergeGate`'s,
  `sessionDecide`'s, `openingOf`'s or the stand-in's output, never a hand-made `why`: the edited
  `conductor AC-18 helperEnd: the loop's boarded end, waiting-train …` (was `conductor AC-18
  helper-next: a boarded end is the boarded hold, not an owner line`) and the new `conductor AC-18
  tick: after helperEnd records the loop's waiting-train end …`, each seen red at 9fa54e09 (the hold
  `owner` with a line of gate `train`; `boarded` false and the tick claiming `b`); the new
  `conductor AC-4 helperEnd: the loop's GitHub waits …`, `conductor AC-15 sweepRun: a github hold of
  the loop's train wait …`, `conductor AC-7 helperEnd: the loop's archived ends …`, `conductor AC-7
  helperEnd: the loop's other blocked ends …` and the edited `conductor AC-20 escalation: a
  not-delivered end …`, which pin what passes and are seen passing; the K rows of D-34 read and kept.
  One row per value of D-34's table, the K rows included. Then `OWNER_STEP` exported from
  `plugins/openspec/hooks/change-loop.mjs`, frozen, in the commit that edits
  `plugins/openspec/hooks/roadmap-loop.mjs`; there `helperEnd`'s boarded branch reads
  `why === OWNER_STEP.boarded`, and the constant `HELD_FOR_TRAIN` replaces the literal `'train'` in
  `mergeGate`, `helperEnd` and `sweepRun`. Files: those two, and
  `plugins/openspec/hooks/roadmap-loop-conductor.test.mjs`. Check:
  `node scripts/test-suite.mjs --test-name-pattern="^conductor (AC-18|AC-4|AC-7|AC-15 sweepRun|AC-19|AC-20|AC-22 train-merge)" plugins/openspec/hooks/roadmap-loop-conductor.test.mjs`
  passes, `grep -c "why === 'boarded'" plugins/openspec/hooks/roadmap-loop.mjs` prints `0`,
  `grep -c "why: 'boarded'" plugins/openspec/hooks/roadmap-loop-conductor.test.mjs` prints `0`, and
  `grep -cE "^test\([\"']conductor AC-(4|7|18) helperEnd: the loop's" plugins/openspec/hooks/roadmap-loop-conductor.test.mjs`
  prints `4`: the new rows keep the `AC-4`, `AC-7` and `AC-18` prefixes D-15 gives them, so the run
  pattern above selects them and this count proves they exist; the pattern takes either quote,
  since these titles hold an apostrophe (`the loop's`) and are written `test("…")`.
- [x] 7.13 A merged train lets its changes go on (D-34, defect 10): the D-34 rows of this task first,
  test first: the new `conductor AC-18 train-end: a merged train deletes the boarded hold of every run
  file's changes …`, seen red at 9fa54e09 (the holds stay `boarded` and the tick claims a train
  again), and the new whole-way `conductor AC-18 train-end: a change a merged train carried is claimed
  by the next tick, and its drive reaches its retro, or the close of its pull request GitHub left
  open`, seen red at af6cb407 (the next tick claims the train again). The whole-way test is built as
  D-34's "Defect 10's test goes the whole way" says: it follows `alpha` and `beta` from their
  `boarded` holds through the train's claim, the train's merge on the simulated GitHub and `train-end
  --kind merged` to the next ticks, which claim `alpha` and then `beta` (never the train), and on to
  `helper-next`, whose action for `alpha` is the retro session (`kind` `session`, `step` and `stage`
  `retro`) and for `beta` `close-boarded-pr`. A test that stops at the deleted hold does not close
  this task. In the same commit, `bothOnTrain` (with its new `roadmap` and `staged` options) and
  `mergeTrain` move from `plugins/openspec/hooks/delivery-train-after.test.mjs` to
  `plugins/openspec/hooks/delivery-train-fixtures.mjs`, exported, unchanged apart from those two
  options, and `delivery-train-after.test.mjs` imports them (its tests kept, K); the opt-in
  `staged` option (default `false`, so every existing caller builds the same files) is passed by
  `bothOnTrain` to `addChange` and by `addChange` to `prove`, and gives each change the stage files
  of its devkit-lite flow with their headers (D-34), so `helper-next` reaches the retro rather than
  the grill; and the key `plugins/openspec/hooks/delivery-train-fixtures.mjs`
  of `scripts/test-map.json` gains `plugins/openspec/hooks/roadmap-loop-conductor.test.mjs`. The
  three `conductor AC-18 train-end` K rows are read and kept. Then, in `trainEndCmd`
  (`plugins/openspec/hooks/roadmap-loop.mjs`), `--kind merged` deletes the `boarded` hold of every
  change in each run file of `runFiles(start)`, each file in its own `updateRun`, before the writes
  of the changes the train left. Files: `plugins/openspec/hooks/roadmap-loop.mjs`,
  `plugins/openspec/hooks/roadmap-loop-conductor.test.mjs`,
  `plugins/openspec/hooks/delivery-train-fixtures.mjs`,
  `plugins/openspec/hooks/delivery-train-after.test.mjs`, `scripts/test-map.json`. Check:
  `node scripts/test-suite.mjs --test-name-pattern="^conductor AC-18" plugins/openspec/hooks/roadmap-loop-conductor.test.mjs`
  passes, `node scripts/test-suite.mjs plugins/openspec/hooks/delivery-train-after.test.mjs` passes,
  `grep -c "^test('conductor AC-18 train-end: a change a merged train carried is claimed by the next tick" plugins/openspec/hooks/roadmap-loop-conductor.test.mjs`
  prints `1`, and
  `node -e "const m=require('./scripts/test-map.json');process.exit(m.files['plugins/openspec/hooks/delivery-train-fixtures.mjs'].includes('plugins/openspec/hooks/roadmap-loop-conductor.test.mjs')?0:1)"`
  exits 0.
- [x] 7.14 Conductor: the follow-up lines of D-34's two smaller findings, now that the merge of
  `origin/main` at `e1a8a7b` brought `openspec/roadmaps/coordinator.md` into the branch: append the
  round heading and the two lines D-34 gives, verbatim, with the next round label free in that file
  at the time. Files: `openspec/roadmaps/coordinator.md`. Check:
  `grep -cE "^- \[ \] (lite-task-checks-before-commit|merge-setup-at-base) \(after: helper-conductor\)" openspec/roadmaps/coordinator.md`
  prints `2`, and `python3 scripts/check.py` exits 0.
- [x] 7.15 A quoted settings value read to its unescaped closing quote (D-35, finding (a)): the D-35
  rows first, test first: the three new `conductor AC-18 settings: …` tests in
  `plugins/openspec/hooks/guard.test.mjs`, each seen red at af6cb407 (`node -e \`; the suite
  `npm test \` with no problem, and `it`; two `plainValue` functions), and the K rows of D-35 read and
  kept. Then, in `plugins/openspec/hooks/guard.mjs`, one scan `quotedValue(text)` giving `{ value,
  closed }` (inside double quotes `\"` a quote and `\\` a backslash, inside single quotes `''` a
  quote, any other backslash kept as written), used by `plainValue` and `unclosedQuote`;
  `plugins/openspec/hooks/flow-check.mjs`'s copy of `plainValue` replaced by guard's, imported in
  its existing `import { … } from './guard.mjs'` line and exported again with `export { plainValue }`
  (a bare `export { plainValue } from './guard.mjs'` binds no local name, and `readTestSettings`
  calls `plainValue` in that file); no key added to either `MESSAGES` table of `change-loop.mjs` (an escaped quote
  at the end is the unclosed quote's existing `setting-unknown`); and `docs/openspec-flow.md` ("The
  delivery train", the paragraph on the key's refusals) gains D-35's sentence on the quoting and its
  limit. Files: `plugins/openspec/hooks/guard.mjs`, `plugins/openspec/hooks/flow-check.mjs`,
  `plugins/openspec/hooks/guard.test.mjs`, `docs/openspec-flow.md`; `scripts/test-map.json` is not
  edited (D-15). Check:
  `node scripts/test-suite.mjs --test-name-pattern="^conductor AC-(18 settings|22 live setting)" plugins/openspec/hooks/guard.test.mjs`
  passes,
  `node scripts/test-suite.mjs --test-name-pattern="^delivery-train config" plugins/openspec/hooks/delivery-train-boarding.test.mjs`
  passes,
  `node scripts/test-suite.mjs --test-name-pattern="plainValue" plugins/openspec/hooks/flow-check.test.mjs`
  passes,
  `node scripts/test-suite.mjs --test-name-pattern="^change-budget AC-5 a quoted value" plugins/openspec/hooks/change-loop-remote-state.test.mjs`
  passes, `grep -cE "^test\('conductor AC-18 settings: " plugins/openspec/hooks/guard.test.mjs` prints
  `3`, `grep -c "indexOf(quote, 1)" plugins/openspec/hooks/guard.mjs plugins/openspec/hooks/flow-check.mjs`
  prints `0` for both files, and `python3 scripts/check.py` exits 0.
- [x] 7.16 The board's joined condition, each side tested (D-36): the D-36 rows first, test first.
  The four new `conductor AC-7 board: …` and `conductor AC-10 board: …` tests in
  `plugins/openspec/hooks/roadmap-named.test.mjs` (the branch side: a conducted run's board row of
  a named roadmap's change read from that roadmap's own run file), each run on the merge commit
  before any fix: the rows D-36 expects red are seen red, the rows it expects to pass are seen
  passing and so recorded in the commit; then, only for a red row, D-36's one fix in
  `plugins/openspec/hooks/roadmap-loop.mjs` (`boardRows`, `boardPlaces` since the merge of `9542659a`
  (D-40): the object it hands `stateRow` for a
  `heldBy` change sets `run` to that roadmap's run, `f.otherRuns?.[name] ?? {}`). Main's side is
  already covered and is run unchanged: the `round-29 AC-4` tests of `roadmap-named.test.mjs` and
  the three `roadmap-loop status: a named roadmap's …` / `a change no roadmap lists …` tests of
  `roadmap-loop.test.mjs`. The commit names the invariant (round-29 AC-4 and D-36: a named
  roadmap's change takes its state from that roadmap's own run file, conducted or not), the layer
  (`roadmap-loop.mjs#collectRoadmap` and `#boardRows`, `#boardPlaces` since the merge of
  `9542659a`, through `status`) and the suite
  (roadmap-named). Files: `plugins/openspec/hooks/roadmap-named.test.mjs`, and
  `plugins/openspec/hooks/roadmap-loop.mjs` only if a row is red; `scripts/test-map.json` is not
  edited. Check:
  `node scripts/test-suite.mjs plugins/openspec/hooks/roadmap-named.test.mjs --test-name-pattern="^(conductor AC-(7|10) board|round-29 AC-4)" --concurrency=2`
  passes,
  `node scripts/test-suite.mjs plugins/openspec/hooks/roadmap-loop.test.mjs --test-name-pattern="^roadmap-loop status: a (named roadmap|change no roadmap lists)" --concurrency=2`
  passes, and `grep -cE "^test\('conductor AC-(7|10) board: " plugins/openspec/hooks/roadmap-named.test.mjs`
  prints `4`.

The merge of `origin/main` at `9542659a` (D-40) is no task: its merge commit carries the joined
rules' tests, the `joined board:` and `joined usage:` tests, `T-3`, `T-9`, `T-21` and `T-23` of
`plugins/openspec/hooks/roadmap-board.test.mjs` (suite roadmap-board) and the two config tests of
`plugins/openspec/hooks/guard.test.mjs` (`helper-conductor config: ...`, `multi-roadmaps D-14
config: ...`, suite guard); they run in task 7.26's gates on `efc08111` (the whole suite on a
simulated train head built from it, and `node scripts/test-suite.mjs --own-files`, which selects
both files), and the own-files row of 6.8 reads 7.26's run when no product or test commit follows.

- [x] 7.17 `test-run` keeps an inline command's words (D-37 (a), the Mac's defect 11): D-37's 7.17 rows
  first, test first (the new several-words test and the empty-first-word case seen red, the
  one-string test seen passing). In `testRunCmd` (`roadmap-loop.mjs`), one argument after `--` runs
  under `sh -c` as today; two or more run as `spawn(args[0], args.slice(1))` with no shell, the same
  `detached`, signal, `DEVKIT_TEST_CONCURRENCY` and exit-code handling; an empty first word or an
  empty single argument is the usage error. The test `capacity AC-22 test-run: no run file, or no
  task in any run file, runs the command at once with no slot` passes the one string
  `echo ran > <file>` instead of four words; its commit names its invariant (no run file, or no task:
  the command runs at once with no slot), its layer (the `test-run` verb as a process on a fixture
  clone) and its suite (test-slots). The usage line and `capSentence` say both forms, and so do the
  `devkit` skill's "A tick" step 5 and its train item (`detail.command` as one quoted argument) and
  `docs/openspec-flow.md` ("The test capacity"); the cap sentence's regex in
  `roadmap-loop-conductor.test.mjs` (the `conductor AC-22 helper-next: every agent action carries the
  cap sentence …` test) is edited for the new last sentence, and the skill's literals that
  `roadmap-loop-conductor.test.mjs` matches (`test-run --change <id> --kind gate -- <command>`,
  `test-run --train --kind suite -- <detail.command>`) stay word for word. No test file is added;
  `scripts/test-map.json` is not edited (`roadmap-loop.mjs`'s key selects both test files). Files:
  `plugins/openspec/hooks/roadmap-loop.mjs`, `plugins/openspec/hooks/test-slots.test.mjs`,
  `plugins/openspec/hooks/roadmap-loop-conductor.test.mjs`, `plugins/openspec/skills/devkit/SKILL.md`,
  `docs/openspec-flow.md`. Check:
  `node scripts/test-suite.mjs plugins/openspec/hooks/test-slots.test.mjs --test-name-pattern="^capacity AC-22 test-run" --concurrency=2`
  passes,
  `node scripts/test-suite.mjs plugins/openspec/hooks/roadmap-loop-conductor.test.mjs --test-name-pattern="^conductor (AC-22 (helper-next: every agent action|skill: the settings list)|skill tick: the tick part)" --concurrency=2`
  passes, and `grep -c "as separate words to run that program with no shell" plugins/openspec/hooks/roadmap-loop.mjs plugins/openspec/skills/devkit/SKILL.md`
  prints `1` for each file.
- [x] 7.18 A re-hand that changed nothing, read by its open tasks (D-37 (b), the Mac's defects 14 and 13):
  D-37's 7.18 rows first, test first (each red row seen red, each row that pins what passes seen
  passing). `parseTasks` (`deliver-check.mjs`) gains the field `text`; `change-loop.mjs` exports the
  pure `needsCommit(text)` with D-37's regex; `nextAction` reads `facts.handed` (the row's phase's
  open, non-gate tasks before `stopAt`, with their text, and the delivery checker's dirty paths) only
  when the row's step is `implement` and an `after` is given; `decide`'s guard, for that step when
  the key repeats, gives `blocked` `gate-form` naming the first gate-like task, else the `commit`
  hand-off with `paths`, `phase` and `tasks` when every handed task needs a commit and paths are
  uncommitted, else `no-progress`; the key `blocked-why.gate-form` is added to both `MESSAGES` tables
  with D-37's texts. Before the edit, grep the tests for `blocked-why.` key lists and sample tables
  (`change-loop-next.test.mjs`'s `renderings` and its no-internal-term test) and for `parseTasks`'
  fields; each edited test's commit names its invariant, layer and suite. The change-coordination
  delta's scenarios are the rows' cases. No test file is added; `scripts/test-map.json` is not
  edited. Files: `plugins/openspec/hooks/change-loop.mjs`, `plugins/openspec/hooks/deliver-check.mjs`,
  `plugins/openspec/hooks/change-loop-next.test.mjs`,
  `plugins/openspec/hooks/change-loop-declared.test.mjs`. Check:
  `node scripts/test-suite.mjs plugins/openspec/hooks/change-loop-next.test.mjs --test-name-pattern="^change-loop (decide: K1|needsCommit|replies)" --concurrency=2`
  passes,
  `node scripts/test-suite.mjs plugins/openspec/hooks/change-loop-declared.test.mjs --test-name-pattern="^helper-conductor D-37 next --after" --concurrency=2`
  passes,
  `node scripts/test-suite.mjs plugins/openspec/hooks/change-loop-compozy.test.mjs --test-name-pattern="^change-loop compozy handed key" --concurrency=2`
  passes, and
  `node scripts/test-suite.mjs plugins/openspec/hooks/deliver-check-items.test.mjs plugins/openspec/hooks/deliver-check-records.test.mjs --test-name-pattern="parseTasks|Conductor" --concurrency=2`
  passes.
- [x] 7.19 The planner's tasks instruction (D-37 (c), the Mac's defect 13): D-37's 7.19 row first, seen
  red. The `tasks` instruction of `plugins/openspec/schemas/devkit-lite/schema.yaml` and
  `openspec/schemas/devkit-lite/schema.yaml` gains D-37's one-phase sentence, and all four
  `schema.yaml` files (both scripts, both copies) gain its working-tree and `Gate:` sentences, word
  for word as D-37 writes them; T69's `SCHEMA_SENTENCE` stays. `openspec/config.yaml` is not edited
  (D-37 (c)). The line `lite-task-checks-before-commit` of `openspec/roadmaps/coordinator.md` (Round
  30) is ticked `- [x]` and ends with ` Delivered by helper-conductor (design D-37, tasks 7.18 and
  7.19).`; `merge-setup-at-base` is not touched. No test file is added; `scripts/test-map.json` is not
  edited. Files: the four `schema.yaml` files, `plugins/openspec/hooks/change-loop-declared.test.mjs`,
  `openspec/roadmaps/coordinator.md`. Check:
  `node scripts/test-suite.mjs plugins/openspec/hooks/change-loop-declared.test.mjs --test-name-pattern="^(helper-conductor D-37 the four schemas|coordinator-loop-fixes AC-9 T69)" --concurrency=2`
  passes, `grep -c "^- \[x\] lite-task-checks-before-commit " openspec/roadmaps/coordinator.md` prints
  `1`, `grep -c "^- \[ \] merge-setup-at-base " openspec/roadmaps/coordinator.md` prints `1`, and
  `python3 scripts/check.py` exits 0.
- [x] 7.20a The record (D-38 (a)4): hand the adr-author the revision of `ADR 0044`: its Amends line and
  a note that rule (a)1 amends ADR 0022 decision 9 for a train pull request GitHub reports `CLEAN`
  (merged by `gh pr merge --merge --match-head-commit --body`, which the ruleset still gates, never
  `--admin`), and why that is not ADR 0002's rejected "the skill merges directly at 8/8"; decision
  12's "the same live and stale rules as a change's claim" with the idle train claim of rule (a)3
  (taken over 15 minutes after its heartbeat when no departure lock and no `@train` ledger entry
  show the train at work); rule (a)1's five bounds, bound 4 being the record of the direct merge and
  its reason in the merge commit's body (`--body`, the text of D-38 (a)1), not in
  `openspec/trains/<n>.md`, and bound 5 literal (anything not `CLEAN` keeps auto-merge and the wait).
  Then the adr-reviewer agent passes the record. The coordinator records the plan's re-approval only
  after that pass. Files: `docs/adr/0044-helper-conductor.md`. Check: the adr-reviewer agent passes
  the record, `grep -c "match-head-commit" docs/adr/0044-helper-conductor.md` and
  `grep -c "idle train claim" docs/adr/0044-helper-conductor.md` each print at least `1` (both `0`
  before), `grep -c -- "--body" docs/adr/0044-helper-conductor.md` prints at least `1`, and
  `python3 scripts/check.py` exits 0.
- [x] 7.20 A clean train pull request is merged directly, within the five bounds (D-38 (a)1, the Mac's
  defect 15): D-38's 7.20 rows first, test first (the clean row, the bound 3 row, the bound 4 rows of
  `delivery-train-next.test.mjs` and of the green whole-way case, and the race row seen red; the
  bound 1 row, the bound 2 row, the automatic whole-way case and the still-blocked row seen
  passing). In `nextAction` (`train-loop.mjs`), `trunk-auto`, after the checks, the record and the
  merge setup, an open train pull request with no `autoMergeRequest` and `mergeStateStatus` `CLEAN`
  gives the session step `merge-train` with `detail.command` exactly `['gh', 'pr', 'merge',
  <number>, '--merge', '--match-head-commit', <head>, '--body', <body>]`, `<head>` the pull
  request's `headRefOid` and `<body>` the text of D-38 (a)1 (`devkit train <n>: direct merge. GitHub
  reported pull request #<number> CLEAN at <head> (every required check passed, no conflict), where
  auto-merge is refused or not needed.`); it writes nothing in the train's checkout and pushes
  nothing; every other status gives the step of `913fb492` (`update-train` for `BEHIND`,
  `enable-auto-merge` otherwise, then `train-checks`). `openspec/trains/<n>.md`,
  `writeTrainRecord`, `parseTrainRecord` and `depart --update` are not changed. The sim of
  `test-fixtures.mjs` (`pr merge` without `--auto`) refuses a `--match-head-commit` that is not the
  head's tip and writes a `--body` as the merge commit's body; with neither option it merges as
  today. The six reads D-38 names (`delivery-train-next.test.mjs`'s N8,
  `delivery-train-depart.test.mjs:70`, `delivery-train-after.test.mjs:722`, `:907`, `:965`, `:996`)
  set the train pull request `BLOCKED` with the sim's `setPr` before the read, and the three
  whole-way cases leave the checks pending there; each edited test's commit names its invariant
  (auto-merge is enabled, pinned to the train head, while GitHub cannot merge the train yet), its
  layer (`train-loop.mjs`'s `next` on the simulated GitHub) and its suite (the `delivery-train`
  files). The rows prove the bounds one by one: bound 1 (a change's own pull request in the `CLEAN`
  state still gets `enable-auto-merge` with `--auto`, or boards), bound 2 and bound 5 (`BLOCKED`,
  `BEHIND`, `UNSTABLE`, `DIRTY`, `UNKNOWN`, `HAS_HOOKS` and a pending check keep auto-merge and the
  wait), bound 3 (the argv compared whole with its `--body` text, no `--admin`, no `--auto`, no
  `--force`, and `calls.log` of the whole-way case), bound 4 (no commit on the train branch before
  the merge: its head equals the `--match-head-commit` value and the pull request's `headRefOid`, no
  `push-train` between the `CLEAN` read and the merge; `git log -1 --format=%B` of `origin/main`'s
  merge commit holds the body after the direct merge, and not after the automatic one). The
  `## Train` part of the `devkit` skill lists `merge-train` among the session steps run alone in
  Bash; the `delivery-train` delta's MODIFIED requirement "The train's pull request merges with a
  merge commit" (written with this plan) is the requirement these rows prove. No test file is added;
  `scripts/test-map.json` is not edited (`train-loop.mjs`'s key selects the four `delivery-train-*`
  files; `test-fixtures.mjs` is a `shared` key, selected through the files that import it). Files:
  `plugins/openspec/hooks/train-loop.mjs`, `plugins/openspec/hooks/test-fixtures.mjs`,
  `plugins/openspec/hooks/delivery-train-next.test.mjs`,
  `plugins/openspec/hooks/delivery-train-depart.test.mjs`,
  `plugins/openspec/hooks/delivery-train-after.test.mjs`, `plugins/openspec/skills/devkit/SKILL.md`. Check:
  `node scripts/test-suite.mjs plugins/openspec/hooks/delivery-train-next.test.mjs plugins/openspec/hooks/delivery-train-depart.test.mjs plugins/openspec/hooks/delivery-train-after.test.mjs plugins/openspec/hooks/delivery-train-archives.test.mjs --test-name-pattern="^(helper-conductor D-38|delivery-train)" --concurrency=2`
  passes, `grep -c "helper-conductor D-38 bound [1-4]:" plugins/openspec/hooks/delivery-train-next.test.mjs`
  prints at least `4` and `grep -c "helper-conductor D-38 bound 4:" plugins/openspec/hooks/delivery-train-after.test.mjs`
  at least `2`, `grep -c "merge-train" plugins/openspec/skills/devkit/SKILL.md` prints at least `1`,
  `grep -c "record-merge\|record-direct-merge" plugins/openspec/hooks/train-loop.mjs plugins/openspec/skills/devkit/SKILL.md`
  prints `0` for each file, and
  `grep -c -- "--admin" plugins/openspec/hooks/train-loop.mjs plugins/openspec/skills/devkit/SKILL.md`
  prints `0` for each file.
- [x] 7.20b Every train end releases the train claim, and an idle one is taken over (D-38 (a)2 and (a)3,
  the Mac's defect 15): D-38's 7.20b rows first, test first (each red row seen red, each row that pins
  what passes seen passing). `trainEndCmd` (`roadmap-loop.mjs`) takes `--kind blocked --question
  <text>` (the question needed with `blocked`, refused with any other kind; `TRAIN_KINDS` and `USAGE`
  name it), writing `ownerWaits['@train']` of gate `decision` and `train.hold` `owner` and releasing
  the claim. `run-file.mjs` gains `TRAIN_IDLE_MS` (15 minutes, `DEVKIT_TRAIN_IDLE_MS` from 1000 up),
  `trainAtWork` (the departure lock under the common git directory younger than `LOCK_STALE_MS`, or a
  live `@train` suite or `trainWaiting` in `readSlots`; files only) in `localFacts`, and
  `trainClaimBusy(train, facts, now)`; `trainReady`, `tickReady`'s `stopping-busy`, the stop's end,
  the sweep's `trainBusy`, the tick's train claim and `mergeGate` ask it instead of `liveClaim`.
  `conductedStop` refuses once (why `train-claim-open`) a tick's session holding the live train claim
  of the default run file with no train hold and no background task, naming `train-loop.mjs next` and
  the `train-end` kinds. `testRunCmd` with `--train` renews `train.claim.heartbeat` when its slot is
  taken and when its command ends. The `devkit` skill's "A tick" step 3 maps every end of
  `train-loop.mjs` to its kind as D-38 (a)2 lists; `docs/openspec-flow.md` ("The conductor") says the
  map and the idle bound; the `roadmap-conductor` delta's "Every end of the train's drive releases the
  train's claim" and the `coordination-locks` delta's "A tick's session holding the train's claim
  stops as a change's claim does" are the requirements these rows prove. No test file is added; `scripts/test-map.json` is not edited (`roadmap-loop.mjs`'s and
  `run-file.mjs`'s keys select `roadmap-loop-conductor.test.mjs` and `tick-gate.test.mjs`). Files:
  `plugins/openspec/hooks/roadmap-loop.mjs`, `plugins/openspec/hooks/run-file.mjs`,
  `plugins/openspec/hooks/roadmap-loop-conductor.test.mjs`, `plugins/openspec/hooks/tick-gate.test.mjs`,
  `plugins/openspec/skills/devkit/SKILL.md`, `docs/openspec-flow.md`. Check:
  `node scripts/test-suite.mjs plugins/openspec/hooks/roadmap-loop-conductor.test.mjs plugins/openspec/hooks/tick-gate.test.mjs --test-name-pattern="^(conductor (AC-18 train|AC-22 test-run --train|locks stop|skill tick: step 3)|tick-gate AC-18)" --concurrency=2`
  passes, and `node scripts/test-suite.mjs plugins/openspec/hooks/roadmap-loop-conductor.test.mjs plugins/openspec/hooks/tick-gate.test.mjs --concurrency=2`
  passes (every other train and stop row of those files still green).
- [x] 7.21 A tick writes the retro's proposals for the change it holds (D-38 (b), the Mac's defect 16):
  D-38's 7.21 rows first, test first (the allowed row seen red, the refused rows and the
  `standing-answers.md` row seen passing).
  `CLAIM_STALE_MS` and `claimStaleMs` move into `guard.mjs`, exported again by `run-file.mjs`.
  `writerViolation` lets a tick's session write `openspec/changes/<id>/retro.md` with no
  `record-delegated` action when a run file of the clone (`localRunFiles`) holds `claims.<id>` with
  that `session_id` and a live heartbeat, the tool is `Write`, `Edit` or `MultiEdit`, and none of
  its text holds a line `^\s*-\s*Answer:` or a `devkit-stage retro` header with `result=passed`; every
  other case keeps today's refusal, and a shell write's refusal says to write the proposals with the
  Write tool. The `devkit` skill's "A tick" step 2 says the retro's `retro.md` is written with the
  Write tool, proposals only; the `roadmap-conductor` delta's "A tick writes the retro's proposals of
  the change it holds" is the requirement these rows prove. No test file is added;
  `scripts/test-map.json` is not edited (`guard.mjs`'s key selects `guard.test.mjs` and
  `roadmap-loop-conductor.test.mjs`). The coordinator's bounds of 2026-11-29 each have their row
  (D-38 (b)): an answer refused and `result=passed` refused (the `Answer line` row), a session that
  does not hold the claim refused (the `no claim, another session's claim` row), and a delegation
  an agent writes still refused (the `standing-answers.md` row: neither the claim's session nor a
  stage agent writes `openspec/standing-answers.md`). Files: `plugins/openspec/hooks/guard.mjs`,
  `plugins/openspec/hooks/run-file.mjs`, `plugins/openspec/hooks/guard.test.mjs`,
  `plugins/openspec/hooks/roadmap-loop-conductor.test.mjs`, `plugins/openspec/skills/devkit/SKILL.md`. Check:
  `node scripts/test-suite.mjs plugins/openspec/hooks/guard.test.mjs --test-name-pattern="^conductor writers" --concurrency=2`
  passes (the four refused rows among them), and
  `node scripts/test-suite.mjs plugins/openspec/hooks/roadmap-loop-conductor.test.mjs --test-name-pattern="^conductor skill tick" --concurrency=2`
  passes.
- [x] 7.22 A refused write is named, not read as no progress (D-38 (c), the Mac's defect 17): D-38's 7.22
  rows first, test first (each red row seen red, each row that pins what passes seen passing).
  `guardEdit` and `guardBash`'s `judge` append `{ at, session, file, reason }` to
  `<git common dir>/devkit/tick-refusals.jsonl` for every refusal they give a session `inTick` reads
  (a failed write ignored); `helperNextCmd` passes `--session` to `helperNext`, which turns a
  `no-progress` end into `blocked` `write-refused` when that session's newest line is at or after its
  claim's `at`; `tick` drops the lines older than the claim bound when it writes a claim. The key
  `blocked-why.write-refused` (`{stage}`, `{error}`) goes in both tables of `change-loop.mjs`, with
  D-38's words. The `devkit` skill's "A tick" step 2 says an action is reported with `--after` only
  after its last tool call returned. The `roadmap-conductor` delta's "A stage whose write the guard
  refused ends naming the refusal" is the requirement these rows prove. No test file is added;
  `scripts/test-map.json` is not edited. Files: `plugins/openspec/hooks/guard.mjs`,
  `plugins/openspec/hooks/roadmap-loop.mjs`, `plugins/openspec/hooks/change-loop.mjs`,
  `plugins/openspec/hooks/guard.test.mjs`, `plugins/openspec/hooks/roadmap-loop-conductor.test.mjs`,
  `plugins/openspec/skills/devkit/SKILL.md`. Check:
  `node scripts/test-suite.mjs plugins/openspec/hooks/guard.test.mjs plugins/openspec/hooks/roadmap-loop-conductor.test.mjs --test-name-pattern="^conductor (writers refusals|AC-7 (helper-next|tick)|skill tick)" --concurrency=2`
  passes, and
  `node scripts/test-suite.mjs plugins/openspec/hooks/change-loop-next.test.mjs plugins/openspec/hooks/roadmap-loop.test.mjs --test-name-pattern="replies" --concurrency=2`
  passes.
- [x] 7.8 Conductor: 6.6's checks and 6.7's whole suite again after 7.17's to 7.22's commits, alone on the
  machine: `claude plugin validate .`, `python3 scripts/gen-catalog.py --check`,
  `node plugins/compozy/kit/scripts/gen-agents.mjs --check`, then `node scripts/test-suite.mjs` as a
  background command with `uptime`; `proof/checks-6.6.txt` and `proof/suite-6.7.txt` replaced with
  the new runs. Check: each check exits 0, and the `suite:` line ends `0 fail`.
- [x] 7.9 Gate, after 7.10 to 7.22 and 7.8: `node scripts/test-suite.mjs --own-files && python3 scripts/check.py` green.
- [x] 7.23 A conducted train opens its own pull request (D-39, the Mac's defect 18): D-39's five rows
  first, test first, in `plugins/openspec/hooks/guard.test.mjs`'s section of D-38 (b)'s claim
  helpers (`putClaims` gains the `train` field of the default run file). Red, each seen failing on
  the code before the task: the holder's row (with two active changes the hook refuses the tick's
  session holding the live train claim with `several active OpenSpec changes (a, b)`, and with one
  unreviewed active change with `review not approved`), the head row, and the non-holder row (another
  session, an agent of the holder, a tick with no, a released, a stale or only a change's claim:
  with no active change the hook lets them through today; the row expects the refusal naming the
  train's live claim). Pinned, seen passing before and after: the row of today's rule outside a
  conducted train and the change branch's row. Then `guardBash`'s `gh pr create` loop gains the
  train's case of D-39 (the head from `--head`, `--head=`, `-H` or the checkout's branch, matching
  `^train/\d+$`; the holder from the default run file's `train.claim` with `claimStaleMs` and no agent
  type; the refusal text of D-39 rule 3), placed after the slice's case and before `changeAt`; no
  other rule of the hook changes. `docs/openspec-flow.md` says the train's case in the gate table's
  `gh pr create` row and in "The conductor"; `openspec/roadmaps/coordinator.md` gains, under "Round
  30", one follow-up line for the same refusal of a typed `/devkit train` and of the owner's
  roadmap-line pull request with several active change folders (D-39 rule 4). The fixture is on
  real git, as all of `guard.test.mjs` is (CONTRIBUTING.md: the guard's git readings stay on real
  git; the head row reads the branch through the seam); no test file is added or moved, so
  `scripts/test-map.json` is not edited (`guard.mjs`'s key selects `guard.test.mjs`). Files:
  `plugins/openspec/hooks/guard.mjs`, `plugins/openspec/hooks/guard.test.mjs`,
  `docs/openspec-flow.md`, `openspec/roadmaps/coordinator.md`. Check:
  `node scripts/test-suite.mjs plugins/openspec/hooks/guard.test.mjs --test-name-pattern="^conductor train pr" --concurrency=2`
  passes (the five rows), and
  `node scripts/test-suite.mjs plugins/openspec/hooks/guard.test.mjs --concurrency=2` passes (every
  other `gh pr create` row of the file still green).
- [x] 7.24 Conductor: 6.6's checks and 6.7's whole suite again after 7.23's commit, alone on the
  machine: `claude plugin validate .`, `python3 scripts/gen-catalog.py --check`,
  `node plugins/compozy/kit/scripts/gen-agents.mjs --check`, then `node scripts/test-suite.mjs` as a
  background command with `uptime`; `proof/checks-6.6.txt` and `proof/suite-6.7.txt` replaced with
  the new runs. Check: each check exits 0, and the `suite:` line ends `0 fail`.
- [x] 7.25 Gate: `node scripts/test-suite.mjs --own-files && python3 scripts/check.py` green, after 7.23 and 7.24.
- [x] 7.26 Conductor: 6.6's checks and 6.7's whole suite again after the merge of `origin/main`
  `9542659a` at `142bb0a0` (D-40) and the two fixes of task 7.27 at `3be56614` and `efc08111` (D-41),
  before 6.8. The runs are taken on `efc08111`, not on `142bb0a0` or `3be56614`: the Mac's runs at
  `142bb0a0` with the developer's settings in the shell failed 11 tests each
  (`proof/gate-final-before/gate-final-{train-head,fake,real,direct}.txt`), which the runner fix
  `3be56614` fixed, and its runs at `142bb0a0` with a clean shell failed 2 (`change-state AC-6 ...`
  and `unlocated 2 ...`, `proof/gate-final-before/clean-142bb0a0-gate-final-{train-head,fake,real}.txt`)
  on the developer's own session, which the fixture fix `efc08111` fixed. Taken on the owner's Mac by
  the Mac proof session (the faster machine, side branch `origin/helper-conductor-mac-proof-7`, brought
  into `proof/` at `4e18dac7`), alone on that machine under the whole-suite lock with
  `TMPDIR=/var/tmp/devkit-suite`, each file naming the branch head `efc08111` and the base `9542659a`
  and holding `uptime` before and after; `proof/gate-final-README.md` lists the files:
  1. A simulated train head: `origin/main` `9542659a` joined with `efc08111` by
     `node plugins/openspec/hooks/release-merge.mjs --merge`, as 7.24 built its head (`resolved`,
     `conflicts []`, `adrs []`, `citations []`, packs devkit-openspec and devkit-core renumbered above
     the base; the join `61fa4568`, parents `9542659a` and `efc08111`, its `git show --stat`), then the
     train's command `DEVKIT_SUITE_GIT=real node scripts/test-suite.mjs && python3 scripts/check.py`,
     all in `proof/gate-final-train-head.txt`. The join ran on the proof worktree's detached HEAD at
     `9542659a`, not on a `train-sim` branch: `git checkout -B train-sim` printed `fatal: 'train-sim'
     is already used by worktree ...` (a throwaway worktree of an earlier run holds that name), so the
     join's `oldHead` is the base; the README's note records it.
  2. On `efc08111`: `python3 scripts/check.py`, `python3 scripts/gen-catalog.py --check`,
     `node plugins/compozy/kit/scripts/gen-agents.mjs --check` and `claude plugin validate .`, into
     `proof/checks-final.txt` (`all checks passed`, 21 CompozyOS agents up to date, `Validation passed
     with warnings`: `plugins[5]` unknown field `types`, which Claude Code ignores). The AC-10 greps of
     5.5 are not in that file; they read only `plugins/`, which no commit after `efc08111` changes, and
     run as `git grep -n '<pattern>' efc08111 -- plugins/` for each of 5.5's three patterns they print
     nothing (exit 1, read at this revision).
  3. On `efc08111`: `node scripts/test-suite.mjs --own-files` (the fake git,
     `proof/gate-final-fake.txt`), `DEVKIT_SUITE_GIT=real node scripts/test-suite.mjs --own-files`
     (`proof/gate-final-real.txt`), `node scripts/test-suite.mjs --own-files --direct`
     (`proof/gate-final-direct.txt`), and `node scripts/test-suite.mjs --own-files` with the leaked
     `DEVKIT_*` and `CLAUDE_PLUGIN_OPTION_*` settings set and the real `CLAUDE_CODE_SESSION_ID` left in
     (`proof/gate-final-leaked-env.txt`, the header names the variables), the run that shows both of
     D-41's parts at once. Each selects the whole suite (`selected the whole suite: no entry of
     scripts/test-map.json covers plugins/openspec/skills/devkit-session/SKILL.md`, a file the change
     deletes).
  Only commits that change product or test code need these gates again: a plan-only commit on top of
  `efc08111` (files under `openspec/` or `docs/adr/` only, such as `4e18dac7`, which brings these
  files, and the commit that records this revision) does not, and `python3 scripts/check.py` at the
  final head covers it. Check: each file names `efc08111` (or the train head built from it), each
  check exits 0 or prints nothing, and each run ends `0 fail` with exit 0. Read at this revision:
  `gate-final-train-head.txt` `suite: 80 files, 4884 tests, 4880 pass, 0 fail, 744.2s` then `all
  checks passed`, `# exit: 0`; `gate-final-fake.txt` `0 fail, 371.6s`, `# exit: 0`;
  `gate-final-real.txt` `0 fail, 1124.5s`, `# exit: 0`; `gate-final-direct.txt` `0 fail, 369.7s`,
  `# exit: 0`; `gate-final-leaked-env.txt` `0 fail, 371.5s`, `# exit: 0`; `checks-final.txt`
  `# exit: 0`.
- [x] 7.27 The runner keeps the ambient user settings, and the fixtures the developer's own session,
  out of what a test reads (D-41, the Mac's final gates at `142bb0a0`), in two commits, each test
  first. The first part, in `3be56614`: `runFile` of
  `scripts/test-suite.mjs` deletes `USER_SETTING_VARIABLES` (`DEVKIT_CLAIM_STALE_MS`,
  `DEVKIT_STATE_DIR`, `DEVKIT_HOOK_LOG`, `DEVKIT_TRAIN_IDLE_MS`, `DEVKIT_POLL_SECONDS`, `DEVKIT_HOST`,
  `DEVKIT_TEST_CONCURRENCY`) and every `CLAUDE_PLUGIN_OPTION_*` key from each file's environment,
  `--direct` included; `CONTRIBUTING.md` names the list. Test: `suite-speed env: a test file does not
  see the user settings of the ambient environment, and keeps the rest` in
  `plugins/openspec/hooks/test-suite.test.mjs` (invariant: a test file's environment carries no user
  setting of the shell that runs the suite; layer: the suite runner; suite: suite-speed). Red first:
  before the fix the probe file saw all ten variables. No test file is added or moved, so
  `scripts/test-map.json` is not edited. Check:
  `DEVKIT_CLAIM_STALE_MS=120000 DEVKIT_HOOK_LOG=/var/tmp/x.jsonl DEVKIT_STATE_DIR=/var/tmp/xs CLAUDE_PLUGIN_OPTION_LOAD_LIMIT=1 node scripts/test-suite.mjs plugins/openspec/hooks/tick-gate.test.mjs plugins/openspec/hooks/roadmap-loop-conductor.test.mjs --concurrency=2`
  ends `0 fail` with exit 0, and
  `node scripts/test-suite.mjs plugins/openspec/hooks/test-suite.test.mjs --concurrency=2` ends
  `0 fail` with exit 0.
  The second part, in `efc08111` (D-41's second part, the Mac's clean-shell runs at `142bb0a0`,
  `proof/gate-final-before/clean-142bb0a0-*.txt`): `cmd` of `plugins/openspec/hooks/test-fixtures.mjs`
  takes `cleanEnvLoop` as its default env (`SET_LOOP` blanks `CLAUDE_CODE_SESSION_ID` with the branch
  variables) instead of `cleanEnv`, and `placedOn` of
  `plugins/openspec/hooks/roadmap-loop-upfront-fixtures.mjs` ends a block at an unindented line that
  is no board heading. Tests, in `plugins/openspec/hooks/roadmap-loop-upfront-board.test.mjs`:
  `placedOn takes the rows of the board's blocks and not the lines of a spend section after it` and
  `the default env of cmd blanks the session a developer runs the tests from, so no spend section
  follows the board` (invariant: a board read in a test holds only the board's blocks and nothing the
  developer's own machine adds; layer: the fixtures over the spend section `status` prints after the
  board; suite: roadmap-loop). Red first: before the fix the first read `Spend`, `Outside` and
  `Total:` as change rows, and the second found the `Spend of a` block after the board, as
  `change-state AC-6 ...` and `unlocated 2 ...` failed on the Mac. No test file is added or moved, so
  `scripts/test-map.json` is not edited. Check: with a sample transcript under `CLAUDE_CONFIG_DIR`
  (a `projects/<folder>/<session>.jsonl` holding a `devkit-run: a` result line and a model line, as
  the second test writes it) and `CLAUDE_CODE_SESSION_ID` naming it,
  `node scripts/test-suite.mjs plugins/openspec/hooks/roadmap-loop-upfront-board.test.mjs plugins/openspec/hooks/roadmap-loop-upfront-check.test.mjs --concurrency=2`
  and the same command with `DEVKIT_SUITE_GIT=real` each end `0 fail` with exit 0 (both files whole:
  `suite: 2 files, 72 tests, 72 pass, 0 fail` in each, read at this revision); the Mac's
  `proof/gate-final-leaked-env.txt` runs the whole suite with the real session left in.

## Workflow follow-up

- The verifier writes `evidence.md`; the review bench runs; the delivery numbers the record and writes
  the release from `release.md`; the retro and the archive follow.
- A defect of `flow-check.mjs` (lines 563-581, devkit-openspec 0.50.2) seen in this change: once a task
  of `tasks.md` is ticked, the mtime staleness of a failed readiness is skipped, and the plan-revised
  path needs a matching approval, so a failed readiness never sees the planner's fix; `next` hands
  the planner again with "nothing changed". This change dispatched the readiness review directly. A
  follow-up change on `flow-check.mjs` makes a plan file newer than the failed readiness count as the
  fix while the work has started.
- Two test files fail on the machine `avel` when run without the `openspec` CLI on `PATH` (there it
  exists only under node v26 of fnm; the default node v22 has none), seen 2026-11-28 with
  `node scripts/test-suite.mjs --concurrency=2 plugins/openspec/hooks/flow-check.test.mjs plugins/openspec/hooks/project-loop.test.mjs`:
  - `plugins/openspec/hooks/project-loop.test.mjs`: the file fails at load (`test at
    project-loop.test.mjs:1:1`), first error line
    `AssertionError [ERR_ASSERTION]: openspec init --tools none --no-animation .: undefined`
    (`null !== 0`, from `scratchSlice` at `project-loop.test.mjs:52`).
  - `plugins/openspec/hooks/flow-check.test.mjs`: four tests pass, then the file fails (`test at
    flow-check.test.mjs:1:1`), first error line `Error: A resource generated asynchronous activity
    after the test ended. This activity created the error "AssertionError [ERR_ASSERTION]: openspec
    init --tools none --no-animation .: undefined`.
