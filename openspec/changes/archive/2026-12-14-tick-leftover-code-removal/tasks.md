<!-- devkit-stage tasks result=passed attempt=1 commit=f38b1e1377ada5d5ac40b991d81753685a3aa94d -->
# Tasks

Change: `tick-leftover-code-removal` · Date: 2026-12-13 · Script: `devkit-lite` (no `design.md`: the how is below) ·
Plan base: `main` af08db81 (train 137, merged into the branch at f38b1e13) · Requirements: [requirements.md](requirements.md) · Proposal:
[proposal.md](proposal.md) · Release note: [release.md](release.md) · Spec deltas: `specs/roadmap-conductor`,
`specs/roadmap-coordination`, `specs/coordination-locks`, `specs/change-state`, `specs/stage-models`,
`specs/delivery-train`, `specs/change-coordination`.

The plan files, this one included, are not edited after the plan approval except for ticks. Each task's box is ticked
here when the task is done, and the loop reads the ticks here. A tick does not make the approval stale; any other
edit of a plan file does. Result notes go to `evidence.md` or `proof/`, never into this file.

No task bumps a version, edits a CHANGELOG line or a CI pin, or numbers an ADR: `release.md` carries the release. No
accepted ADR is edited and no ADR is added (ADR 0054 decision 10 decides the removal).

Running tests. The machine has one test slot. A test run waits until no other session holds the slot or the
whole-suite lock (`whole-suite.lock`), runs as a background command of the tool and never with a shell `&`, and
uses `env TMPDIR=/var/tmp/tr`, made with `mkdir -p /var/tmp/tr` when it is missing. While a phase is being written,
only the touched test files run, one at a time, through `node scripts/test-suite.mjs <file>`, never through bare
`node --test`. A task whose check runs a test is the conducting session's, under its slot. Each run's extracted lines
alone go under `openspec/changes/tick-leftover-code-removal/proof/`: the `selected` lines, the `suite:` line and the
exit line, plus, for a red run, the failing test's name and its first assertion line. No raw log goes there and no
home path (`~/` in its place). A mutation is a hand edit of the working tree. It is undone by editing the line back,
never by a git command, and it is never committed.

Siblings. `tick-folder-mismatch-nits` (PR 660) landed in train 137 and is on the plan base: `tick-gate.mjs` and
`tick-gate.test.mjs` hold its edits, and both are deleted here with them (its two new folder-mismatch tests are in the
inventory). `session-per-change-doc` is approved and lands before this change's evidence. It edits "A tick" step 2
(the `# Request: <one line>` title line), the refusal texts of `conductedAgent` and the paragraph "A session per
change." of `docs/openspec-flow.md`, and it leaves three texts to this change: the `waiting-train` and `boarded` texts
and their copies (H-9), the guard's train pull-request refusal (H-6), and the two devkit-core sentences (H-11). The
merge of `main` that brings it keeps its title line in "The drive" step 2 and its `conductedAgent` texts, rewording
only the words "tick" that remain in them, and it leaves "A session per change." as that change wrote it. When such a
merge changes what a task below says, the same commit edits `proposal.md` and `tasks.md`, and the digest is sent
again.

## How

- **H-1 Phases.** Three phases, each leaving the suite green, each deleting a piece of code together with its tests.
  Phase 1, the locks read no tick: guard.mjs's envelope reading and the lock decisions of `roadmap-loop.mjs`. Phase 2,
  the verb and its hook: `tickCmd` and its helpers, `tickReady`, `readyIds`, the `elsewhere` hold, `tick-gate.mjs`,
  the `UserPromptSubmit` entry, `helper-next --machines`, the skill's part "A tick" and the docs that name the verb.
  Phase 3, the task field: the `task` branch of `isConducted` and `conductedOf`, `endRun`'s task, the `@run` owner
  line, the next-tick row, the dead message keys, and the texts that name the conductor's tick. Phase 3's gate is
  the evidence gate.
- **H-2 The surviving `task` field.** `run.task` stays in `emptyRun` (`task: null`) and in `readConductor`
  (`{ id, cron, at }`) of `plugins/openspec/hooks/run-file.mjs`, and `'task'` stays in `OUTLIVES` of
  `plugins/openspec/hooks/change-loop.mjs`. That lets the typed run read it before anything resets it. One function
  reads and writes it: `runCmd` of `plugins/openspec/hooks/roadmap-loop.mjs`. The first two statements of its
  `updateRun` callback, before the `stop` branch, are `left = run.task?.id ?? null; run.task = null;`. Both the stop
  reply and the typed reply then say `roadmap-task-left` once when `left` is not null. The stop's `end` is
  `{ why: 'stopped' }`, and `others.some((r) => r.task)`, `end.task` and `delete run.ownerWaits['@run']` go. With
  `--fresh` the task is now named as well, where it was dropped unnamed. The pinning tests: `sessions T-7 run: a task
  its own run file recorded is cleared and named once; another run file's task is left; tick is no roadmap name`,
  renamed `... tick is a roadmap name` (edited), and the new T5 (the stop path). The retro records that this reading
  can go once no project runs a version that scheduled the task (Workflow follow-up).
- **H-3 The items-run fixtures.** One shared helper for the mechanism, in
  `plugins/openspec/hooks/roadmap-loop-fixtures.mjs`. `MARKER`, `ITEM(over)` and `itemTurn(root, id, opts)` move there
  from `roadmap-loop-sessions.test.mjs`, which then imports them. `itemsOf(ids)` gives
  `{ <id>: ITEM({ session: 'local_<id>' }) }`. `conductedRun(ids, over)` records `items: itemsOf(ids)` in place of
  `task`. In `roadmap-loop-conductor.test.mjs` the module's `TASK`, `withTask` and `CRON` go; `run(over)` becomes
  `{ ...emptyRun(), items: itemsOf(over.queue?.length ? over.queue : ['a']), ...over }`, and `conducted()` writes the
  same shape. `change-loop-remote-state-fixtures.mjs#TASK_REC` becomes `ITEM_REC`, an item of `a`. The modules'
  own `TASK` constants (`roadmap-loop-sessions.test.mjs`, `test-slots.test.mjs`, `roadmap-named-status-conducted.test.mjs`)
  stay only where a test builds an earlier version's run file on purpose (T-7, T5, T6, sessions T-37).
- **H-4 Claims without the tick.** Wherever a kept test used `tick(root, session)` to get a change's claim, it records
  an order for the id (`orders: { <id>: { at, session, claimedAt: null } }`) and calls `itemTurn(root, id, { session })`.
  Wherever it used the tick for the train's claim, it calls `conduct` (the run's session's call, which claims the
  train first). The fixture `claimFor(root, id, session)` in `roadmap-loop-fixtures.mjs` wraps the first; no second
  copy is written.
- **H-5 Lock transcripts.** `tickLines`, `tickRun` and `runOfTick` of `roadmap-loop-conductor.test.mjs` and
  `envelopeOf`, `firingOf` and `SCHEDULED_HEADER` of `roadmap-loop-fixtures.mjs` go, with the fixtures' import of
  `taskIdOf` and `promptOf` from `./tick-gate.mjs`. A kept lock test that ran a tick's session uses
  `lkItem(id, marker)`, added to `roadmap-loop-fixtures.mjs`: a transcript whose first message is
  `devkit-roadmap-item: default <id> <marker>`, the form `guard.test.mjs#ITEM_FIRST` already uses. T7 alone keeps an
  envelope, written inline as the text a firing carries, to prove it gets no lock.
- **H-6 guard.mjs.** Deleted: `TICK_TAG`, `tickTaskId`, `isTickTaskIdOf`, `rootOfTickPrompt`, `tickRootOf`,
  `sameRoot`, `sameClone`, `inTick`, `recordedDelegation`, `ASK_REFUSAL` (exported), the `createHash` import (no other
  user), `'tick'` in `NOT_A_NAME`, and the two `tickRoot` branches of `transcriptEvents` with the `tickRoot` line of
  `roadmapRunOf`. Edited: `inDrive` becomes `inItem` alone (kept under its name, one caller list); `ask` refuses only
  an item's session, and its allow reason `not-a-tick` becomes `not-an-item`; `writerViolation` loses its
  tick-session wording and its `recordedDelegation` branch (reached only by a non-item driver); the train
  pull-request block's message reads `the pull request of <head> is opened only by the session that holds the train's
  live claim; this session does not hold it`; `conductedOf` drops `if (isRecord(parsed.task)) return true;`; and
  `wholeEnd` drops its `isNullOrText(e.task)` test, so that an old end with a task id still reads as an end. Kept:
  `itemOfMessage`, `itemSessionOf`, `ITEM_ASK_REFUSAL`, `holdsClaim`, the retro-proposal reader and the
  `tick-refusals.jsonl` writer. `deliver-check.mjs` keeps calling `conductedOf` unchanged.
- **H-7 roadmap-loop.mjs, by function.** Phase 1: `roadmapStopDecision` (`isDriver` is `isItem`),
  `roadmapAgentDecision` (its driver test is `current.command === 'roadmap item'`), and the texts of `conductedAgent`,
  `conductedStop` (its `refuseOnce` key `tick:` becomes `drive:`) and `trainStop` (its `@train` key and its pointer
  to "The drive" step 3). Phase 2: the header comment, `USAGE` (its `| tick --session ...` part and the `--machines`
  of nothing else), `main` (the `tick` dispatch), `TICK_CRON` (exported), `ELSEWHERE_RECHECK_MS`, `takeOver`,
  `CLAIMABLE_CLASSES`, `spent`, `tickCmd`, the imports of `readyIds` and `tickReady`, `helperNextCmd`'s option list
  (no `--machines`), `itemTurnCmd` (its claim calls `dropOldRefusals(start, ctx.env, at)` as the tick's claim did,
  D-2), and the comments of `tickRecordedCmd` and `sweepRun`. Phase 3: `runCmd` (H-2), `stateRow` (no `task` in its
  run and no `running.next-tick` row), `boardPlaces` (no `@run` place), `ownerLinesOf` (no `@run` key), `lineMessage`
  and `lineTarget` (no `@run` branch), `answeredCmd` (no `key !== '@run'`), `USAGE`'s `|@run` of `answered` and
  `pushed`, and `sessionDecide` (`heldRun` records `items: { [f.id]: ITEM }` and `ended: null` in place of the fake
  `task`). No other function is edited. `remoteVerdict`, `sweepRun`, `sweepOne`, `delegatedAction`,
  `unhandedDelegated`, `sweepAndDelegate`, `clearHandedMarks`, `dropOldRefusals`, `tickRecordedCmd` and
  `refusalsFile` are kept.
- **H-8 run-file.mjs.** Phase 2: `readyIds` and `tickReady` go (both exported); `'elsewhere'` leaves `HOLD_KINDS`
  (an old file's `elsewhere` hold is dropped when read) and `holdReady`'s case. Phase 3: `isConducted` is
  `Object.keys(run.items ?? {}).length > 0 && (run.ended ?? null) === null`. `endRun(run, why, now)` writes
  `ended { why, at, task: null }` and `stopping: false` for a conducted run and returns nothing (review round 1: a session on the previous plugin keeps an end only when `ended.task` is a string or null). `readConductor` keeps an end whose
  `task` is any value, without copying it, and keeps no `@run` owner line. The comment of `itemSessionOf` follows.
- **H-9 change-loop.mjs messages, both languages.** Deleted: `roadmap-no-run`, `roadmap-no-task`,
  `roadmap-task-id-unread`, `roadmap-no-scheduler`, `roadmap-task-installed`, `running.next-tick`. `gate.task-left` stays (every gate id keeps its phrase, T9).
  Reworded: `roadmap-task-left` becomes "Delete the scheduled task {task} an earlier version of the run left, with one
  click in the app's scheduled tasks: this version no longer reads its firings.". `waiting-train` ends "or, in a conducted run, by the run's session.". Each pt-BR twin says the same in the
  register of its neighbours (the session is "a sessão da rodada"). The same tail goes to `deliver-check.mjs#TRAIN_WAIT` and to
  `flow-check.mjs`'s `boarded` reason in both languages, and to the `boarded` row of `ship-change`.
- **H-10 The skill.** In `plugins/openspec/skills/devkit/SKILL.md`, "### A tick" becomes "### The drive". Its intro
  says the part is followed by an item's session for its claim and by the run's session for the sweep and the train.
  It defines `<pack>`, `<session>` and `<settings>` for both, with no `<machines>`, and says the part is read whole at
  the path the item's message names. Step 1 keeps only the `record-delegated` bullet. It closes with `tick-recorded
  --change <id> --gate <g>` and then "run `conduct` again", and its other bullets go with the tick's call. Steps 2 to
  5 keep their text, except that the `helper-next` call loses `<machines>`, "In a tick every hand-off" becomes "In a
  drive every hand-off", the `review` step runs `review-change` on its `agents` path (the tick's Workflow exception
  goes), and the delegated gate "waits for the run's session's sweep". Step 6 loses "Calling a tick again is safe".
  Elsewhere in the skill: the `argument-hint` loses `| roadmap tick`; Settings' `machines` sentence names `run`,
  `next`, `status` and `checkout` only; the Loop's `review` item loses "except a conducted roadmap tick's ..."; the
  title rule loses "a tick's session"; the Train paragraph keeps only its run's-session sentence; the Roadmap intro
  loses "`tick` is a reserved word" and "still ticks (the part "A tick" below)"; "The typed command" loses its first
  paragraph ("When the owner's words are `tick`"); step 5 points at "The drive" step 1 and step 3; "What stays" says
  "a change another machine holds is left to it" and "recorded by the run's session's sweep"; "An item's session"
  points at "The drive" step 2; and the Never bullet "In a tick: ..." becomes "In a drive: ...".
- **H-11 The other texts.** `plugins/openspec/README.md`: the `hooks/tick-gate.mjs` row and the "Prompt (before the
  model)" row go, and the roadmap-loop, AskUserQuestion and overlap-mediator rows name an item's session.
  `plugins/openspec/agents/overlap-mediator.md` description: "a driver's session (a tick's or an item's)" becomes "an
  item's session". `plugins/openspec/skills/ship-change/SKILL.md`: rows `stop-plan-approval` and `stop-retro-answers`
  say "written by the run's session in its sweep", and the `boarded` row as H-9. `plugins/core/skills/review-change/SKILL.md`:
  "Which path runs" loses "or with the scheduled prompt of a conducted `/devkit roadmap` run (...), in that run's tick
  session", and the Never line becomes "Run the `workflow` path on a turn the owner did not type."
  `plugins/core/skills/requirements-grill/SKILL.md`: step 2b says "in a roadmap item's session", and step 2c says "(a
  roadmap item's session: nobody is there to answer)". `docs/openspec-flow.md`: the paragraph "The conductor (ADR
  0044)." goes; "Stopping." ends "and the run's session's next call records the run's end"; "The locks." loses the
  envelope sentence and its tick's-session clauses (an item's session in their place); the opening paragraph loses
  "(a task an earlier run left still ticks, as below)"; and the model paragraph's tick sentence names an item's
  session. `docs/roles.md`: lines 151 and 153 say "an item's session". `docs/coordination-design.md` §10's Claude
  bullet says "Since ADR 0054 a roadmap run is one waiting session per item, ordered by the run's session". `docs/catalog.md`
  is regenerated. `openspec/config.yaml`'s ADR line describes ADR 0044 as it was decided, and the line is not edited.
- **H-12 scripts/test-map.json.** In the commit that deletes the files: the keys
  `plugins/openspec/hooks/tick-gate.mjs` of `files` and of `direct` go. `plugins/openspec/hooks/tick-gate.test.mjs`
  leaves `files["plugins/openspec/hooks/guard.mjs"]`, `files["plugins/openspec/hooks/hooks.json"]` and
  `files["plugins/openspec/hooks/run-file.mjs"]`. `plugins/openspec/hooks/run-file.test.mjs` joins
  `files["plugins/openspec/hooks/run-file.mjs"]`, `files["plugins/openspec/hooks/guard.mjs"]` and
  `direct["plugins/openspec/hooks/run-file.mjs"]`. `test-suite.test.mjs`'s `DIRECT` table follows (`'tick-gate.mjs'`
  goes, `'run-file.mjs'` gains `'run-file'`).
- **H-13 The proof of the rewritten drive manual.** A script proof, P1 to P5 in task 3.8, covers what a command can
  show. P1: `tick` is an unknown verb. P2: `helper-next --machines` is refused. P3: `hooks.json` has no prompt hook.
  P4: a guard run on an envelope transcript. P5: the AC-4 parity. P5 runs the same CLI sequence (`run`, `started`,
  `conduct`, `item-turn`, `helper-next`, `tick-recorded`, `run stop`) on two copies of one scratch project, once with
  `origin/main`'s hooks extracted by `git archive` and once with the branch's. It diffs the outputs, and the only
  expected difference is the `roadmap-task-left` text. Three short `claude -p` runs (task 3.9) cover what the model
  reads. Case A: an item's session with no order reads the skill, runs `item-turn`, says the waiting reply and ends.
  Case B: an ordered item whose roadmap line has an unmet `after:` follows "The drive" step 2: it runs `helper-next`
  with no `--machines`, ends the drive on the `after` hold and runs step 4's `owner-waits`. Case C: the scheduler's
  envelope as the first message gets no hook note, `DEVKIT_HOOK_LOG` holds no `prompt` line, and the run files stay
  byte for byte. Unproven by a real run: the run's session's own turn (`start_session` does not load in `claude -p`),
  the train and a full drive through the review. The text tests and P5 cover them, and the next real roadmap run
  dogfoods them (Workflow follow-up).

Decisions. D-1 (provisional, the coordinator's): an old run file whose tick run already ended holds `ended.task` and
an `@run` line. The line is dropped when read, and the task is not named again. The owner was told when that run
ended. D-2 (provisional): `item-turn`'s claim prunes `tick-refusals.jsonl` as the tick's claim did. Without that, only
the train claim of `conduct` would prune it. D-3 (provisional, scope): the requirements that name a tick only as the
actor of behaviour that survives are read by one added rule per capability, as `proposal.md` says.

Test table. Each new test's name starts `tick-leftover-code-removal T<n>`. Each has a comment above it naming its
invariant, its layer and its suite.

| Test | AC (variant) | Invariant | Layer | Suite | Red by |
|---|---|---|---|---|---|
| T1 | AC-1 (the verb; the word `tick` typed) | `roadmap-loop.mjs tick --session T1 <FLAGS>` exits 3, its `error` starts `usage: roadmap-loop.mjs `, and no run file is written. `run` with the words `tick` on standard input answers `roadmap-unknown` naming `tick`, and writes nothing. T1 asserts each | `main`, `parseWords` | `roadmap-loop-sessions.test.mjs` | the base (`tickCmd` answers; `tick` is a reserved word) |
| T2 | AC-1 (no prompt hook) | `plugins/openspec/hooks/hooks.json` has no `UserPromptSubmit` key, and every `command` it holds names a script that exists under `plugins/openspec/hooks/` | `hooks.json` | `guard.test.mjs` | the base (the entry is there) |
| T3 | AC-3 (one call per value: `''`, `'[]'`, the unsubstituted `'${user_config.machines}'`, `[{"host":"other","folder":"/r","places":2}]`; T3 asserts each) | `helper-next --change a --session T1 <FLAGS> --machines <v>` exits 3 with `error` starting `unknown option --machines; usage: roadmap-loop.mjs `, `reply` equal to `render('en', 'request-unreadable')` and the run file byte-equal. Without the flag the call exits 0 | `helperNextCmd`, `parseOpts` | `roadmap-loop-sessions.test.mjs` | the base (the flag is accepted) |
| T4 | AC-3 (every call of the skill that passes `--machines`) | every line of the devkit skill that holds `--machines` calls `run`, `next`, `status` or `checkout`, and no `helper-next` call, no `conduct` call and no "The drive" line holds it or `<machines>` | skill text | `roadmap-loop-sessions.test.mjs` | the base (step 2's `helper-next ... <machines>`) |
| T5 | AC-2 (the stop path) | `run stop` on a run file that records the task `t-1` and no live claim ends the run, names `t-1` once with `roadmap-task-left`, leaves `task` null, and writes no `@run` line and no `ended.task` | `runCmd` | `roadmap-loop-sessions.test.mjs` | the base (an `@run` line is written) |
| T6 | AC-2, AC-5 (a task alone; a task beside items; asserted for both predicates) | through `agreeOnRunFiles` of `guard.test.mjs`, `conductedOf(root)` and `isConducted(readRun(file))` give false for `{ task }` and true for `{ task, items: { a: entry } }` | `conductedOf`, `isConducted` | `guard.test.mjs` | the base (`{ task }` is conducted); M1 of 3.2 |
| T7 | AC-5 (stop; ask; hand-off; write of `approval.md`; the log) | in an opted-in project whose run file records items and a live claim of `a` by the session, a session whose first message is the scheduler's envelope for the project's own root is judged as a plain session: its stop is allowed, its AskUserQuestion is allowed, a hand-off with another change's brief is not refused by the roadmap lock, and its write of `approval.md` follows the plain rule. `DEVKIT_HOOK_LOG` gains no line with the mode `prompt`. T7 asserts each | `guard.mjs` hooks `stop`, `ask`, `agent`, `write` | `guard.test.mjs` | the base (the ask is refused `tick-never-asks`) |
| T8 | AC-6 (the skills of both packs, the openspec README, the agents, `docs/openspec-flow.md`, `docs/roles.md`; asserted per file) | none of those files matches `/\broadmap tick\b|devkit-roadmap-tick|### A tick|"A tick"|\ba tick's\b|\bthe tick's\b|\bnext tick\b|tick --session|conductor's tick/`. The test names no other file, so its own name and the new test names of this table are outside the scan | text | `roadmap-loop-sessions.test.mjs` | the base (many hits) |
| T9 | AC-4 (every gate id) | every id of `GATE_IDS` has its `gate.<phrase>` message in both languages | message table | `roadmap-loop-sessions.test.mjs` | deleting `gate.task-left` |

AC-4 has no new test of its own. The edited tests keep pinning the items-run replies, and its proof is P5 (3.8)
and the `claude -p` cases (3.9). AC-7 is the grep of 3.7 together with the gates.

Existing tests that pin the removed code. Found by a search of every `*.test.mjs` and fixtures module of the
`plugins/` folders outside `openspec/changes/archive/` (the openspec, core, panel and compozy packs). The terms were
verbs (`'tick'`, `tick(`, `ticked(`, `tick --session`, `roadmap tick`), module and export names (`tick-gate`,
`promptOf`, `rootOfPrompt`, `taskIdOf`, `isTaskIdOf`, `unreadTaskOf`, `envelopeOf`, `firingOf`, `SCHEDULED_HEADER`,
`tickReady`, `readyIds`, `takeOver`, `TICK_CRON`, `ASK_REFUSAL`, `tickRootOf`), field names (`task: { id:`, `TASK`,
`TASK_REC`, `withTask`, `run.task`, `ended.task`, `'elsewhere'`), message keys (the seven of H-9, `roadmap-task-left`,
`@run`) and skill headings (`### A tick`, `"A tick"`). Each matched test is marked deleted, edited or kept. "Kept
(H-3)" means that its body is unchanged and the helper it calls now builds an items run. The panel and compozy packs
have no hit (`loop-templates.test.mjs` names CompozyOS's own `tick` step, out of scope). Not in the tables, and
edited: the helpers `typedPart`, `tickPart` and `staysPart` of `roadmap-loop-conductor.test.mjs` and `typedPart` and
`staysPart` of `roadmap-loop-sessions.test.mjs` (slicing "### The drive"); `ITEM_MEDIATOR` of
`roadmap-loop-sessions.test.mjs` (`"The drive" step 2`); `TRAIN_REFUSAL` of `guard.test.mjs` (the new message);
`TAIL` and the `waiting-train` renders of `delivery-train-next.test.mjs` (lines 909 to 963) and the two `boarded`
renders of `flow-check.test.mjs` (lines 1559 and 1560), all for the new tail; and the `DIRECT` table of `test-suite.test.mjs`
(the test `fast-suite AC-8 the repository's map gives each hook script its direct entry`, edited as H-12).
`removed-reader-prose.test.mjs` is kept: its excuse of "the conductor's tick" no longer matches anything, and its
own cases still pass.

Readers of the removed fields, each marked. `run.task`: `emptyRun`, `readConductor` and `OUTLIVES` are kept (H-2),
and `runCmd` is kept as the one reader. `isConducted` (and through it `localFacts`' boarded count and
`runFactsOf`) and `conductedOf` lose their task branch. `tickReady`, `tickCmd` and `tick-gate.mjs#unreadTaskOf` and
`gate` are deleted. `stateRow` and `runCmd`'s stop are edited. `sessionDecide`'s fake task is edited. `ended.task`:
`endRun` is edited, and `readConductor` and `wholeEnd` are edited to be tolerant. `ownerWaits['@run']`:
`readConductor`, `endRun`, `runCmd`, `boardPlaces`, `ownerLinesOf`, `lineMessage`, `lineTarget`, `answeredCmd` and
`USAGE` are edited. The `elsewhere` hold: `HOLD_KINDS` and `holdReady` are edited, and `tickCmd` is deleted.
`run`'s `elsewhere` class and `roadmap-no-session-elsewhere` are kept, because the typed run reads the remote claim.

| Id | Tasks |
|---|---|
| AC-1 | 2.1, 2.3, 2.4, 3.8 |
| AC-2 | 3.1, 3.3, 3.4 |
| AC-3 | 2.1, 2.5, 2.6, 3.8 |
| AC-4 | 1.3, 2.2, 3.5, 3.8, 3.9 |
| AC-5 | 1.1, 1.2, 3.1, 3.2, 3.8, 3.9 |
| AC-6 | 2.6, 2.7, 3.1, 3.6, 3.7 |
| AC-7 | 3.7, 1.5, 2.8, 3.11 |

## Inventory of the tests that pin the removed code

Line numbers are those of the plan base; the test name identifies each.
`roadmap-loop-conductor.test.mjs`:

| Line | Test | Disposition |
|---|---|---|
| 67 | conductor AC-4 run file: emptyRun carries the conductor fields and readRun keeps an entry only when it is whole and of the right type | edited: readRun no longer keeps an `@run` owner line or `ended.task`; `task` itself is still read |
| 97 | conductor AC-4 run file: a broken run file reads as emptyRun and the tick verb reads no-task from it | edited: the emptyRun half stays, the `tickReady` half goes |
| 114 | conductor AC-4 tickReady: each rule of D-3 over a run read by readRun | deleted (`tickReady`) |
| 128 | conductor AC-4 tickReady: the rule is judged on the run it is given, a queue id outside it is not ready | deleted (`tickReady`) |
| 167 | conductor AC-4 localFacts: open equals the change folders of listWorktrees paths, also with a PATH whose git exits 1 | kept (body unchanged; the `run()` / `conducted()` helper now builds an items run, H-3) |
| 178 | conductor AC-11 heldPlaces: an occupied entry of an open change with no claim counts, one of a change no longer open does not | kept (body unchanged; the `run()` / `conducted()` helper now builds an items run, H-3) |
| 185 | conductor AC-11 prune: with an occupied entry of a removed change and one place, placeDecision after the prune gives the place to the next change | edited: `tickReady` replaced by `holdReady` on the same run |
| 198 | conductor AC-11 limitOf: moved to run-file.mjs and still exported by roadmap-loop.mjs, one rule | edited: the `tick-gate.mjs` copy of `limitOf` goes; run-file and roadmap-loop exports stay |
| 257 | conductor AC-9 stop: with no live claim the end is recorded at once, the task is null and one @run line names the task to delete | edited: the stop names the leftover task once with `roadmap-task-left` and writes no `@run` line (H-2) |
| 269 | conductor AC-9 stop: with a live claim the run is only stopping, and the end waits for the drive | edited: as 257, with a live claim the run is only stopping |
| 280 | conductor AC-9 stop: a roadmap that stops while another records the task writes no @run line, and the last one does | edited: each roadmap's stop names its own file's task; no `@run` line in either |
| 292 | conductor AC-2 run: no decision of run or stop names a delete, an update, a run or the creation of a task | edited: the `tick` half goes; `run` and `stop` still name no creation of a task |
| 315 | conductor AC-4 tick: two items, one claim; the claim names the change and its checkout, and the run line names the places | deleted (tick) |
| 329 | conductor AC-4 tick: a live claim is left alone and the next item is claimed while places remain | deleted (tick) |
| 337 | conductor AC-5 tick: a stale claim is taken over by the next tick | deleted (tick) |
| 347 | conductor AC-4 tick: two tick processes at once leave one claim | deleted (tick) |
| 362 | conductor AC-15 tick: a merged change is swept to the archived hold, and the next item is claimed | deleted (tick; the sweep stays pinned by 373, 381 and sessions T-21) |
| 373 | conductor AC-15 sweepRun: a github hold due is dropped when its wait ended and renewed by ten minutes when it did not; one not due is left alone | kept (body unchanged; the `run()` / `conducted()` helper now builds an items run, H-3) |
| 381 | conductor AC-15 sweepRun: an archived change gets the archived hold, a stale claim is deleted and a live one kept | kept (body unchanged; the `run()` / `conducted()` helper now builds an items run, H-3) |
| 387 | conductor AC-9 tick: the last archive ends the run: ended done, no task, one @run line naming the task, and no removal call | deleted (tick) |
| 404 | conductor AC-9 tick: a stopping run with no live claim ends stopped, with a live claim it is { end: null }, with a stale claim it ends | deleted (tick) |
| 416 | conductor AC-4 tick: with no run recording a task it replies roadmap-no-run and writes nothing | deleted (tick, `roadmap-no-run`) |
| 426 | conductor AC-4 tick: runs are taken in runFiles order: the default’s item first, alpha’s when the default has nothing ready, and the line names alpha | deleted (tick) |
| 444 | unreadable-line AC-5 a conducted run and its tick with an unreadable line work as with it readable | deleted (tick) |
| 499 | unreadable-line AC-1 a tick keeps the hold a line it leaves already had | deleted (tick) |
| 508 | unreadable-line AC-2 a tick whose only ready line cannot be read claims nothing and says why | deleted (tick, `why-unreadable-only`) |
| 517 | unreadable-line AC-3 a tick stops with another error of the line it is about to claim, with no claim | deleted (tick) |
| 525 | unreadable-line AC-1 a tick leaves a line it has just taken over from its pushed branch and cannot read | deleted (tick, takeover) |
| 542 | unreadable-line AC-1 status --board and the tick give the same reason for the same unreadable line | deleted (tick; the board's reason stays pinned by `roadmap-board.test.mjs` unreadable-line AC-1) |
| 553 | conductor AC-9 tick: alpha done while the default run records the task ends alpha with no @run line, and the default’s later end writes it | deleted (tick, `@run`) |
| 568 | conductor AC-5 tick-recorded: clears the delegated hold of a change; a tick with a delegated hold and no live claim gives the record-delegated action | edited: the `tick-recorded` half stays; the tick half goes |
| 585 | conductor AC-8 tick: a record-delegated action handed once and not carried out is not handed again before a ready item is claimed, the claim clears it | deleted (tick; conduct's hand-off of the same action is sessions T-21) |
| 598 | conductor AC-8 tick: with nothing else claimable a record-delegated action not carried out is handed again, and a delegated item is never claimed | deleted (tick) |
| 677 | conductor AC-7 helper-next: a gate the standing answers delegate ends with the delegated hold and writes no gate file | edited: comment wording only |
| 722 | conductor AC-7 tick: a claim drops the refusal lines older than the claim bound | edited: the claim is `item-turn`'s (H-4, D-2) |
| 853 | owner-line-by-hand AC-4 request: train exits 3 naming every gate a request accepts, and writes no request and no line | kept |
| 877 | conductor AC-7 owner-waits: lists the lines of every run, @train first, the queue in order, @run last, and marks the session’s showing | edited: `@run` is no longer listed last |
| 895 | conductor AC-7 owner-watch: exits on a new line, on a line the session was not shown and when the run records no task | edited: "when the run records no task" becomes "when no run is under way" |
| 918 | conductor AC-7 owner-watch: a line another session was shown still wakes this one | kept (body unchanged; the `run()` / `conducted()` helper now builds an items run, H-3) |
| 925 | conductor AC-7 answered: deletes the line and the hold, only for the gate it names, and the next tick claims the item | edited: the claim after the answer is `item-turn`'s (H-4) |
| 938 | conductor AC-7 answered: a blocked line is answered with the decision gate and the next tick claims the item | edited: as 925 |
| 948 | conductor AC-9 archived end: the hold, no line, and the last archived end makes the run done | edited: `tickReady` done replaced by the recorded end |
| 956 | conductor AC-7 answered and pushed: @train answers the default run’s line and its owner hold, @run takes --roadmap, and a line is pushed once | edited: the `@run` part goes; `@train` stays |
| 970 | conductor AC-8 record-delegated: gives the quoted words, answers the gate’s request once and refuses a gate nothing delegates | kept (body unchanged; the `run()` / `conducted()` helper now builds an items run, H-3) |
| 1037 | conductor AC-18 tick: a boarded change gives a train claim before any change, no second train while one is live, and then the changes go on | deleted (tick; conduct's train claim is sessions T-20) |
| 1050 | conductor AC-18 train-end: a merged train deletes the boarded hold of every run file's changes, and the next tick claims the carried change and dispat | edited: the train claim is `conduct`'s and the next claim `item-turn`'s (H-4) |
| 1064 | conductor AC-18 train-end: a change a merged train carried is claimed by the next tick, and its drive reaches its retro, or the close of its pull requ | edited: as 1050 |
| 1087 | conductor AC-18 train-end: a departed train holds github for ten minutes, and nothing is dispatched before its recheckAt | edited: as 1050 |
| 1103 | conductor AC-18 train-end: an owner end writes the @train line (merge, or decision for the base) and nothing is dispatched until answered | edited: as 1050 |
| 1119 | conductor AC-18 train-end: a change left with why red is blocked with train-red and its line, and one left with why conflict is claimable again | edited: as 1050 |
| 1132 | conductor AC-18 train-end: a blocked end writes the @train line of gate decision with its question, releases the claim, and answered clears it; --ques | edited: as 1050 |
| 1176 | conductor AC-18 train claim: a live claim whose heartbeat is older than the idle bound, with no train lock and no @train entry in the ledger, is claim | edited: the train claim is `conduct`'s (H-4) |
| 1190 | conductor AC-18 train claim: an idle-old heartbeat with the train lock live, a live @train suite or trainWaiting in the ledger, or a fresh heartbeat,  | edited: as 1176 |
| 1209 | helper-conductor-nits AC-1 T1 a @train suite or a trainWaiting taken more than two hours ago by a live pid is no work, and the next tick claims the id | edited: as 1176 |
| 1225 | conductor AC-18 train claim: mergeGate, the sweep and the stop's end read an idle train claim as no train under way | edited: as 1176; the tick-gate import goes |
| 1253 | conductor AC-18 tick: a boarded change of alpha and one of the default run give one train claim, in roadmap-run.json | edited: as 1176 |
| 1280 | conductor AC-18 tick: after helperEnd records the loop's waiting-train end in the run file, localFacts reads boarded, tickReady gives @train and the n | edited: `tickReady` goes; `conduct` gives `@train` |
| 1312 | conductor AC-15 sweepRun: a github hold of the loop’s train wait is renewed while the change still waits on GitHub and dropped once it does not, whate | kept (body unchanged; the `run()` / `conducted()` helper now builds an items run, H-3) |
| 1350 | conductor AC-19 precheck: a branch parked on origin that holds the change’s folder is reused, one without it is branch-taken, none asks whether the ba | kept (body unchanged; the `run()` / `conducted()` helper now builds an items run, H-3) |
| 1366 | conductor AC-19 precheck: a local branch that holds the folder is reused, and no origin reads only the local branches | kept (body unchanged; the `run()` / `conducted()` helper now builds an items run, H-3) |
| 1379 | conductor AC-19 helper-next: a change its worktree archived on chore/archive-<id> after its merge, with the main checkout behind origin, is not opened | kept (body unchanged; the `run()` / `conducted()` helper now builds an items run, H-3) |
| 1418 | conductor AC-19 helper-next: a change archived only on the fetched origin, in no checkout of the clone, ends archived and releases its claim in the sa | kept (body unchanged; the `run()` / `conducted()` helper now builds an items run, H-3) |
| 1447 | conductor AC-19 precheck: an id open refuses (one letter, archive) is blocked cannot-open with the name-invalid reply, its owner line and its declared | kept (body unchanged; the `run()` / `conducted()` helper now builds an items run, H-3) |
| 1462 | conductor AC-19 helper-next: a claimed id open refuses ends blocked cannot-open with the name-invalid reply and releases the claim in the same write,  | edited: the claim is `item-turn`'s (H-4) |
| 1473 | conductor AC-19 skip: records the skipped hold with its source and one line for the owner, and the run is done once every item is skipped or archived | edited: `tickReady` done replaced by the recorded end |
| 1488 | conductor AC-20 escalation: a not-delivered end is the escalated hold, its request names it, and its answer reopens the requirements and makes the ite | edited: `tick` and `tickReady` replaced by `item-turn` and the hold (H-4) |
| 1530 | conductor AC-21 helper-next: with the machines setting listing avel and this machine loaded, the item is held load and never opened for avel | kept (body unchanged; the `run()` / `conducted()` helper now builds an items run, H-3) |
| 1541 | conductor AC-21 helper-next: with this machine holding more open changes than avel the item opens here, with no machine named | kept (body unchanged; the `run()` / `conducted()` helper now builds an items run, H-3) |
| 1554 | conductor AC-4 helper-next: an unopened line whose dependency is not archived is held after, and one on no line is blocked | kept (body unchanged; the `run()` / `conducted()` helper now builds an items run, H-3) |
| 1575 | conductor AC-21 tick: a change claimed by avel on origin gets the elsewhere hold for 30 minutes, with no worktree, no drive and no place, and is taken | deleted (elsewhere hold, takeover) |
| 1600 | conductor AC-21 tick: a claim still held at recheckAt gives a new elsewhere hold, and a branch of this machine is taken over at once | deleted (elsewhere hold, takeover) |
| 1610 | conductor AC-21 push: --what open pushes the branch of an opened change and commits nothing | kept (body unchanged; the `run()` / `conducted()` helper now builds an items run, H-3) |
| 1664 | conductor AC-22 places: a change at its review waiting on GitHub with no claim holds a place, and a helper at a grill holds none | kept (body unchanged; the `run()` / `conducted()` helper now builds an items run, H-3) |
| 1685 | conductor AC-22 train-merge: a merge step is held while the train claim is live or its hold is github, and handed again once the train ended | kept (body unchanged; the `run()` / `conducted()` helper now builds an items run, H-3) |
| 1700 | conductor AC-22 train-merge: the held item is claimed again by the next tick once its recheck is due | edited: the claim is `item-turn`'s (H-4) |
| 1707 | conductor AC-22 test-run --train renews the train claim's heartbeat when its slot is taken and when its command ends | kept (body unchanged; the `run()` / `conducted()` helper now builds an items run, H-3) |
| 1729 | conductor AC-22 live-check: an openspec-only merge step gets live-check first, then the merge step once its head passed, and a new head runs it again | kept (body unchanged; the `run()` / `conducted()` helper now builds an items run, H-3) |
| 1742 | conductor AC-22 live-check: with no delivery.live, or a pull request that is not openspec-only, no live-check is given | kept (body unchanged; the `run()` / `conducted()` helper now builds an items run, H-3) |
| 1752 | conductor AC-22 live-check: a passing run records the head, a red one is the blocked hold live-docs-red with its line and no claim | kept (body unchanged; the `run()` / `conducted()` helper now builds an items run, H-3) |
| 1768 | conductor AC-22 live-check: a worktree off the pull request’s head exits 3 and records nothing, and so does a project with no delivery.live | kept (body unchanged; the `run()` / `conducted()` helper now builds an items run, H-3) |
| 1794 | conductor AC-15 sweepRun: a github hold held for the train waits for the train, not for GitHub | edited: the envelope fixture goes; the sweep assertion stays |
| 1815 | conductor locks envelope run: the scheduler’s first message and the printed line make a run in roadmap tick | deleted (envelope) |
| 1822 | conductor locks envelope run: no run without the line, with another task’s tag, another root, the line outside the tag, or the text typed later | deleted (envelope) |
| 1834 | conductor locks envelope run: a tick’s session whose hook payload’s cwd is a linked worktree of the root, as after the drive’s cd, is the same run, an | deleted (envelope) |
| 1860 | conductor locks envelope run: the real first message of a firing, the tag first with no scheduler header, makes a run in roadmap tick, and so do probe | deleted (envelope) |
| 1876 | conductor locks envelope run: a first message whose content is a list of text blocks is read as their joined text, a list with a tool result is not, a | deleted (envelope) |
| 1888 | conductor locks envelope run: an unreadable transcript is no run, and an owner’s typed roadmap tick is read as before | edited: the unreadable-transcript half stays; the typed `roadmap tick` half goes |
| 1894 | conductor locks envelope copies: guard’s run detection and tick-gate’s rootOfPrompt read the same root from the real firing, probe 2’s form and the li | deleted (envelope copies) |
| 1910 | conductor locks envelope copies: guard’s run detection and tick-gate’s rootOfPrompt both read a tag named the root’s task id followed by -<n> (one to  | deleted (envelope copies) |
| 1936 | conductor locks real firing: in a tick’s session opened by the real first message, the stop with a live claim and no wait is refused once, a hand-off  | deleted (envelope; the item's stop rule is sessions T-34/T-35) |
| 1965 | conductor locks real firing: from the claimed change’s worktree, the payload’s cwd after the drive’s cd, the stop with a live claim and no wait is ref | deleted (envelope; as 1936) |
| 1984 | conductor locks stop: the typed session is allowed once the run file records the task, and after the run’s end | edited: "once the run file records the task" becomes "while the run file records item sessions" |
| 1995 | conductor locks stop: a live claim of the session with no wait and nothing in the background is refused once, naming helper-next and helper-release | edited: the transcript is an item's session's and the claim `item-turn`'s (H-4, H-5) |
| 2011 | conductor locks stop: a stage agent or review round in the background lets the stop through | edited: as 1995 |
| 2019 | conductor locks stop: a stopping run still refuses a session that holds a claim with no wait, naming the loop call | edited: as 1995 |
| 2027 | conductor locks stop: a drive that ended at a delegated gate, nothing claimed, another session’s claim and a stale claim let the stop through | edited: as 1995 |
| 2039 | conductor locks stop: a tick's session holding the live train claim with no train hold and no background task is refused once, naming train-loop next  | edited: as 1995, with the train claim `conduct`'s; the message names the drive part |
| 2060 | conductor locks stop: stop-with-train-claim AC-6 a tick’s session of a stopping run that holds the live train claim is still refused once and keeps it | edited: as 2039 |
| 2068 | conductor locks stop: a train claim with a recorded train hold, a background task, or another session’s claim lets the stop through | edited: as 2039 |
| 2080 | conductor locks stop: a named run’s stop rule reads its own run file | edited: as 1995 |
| 2099 | conductor locks agent: a tick’s session hands a role of its claimed change’s script, and the researcher of the check, with that change’s brief | edited: as 1995 (hand-off lock) |
| 2109 | conductor locks agent: another change’s brief, a general-purpose agent, no brief and a role the script does not list are refused; no live claim hands  | edited: as 2099 |
| 2127 | conductor locks agent: a subagent’s own hand-off stays allowed in a conducted run | edited: as 2099 |
| 2146 | unreadable-line AC-5 step 1 of a tick shows each entry of lines as printed | deleted (step 1's `lines` bullet goes with the tick's call) |
| 2153 | conductor skill typed: the typed command loads the session tools, starts the sessions, watches the owner list and says the @run line once | edited: the `@run` sentence goes |
| 2173 | conductor skill tick: the tick part runs tick, carries out its output and drives one claimed change with helper-next, in the background, ending the tu | edited: slices "### The drive"; the `tick` call assertion goes |
| 2206 | conductor skill tick: step 3 maps every train-loop end to its train-end kind | edited: slices "### The drive" |
| 2222 | conductor skill tick: the retro's retro.md is written with the Write tool, proposals only | edited: slices "### The drive" |
| 2233 | conductor skill tick: an action is reported with --after only after its last tool call returned | edited: slices "### The drive" |
| 2244 | conductor skill tick: a precheck that answers name-invalid ends the drive, with nothing more run | edited: slices "### The drive" |
| 2255 | conductor skill tick: a record-delegated action the session does not record runs no record-delegated and no tick-recorded, and the tick runs once more | edited: "the tick runs once more" becomes "conduct runs again" |
| 2263 | conductor skill tick: the tick part reads whole as a file at the note’s path, with no skill-dir or setting placeholder | edited: the part is read whole at the path the item's message names |
| 2270 | conductor AC-6 skill: the tick part names helper-next, request, helper-release and test-run, AskUserQuestion and the scheduled-task verbs only as forb | edited: slices "### The drive"; the forbidden list names no scheduled-task verb but `create a cron or a task` |
| 2285 | conductor AC-22 skill: the settings list holds test_gates and test_concurrency, the typed call carries them, and the tick sends its own test commands  | edited: slices "### The drive" |
| 2326 | conductor AC-16 rows: stop-retro-answers names the delegated words of the sweep and the one exception | edited: the sweep is the run's session's |
| 2352 | conductor AC-7 board: an owner line, the train’s line and the @run line sit in the owner block with where to answer, an unclaimed open change goes on  | edited: the `@run` line and the next-tick row go; the owner line and the train line stay |
| 2371 | conductor AC-7 board: with no task recorded the board is the board it was, and a line of a run without its task shows nowhere else | edited: "with no task recorded" becomes "with no item recorded" |
| 2378 | conductor AC-7 board: the new texts exist in both languages and keep the register of their neighbours | edited: the key list loses `roadmap-no-scheduler`, `roadmap-task-installed`, `running.next-tick`, `gate.task-left` |
| 2387 | conductor AC-7 board: status over a conducted project lists the owner line of its change with where to answer it | edited: the claim is `item-turn`'s (H-4) |
| 2504 | tick-join hold-since: a held line that cannot be read gets no claim and keeps its hold and since | edited: the claim is `item-turn`'s, with an order for `x` and `a` (H-4) |
| 2512 | tick-join hold-since: the same held line, read, is claimed with the hold’s since as its mark | edited: as 2504 |

`roadmap-loop-sessions.test.mjs`:

| Line | Test | Disposition |
|---|---|---|
| 89 | sessions T-1 OUTLIVES: items, orders and wakes outlive the session that typed the run | kept (`task` stays in OUTLIVES) |
| 94 | sessions T-2 isConducted: a task, or items with no end, is conducted; neither, or items whose end is set, is not | edited: a task alone is not conducted; a task beside items is |
| 111 | sessions T-2 endRun: an items run ends with task null and no @run line; a task run ends as before; a run that is neither is left as it is | edited: `endRun` returns nothing, writes `ended {why, at, task: null}` and no `@run` line, for every run |
| 132 | sessions T-2 localFacts boarded: an items run with a boarded hold counts; the same run ended, a file with neither task nor items, and a task run are j | edited: the task run case is not conducted and not counted |
| 254 | sessions T-6 run: an item placed on another machine, and one origin shows another machine claims, get no action and one elsewhere line each | kept (`run`'s elsewhere line, not the hold) |
| 277 | sessions T-7 run: a task its own run file recorded is cleared and named once; another run file’s task is left; tick is no roadmap name | edited: the pinning test of the surviving field (H-2); its `isRoadmapName('tick')` assertion becomes `true` and its name ends "tick is a roadmap name" |
| 291 | sessions T-7 run: a run file that records no task says nothing of a task | kept |
| 774 | sessions T-43 wake bound: WAKE_REDO_MS is thirty minutes | kept (comment only) |
| 793 | sessions T-19 conduct: a ready item is ordered once, the order recorded with the message D-7 states, and a second call gives none | kept (a false hit of the search: `conducted(` is the file's own conduct reader, `TASK` a tasks.md text, `startedTaskOf` a started session's task) |
| 805 | sessions T-19 conduct: two ready items with two places are ordered in queue order, with one place only the first | kept (a false hit of the search: `conducted(` is the file's own conduct reader, `TASK` a tasks.md text, `startedTaskOf` a started session's task) |
| 812 | sessions T-19 conduct: a ready item with the load at the limit gets no order and one held line naming the load and the limit | kept (a false hit of the search: `conducted(` is the file's own conduct reader, `TASK` a tasks.md text, `startedTaskOf` a started session's task) |
| 822 | sessions T-19 conduct: load below the limit gives the order and no line | kept (a false hit of the search: `conducted(` is the file's own conduct reader, `TASK` a tasks.md text, `startedTaskOf` a started session's task) |
| 827 | sessions T-19 conduct: an item in the start-anyway list is ordered at any load, with no line | kept (a false hit of the search: `conducted(` is the file's own conduct reader, `TASK` a tasks.md text, `startedTaskOf` a started session's task) |
| 832 | sessions T-19 conduct: a loaded item whose after is not archived gets no order and no line | kept (a false hit of the search: `conducted(` is the file's own conduct reader, `TASK` a tasks.md text, `startedTaskOf` a started session's task) |
| 841 | sessions T-20 conduct: a boarded change gives the train claim for --session in the default run file, one train action and no order | kept (a false hit of the search: `conducted(` is the file's own conduct reader, `TASK` a tasks.md text, `startedTaskOf` a started session's task) |
| 851 | sessions T-20 conduct: a boarded change while another session holds a live train claim gives no train claim and no train action, and a ready item is s | kept (a false hit of the search: `conducted(` is the file's own conduct reader, `TASK` a tasks.md text, `startedTaskOf` a started session's task) |
| 860 | sessions T-20 conduct: with no boarded change there is no train action | kept (a false hit of the search: `conducted(` is the file's own conduct reader, `TASK` a tasks.md text, `startedTaskOf` a started session's task) |
| 865 | sessions T-21 conduct: a delegated hold gives the record-delegated action of the tick’s shape and the handedAt mark; the tick gives it for a task run | edited: the tick half goes; conduct's record-delegated stays |
| 880 | sessions T-22 conduct: every item archived ends the run done with no task, no @run line, and the run is no longer conducted | edited: "no task, no @run line" stays true; the `@run` assertion is on `ownerWaits` having no `@run` key |
| 892 | sessions T-22 conduct: stopping with no live claim ends the run stopped; with a live claim it does not end | kept (a false hit of the search: `conducted(` is the file's own conduct reader, `TASK` a tasks.md text, `startedTaskOf` a started session's task) |
| 939 | sessions T-24 lost: marks the session lost, keeps the order and the wake, prints the lost line; a typed run starts a new session that conduct wakes | kept (a false hit of the search: `conducted(` is the file's own conduct reader, `TASK` a tasks.md text, `startedTaskOf` a started session's task) |
| 978 | sessions T-43 wake bound: conduct prints no wake for the same key recorded under 30 minutes ago and leaves wakes.a as it was | kept (a false hit of the search: `conducted(` is the file's own conduct reader, `TASK` a tasks.md text, `startedTaskOf` a started session's task) |
| 988 | sessions T-43 wake bound: conduct prints the wake again for the same key recorded 30 minutes ago or more, rewrites wakes.a.at, and a next call prints  | kept (a false hit of the search: `conducted(` is the file's own conduct reader, `TASK` a tasks.md text, `startedTaskOf` a started session's task) |
| 1003 | sessions T-43 wake bound: conduct wakes a new key at once, from a record a minute old or ninety minutes old | kept (a false hit of the search: `conducted(` is the file's own conduct reader, `TASK` a tasks.md text, `startedTaskOf` a started session's task) |
| 1014 | sessions T-43 wake bound: conduct prints no wake for an item with a live claim, a hold not ready, no order, a lost session or an archived change, howe | kept (a false hit of the search: `conducted(` is the file's own conduct reader, `TASK` a tasks.md text, `startedTaskOf` a started session's task) |
| 1040 | sessions T-25 conduct --roadmap alpha: orders only alpha’s items and leaves the default run file byte-equal | kept (a false hit of the search: `conducted(` is the file's own conduct reader, `TASK` a tasks.md text, `startedTaskOf` a started session's task) |
| 1148 | session-titles T19 AC-7 conduct: each idle item whose title moved is renamed, recorded before it is printed, once | kept (a false hit of the search: `conducted(` is the file's own conduct reader, `TASK` a tasks.md text, `startedTaskOf` a started session's task) |
| 1178 | session-titles T20 AC-6 AC-7 conduct: an item with no record, a lost or another session, a live claim or a hold of its own drive is not renamed | edited: its task-run case becomes "a run file with a task and no items", which is no conducted run: still no rename |
| 1205 | session-titles T21 AC-7 conduct: the turn that ends the run also gives its renames | kept (a false hit of the search: `conducted(` is the file's own conduct reader, `TASK` a tasks.md text, `startedTaskOf` a started session's task) |
| 1214 | session-titles T22 AC-6 AC-7 conduct: renames go only to the items’ recorded sessions, and come before a delegated gate’s action | kept (a false hit of the search: `conducted(` is the file's own conduct reader, `TASK` a tasks.md text, `startedTaskOf` a started session's task) |
| 1245 | session-titles T24 AC-7 run file: a written run keeps its titles, and a rename is due from what was read back | kept (the `typedPart` helper above it is edited to slice up to "### The drive") |
| 1301 | sessions T-27 skill typed: starts each session with its input exactly, only on the typed turn, then calls started, say the lines, and conduct | edited: "A tick" step 3 becomes "The drive" step 3 |
| 1316 | sessions T-27 skill typed: keeps the owner’s one place, start anyway and stop, and names no scheduled task | kept |
| 1331 | sessions T-27 skill item part: runs item-turn, says the wait reply, drives a claim with the rules that win, and never asks | edited: "A tick" step 2 becomes "The drive" step 2 |
| 1363 | sessions T-27 skill: the frontmatter stays typed-only and the tick part is not edited by this change | edited: the frontmatter half stays; "the tick part is not edited" goes |
| 1731 | sessions T-37 runFactsOf: an items run is conducted for a change on the roadmap, an ended one, one with no item and a change off the roadmap are not;  | edited: a task alone gives `conducted: false` |
| 1742 | sessions T-37 board: an items run shows its owner line as a conducted run does; an ended one does not | edited: the task run case is not conducted |
| 1797 | sessions board wording: a task run whose item holds a live session still reads the tick row | edited: becomes "a run file that records only a task is no conducted run on the board" |
| 1804 | sessions board wording: the tick text is unchanged and the two session texts exist in both languages | edited: the tick text (`running.next-tick`) is gone; the two session texts stay |
| 1824 | sessions board wording: a change of a named roadmap with no session reads the command with its name, and the default row stays | edited: the tick-gate and `tickReady` imports go; the board half stays |
| 1840 | sessions T-41 tickReady: an items run with no task, and an ended one with ended.task null, give no-task | deleted (`tickReady`) |
| 1846 | sessions T-41 gate: the prompt hook blocks a firing of the project’s task whose only run file is an items run, ended or not, with no model call | deleted (prompt hook) |
| 1983 | session-titles T29 AC-7 conduct: an ordered item with no hold and no live claim is not renamed | kept (a false hit of the search: `conducted(` is the file's own conduct reader, `TASK` a tasks.md text, `startedTaskOf` a started session's task) |
| 2000 | session-titles T33 AC-3 AC-7 conduct: the rename of an archived item keeps the task key, and an item with no task gets none | kept (a false hit of the search: `conducted(` is the file's own conduct reader, `TASK` a tasks.md text, `startedTaskOf` a started session's task) |

`guard.test.mjs`:

| Line | Test | Disposition |
|---|---|---|
| 1971 | upfront AC-1 guard: startedTaskOf skips the host’s leading notes and nothing else | kept (a false hit of the search: `conducted(` is the file's own conduct reader, `TASK` a tasks.md text, `startedTaskOf` a started session's task) |
| 2296 | setup AC-1 skill: the hint lists setup right after status, the description names /devkit setup, the skill stays not model-invocable, and Start sends s | kept (the hint loses `roadmap tick`: edited, one assertion) |
| 2934 | conductor AC-22 conductedOf: some run file of the clone parses and holds an object task, or items with no end (roadmap-run-preopens-sessions D-1) | edited: an object task alone no longer makes a run conducted |
| 2996 | roadmap-run-preopens-sessions T-36 conductedOf and isConducted agree on a task, items with and without an end, neither and a broken file | edited: the task case expects false for both predicates; the parity stays |
| 3084 | multi-roadmaps D-14 skill: the Roadmap section names the files, the flags, the replies and the run line | edited: the `@run` sentence goes |
| 3181 | train-draft-boarding config: the ADRs line holds the record of the draft rule and the held departure | kept (envelope matched only in a comment) |
| 3191 | conductor AC-6 ask: refused in a tick’s session, from its main thread, a stage agent and a review round’s agent, telling it to write an owner line | deleted (envelope tick asks) |
| 3202 | conductor AC-6 ask: a named run’s tick is refused too | deleted (envelope) |
| 3207 | conductor AC-6 ask: allowed in the owner’s typed run, an owner’s typed tick, a plain session, a tick before its line and another project’s tick | edited: the typed-run, plain-session cases stay; the tick cases go |
| 3217 | conductor AC-6 ask: an error, a project not opted in and the bypass let the call through | edited: the envelope fixture goes; error, opt-out and bypass stay |
| 3265 | conductor writers delegated: a tick’s session writes approval.md, retro.md or an answer only after the record-delegated action for that change and gat | edited: the session is an item's session holding the claim (H-5) |
| 3919 | roadmap-run-preopens-sessions T-30 itemOfMessage: a malformed marker, a tick envelope, a later line and a list with a tool result give no item | edited: the tick envelope case stays as "an envelope gives no item" |
| 3968 | roadmap-run-preopens-sessions T-31 itemSessionOf reads the first message only, with no run line needed | kept |
| 3994 | roadmap-run-preopens-sessions T-32 ask: allowed in the typed run’s session, a plain session and a session whose later message holds the line; the tick | edited: the tick case goes |

`tick-gate.test.mjs`:

| Line | Test | Disposition |
|---|---|---|
| 35 | tick-gate AC-3 rule 1: no task is no-task, before the task is installed and after the run ended | deleted (a `tickReady` rule or the prompt hook) |
| 40 | tick-gate AC-3 rule 2: stopping with a live claim or a live train claim is stopping-busy, with neither it is stopping | deleted (a `tickReady` rule or the prompt hook) |
| 47 | tick-gate AC-3 rule 3: every queued id archived, or held archived or skipped, is done | deleted (a `tickReady` rule or the prompt hook) |
| 54 | tick-gate AC-3 rule 4: live claims at the number of places is helpers-full, a stale claim is not a live one | deleted (a `tickReady` rule or the prompt hook) |
| 61 | tick-gate AC-3 rule 5: the first queued item with no hold is ready, a claimed or archived one is skipped, in order | deleted (a `tickReady` rule or the prompt hook) |
| 67 | tick-gate AC-3 rule 5: a queue entry that is no change id is skipped | deleted (a `tickReady` rule or the prompt hook) |
| 72 | tick-gate AC-3 rule 5 delegated: a delegated hold is ready | moved as a `holdReady` test |
| 76 | tick-gate AC-3 rule 5 github, after, elsewhere: ready at recheckAt and not before | moved as a `holdReady` test, without `elsewhere` |
| 84 | tick-gate AC-3 rule 5 place: ready while the held places are fewer than the run’s places | moved as a `holdReady` test |
| 90 | tick-gate AC-3 rule 5 load: ready under the limit, or when the id is in anyway | moved as a `holdReady` test |
| 97 | tick-gate AC-3 rule 5 owner: ready once the owner line of the item is gone | moved as a `holdReady` test |
| 103 | tick-gate AC-3 rule 5 escalated: ready once the answer file and the Reopened item exist | moved as a `holdReady` test |
| 109 | tick-gate AC-3 rule 5 blocked, boarded, archived, skipped: never ready for the change itself | moved as a `holdReady` test |
| 118 | tick-gate AC-3 rule 4a: a boarded hold with no live train claim and no train hold makes @train ready, before any change | moved as a `trainReady` test |
| 127 | tick-gate AC-3 rule 4a train.hold: github at recheckAt, owner once @train’s line is gone, else the train waits | moved as a `trainReady` test |
| 136 | tick-gate AC-3 rule 4a: the train does not dispatch when the places are full, nor when nothing is boarded | moved as a `trainReady` test |
| 141 | tick-gate AC-3 rules 2 and 4a read facts.train, facts.trainOwnerWait and facts.boarded, never run.train | moved as a `trainReady` test |
| 148 | tick-gate AC-3 rule 6: nothing ready is nothing-ready | deleted (a `tickReady` rule or the prompt hook) |
| 152 | tick-gate AC-3 claims: DEVKIT_CLAIM_STALE_MS from 1000 up replaces the two hours, anything else is ignored | moved to `run-file.test.mjs` |
| 204 | tick-gate AC-3 commonDirOf: from the main checkout and from a worktree it equals git rev-parse --git-common-dir | moved to `run-file.test.mjs` |
| 216 | tick-gate AC-3 commonDirOf: no git folder, or a .git file that names nothing, is null | moved to `run-file.test.mjs` |
| 224 | tick-gate AC-3 localRunFilePath: <common dir>/devkit/roadmap-run.json, the same file from the main checkout and a worktree | moved to `run-file.test.mjs` |
| 230 | tick-gate AC-3 localRunFilePath: a named roadmap has roadmap-run-<name>.json beside the default’s file | moved to `run-file.test.mjs` |
| 239 | tick-gate AC-3 localRunFiles: the default first (also when its file is missing), then the named files by name, with the reserved and invalid names left out | moved to `run-file.test.mjs` |
| 252 | tick-gate AC-3 localRunFiles equals runFiles on the fixture repository, from the main checkout and from a worktree | moved to `run-file.test.mjs` |
| 260 | tick-gate AC-3 localFacts: train, trainOwnerWait and boarded come from the default run file, boarded over every listed run file with a task | moved to `run-file.test.mjs`, `task:` replaced by an item |
| 283 | tick-gate AC-3 localFacts: archived names the archive folders, open lists the main checkout and the living worktrees | moved to `run-file.test.mjs` |
| 292 | tick-gate AC-3 localFacts: heldPlaces counts the occupied entries of open changes and leaves out one no longer open | moved to `run-file.test.mjs` |
| 299 | tick-gate AC-3 localFacts: the limit is the setting’s whole number from 1 to 1000, else 80, and the load is a number | moved to `run-file.test.mjs` |
| 307 | tick-gate AC-3 localFacts: an escalated hold is answered when its answer file and its Reopened item exist | moved to `run-file.test.mjs` |
| 361 | tick-gate AC-3 hook (${form}): nothing ready blocks, from the main checkout and from a worktree | deleted (a `tickReady` rule or the prompt hook) |
| 371 | tick-gate AC-3 hook (${form}): stopping-busy, helpers-full and no-task block with their why | deleted (a `tickReady` rule or the prompt hook) |
| 381 | tick-gate AC-3 hook (${form}): a missing run file reads as no run and blocks | deleted (a `tickReady` rule or the prompt hook) |
| 386 | tick-gate AC-3 hook (${form}): a run that ended blocks and names the deletion in the app | deleted (a `tickReady` rule or the prompt hook) |
| 392 | tick-gate AC-3 hook (${form}): an item ready, a run done and a run stopping with no live claim let the firing through with the tick's note | deleted (a `tickReady` rule or the prompt hook) |
| 407 | tick-gate AC-3 hook (${form}): an unset setting is left out of the tick call, and the note's second line names each default the tick then uses and where to set it | deleted (a `tickReady` rule or the prompt hook) |
| 429 | tick-gate AC-3 hook (${form}): a run file that exists but does not parse to an object prints nothing | deleted (a `tickReady` rule or the prompt hook) |
| 438 | tick-gate folder-mismatch AC-1 hook (${form}): a firing of an opted-in root inside another project's folder blocks naming both folders and /devkit roadmap, whatever that project chose, and from a linked worktree of the same clone | deleted (a `tickReady` rule or the prompt hook) |
| 451 | tick-gate folder-mismatch AC-1 hook (${form}): a firing from a symlinked alias of the project root with something ready gets the tick note, not the folder-mismatch block | deleted (a `tickReady` rule or the prompt hook) |
| 462 | tick-gate folder-mismatch AC-2 hook (${form}): a firing of an opted-in root from a folder in no project blocks naming that folder, from the payload's cwd or, with none, the hook's own folder | deleted (a `tickReady` rule or the prompt hook) |
| 472 | tick-gate folder-mismatch hook (${form}): a root with no run file, fired from another project or a folder in no project, gets the folder-mismatch block | deleted (a `tickReady` rule or the prompt hook) |
| 485 | tick-gate folder-mismatch hook (${form}): an empty-string payload cwd blocks naming the hook's own folder from a folder in no project, and gives the tick note from the root's own folder | deleted (a `tickReady` rule or the prompt hook) |
| 495 | tick-gate folder-mismatch AC-4 hook (${form}): a root that is not opted in prints nothing and logs nothing from its own folder, another project's, a folder in no project, or with the hook in an opted-in project | deleted (a `tickReady` rule or the prompt hook) |
| 516 | tick-gate folder-mismatch AC-5 hook (${form}): DEVKIT_HOOK_LOG gets one block line with why folder-mismatch per refused firing and none for a silent one | deleted (a `tickReady` rule or the prompt hook) |
| 535 | tick-gate folder-mismatch AC-3 hook: the envelope, the real firing and the bare stored prompt give the same block from another project and from no project | deleted (a `tickReady` rule or the prompt hook) |
| 546 | tick-gate folder-mismatch AC-6 hook: the project’s own folder and a folder inside it answer as before, and a tag whose name is no task id keeps task-id-unread at home and nothing elsewhere | deleted (a `tickReady` rule or the prompt hook) |
| 568 | tick-gate AC-3 hook: a default run with nothing ready and an alpha run with an item ready print one note | deleted (a `tickReady` rule or the prompt hook) |
| 577 | tick-gate AC-3 hook: both runs blocked block with the first reason that is not no-task | deleted (a `tickReady` rule or the prompt hook) |
| 589 | tick-gate AC-3 hook: a named run file that does not parse prints nothing for the whole firing | deleted (a `tickReady` rule or the prompt hook) |
| 598 | tick-gate AC-3 hook: the end’s reason only when every listed run is no-task and one records ended | deleted (a `tickReady` rule or the prompt hook) |
| 609 | tick-gate AC-3 hook: a boarded change of a named run makes the firing pass for the train | deleted (a `tickReady` rule or the prompt hook) |
| 617 | tick-gate AC-18: a firing with a boarded change and an idle train claim passes with why train | deleted (a `tickReady` rule or the prompt hook) |
| 633 | tick-gate AC-3 hook: a held place blocks as the tick verb claims nothing on the same run files (a default run and an alpha run) | deleted (a `tickReady` rule or the prompt hook) |
| 644 | tick-gate AC-3 hooks.json: UserPromptSubmit lists tick-gate.mjs first, with the 10-second timeout, and no matcher | deleted (a `tickReady` rule or the prompt hook) |
| 650 | tick-gate AC-3 hook: a devkit-roadmap-tick tag whose name is neither this root’s task id nor it with -<n>, its line naming this root, blocks with the reason naming the task and logs task-id-unread; a tag of another task’s name or a line of another root prints nothing | deleted (a `tickReady` rule or the prompt hook) |
| 669 | tick-gate AC-3 hook: a tag named the root’s task id followed by -2 lets a ready firing through with the tick’s note, in the envelope and the real firing, as the id itself does | deleted (a `tickReady` rule or the prompt hook) |
| 682 | tick-gate AC-3 hook: any other prompt, a payload that does not parse and an empty stdin print nothing | deleted (a `tickReady` rule or the prompt hook) |
| 694 | tick-gate AC-3 hook: no common git folder prints nothing | deleted (a `tickReady` rule or the prompt hook) |
| 702 | tick-gate AC-3 hook: DEVKIT_HOOK_LOG gets one JSON line per decision, none for a prompt it ignores | deleted (a `tickReady` rule or the prompt hook) |
| 718 | tick-gate AC-3 hook: importing the module runs nothing and reads no stdin | deleted (a `tickReady` rule or the prompt hook) |

`roadmap-overlaps.test.mjs`:

| Line | Test | Disposition |
|---|---|---|
| 120 | overlap AC-5 reader: with no tasks.md the five sets are empty even when a spec delta exists | kept (false hit) |
| 601 | overlap AC-3 agent: the body names the four output headings, the outcome lines and what it never does | edited: the agent body's "a tick's or an item's" becomes "an item's" |
| 679 | overlap AC-1 lock: the mediator’s stop with a’s brief and no stage file is allowed, so a failed mediator blocks nothing | edited: the stop is an item's session's (H-5) |
| 693 | overlap AC-6 guard: a subagent of the mediator type may not write a plan approval or a request answer | edited: as 679 |
| 706 | overlap AC-6 text: the tick part names the overlap check, the mediator, haiku and that nothing is taken from its reply | edited: `TICK_TEXT` slices "### The drive" |

`roadmap-board.test.mjs`:

| Line | Test | Disposition |
|---|---|---|
| 641 | T-22 status prints the alpha change in its state’s block naming alpha, and status --board files it only in alpha’s groups | kept (body unchanged; the `run()` / `conducted()` helper now builds an items run, H-3) |
| 757 | joined board: the train’s line and the run’s end line of a conducted run sit in the text board’s owner block and in no JSON group | edited: the `@run` line goes; the train line stays |
| 768 | joined board: an alpha change in a conducted default board is judged from alpha’s run (its own hold), shows in the text board, and is in no group of t | kept (body unchanged; the `run()` / `conducted()` helper now builds an items run, H-3) |
| 781 | joined board: a held-after hold names the change it waits for in groups.waiting (the hold’s own `after`), and a line waiting on a roadmap token keeps  | kept (body unchanged; the `run()` / `conducted()` helper now builds an items run, H-3) |
| 1533 | outside lines L-4 the run’s end line naming a ticked line’s id adds no row: the line once, with its outside words | edited: the end line case uses the train line in place of `@run` |

`roadmap-loop-followups.test.mjs`:

| Line | Test | Disposition |
|---|---|---|
| 55 | roadmap-loop skill: the frontmatter and the start modes name the roadmap and the status | edited: the hint and modes lose `roadmap tick` |
| 576 | followups AC-13 skill: the typed command part names the one place the owner answers in and hands nothing | edited: slices up to "### The drive" |
| 731 | roadmap-loop compozy start: stop cancels the roadmap run, pauses the roadmap lines’ change runs and says where each open change stays | kept (CompozyOS) |
| 919 | upfront AC-7 helper-next: the plan approval waits with no place and the drive goes on once approval.md is written | kept (body unchanged; the `run()` / `conducted()` helper now builds an items run, H-3) |
| 955 | lite-plan-approval T10 helper-next: a flow 3 lite change waits at the plan approval with the short reply and no place, and goes on once it is recorded | kept (body unchanged; the `run()` / `conducted()` helper now builds an items run, H-3) |
| 1167 | upfront budget helper-next: at the cap the budget end is printed and the place is kept | kept (body unchanged; the `run()` / `conducted()` helper now builds an items run, H-3) |
| 1182 | upfront AC-9 helper-next: a stage that is no gate, no hold and no end comes as the change loop gave it, but for its title and the cap sentence, and wr | kept (body unchanged; the `run()` / `conducted()` helper now builds an items run, H-3) |

`roadmap-loop-upfront-board.test.mjs`:

| Line | Test | Disposition |
|---|---|---|
| 117 | unlocated 2: the board follows the run file first for an unplaced line, as the state command does | edited: the run is an items run |
| 166 | upfront AC-10 status: a held row is placed by the state’s reason, in the queue with its words | kept |
| 191 | upfront AC-10 command: the state command, helper-next and the board agree on a change held for a place and one held for a dependency | kept (body unchanged; the `run()` / `conducted()` helper now builds an items run, H-3) |
| 240 | upfront AC-9 helper-next: a call prunes the places of changes no longer open before the place rule, and keeps the anyway | kept (body unchanged; the `run()` / `conducted()` helper now builds an items run, H-3) |
| 251 | upfront AC-9 helper-next: the place is decided again on the run file as read under its lock, so of two sessions only one takes the last place | kept (body unchanged; the `run()` / `conducted()` helper now builds an items run, H-3) |
| 351 | upfront merge placement: with the machines setting set a loaded machine opens none and its start is held, whatever the listed machines answer | edited: the run is an items run |

`roadmap-loop-upfront-check.test.mjs`:

| Line | Test | Disposition |
|---|---|---|
| 50 | upfront AC-9 next: start anyway records the changes held by the load now, and a change held later is held again | edited: the run is an items run |
| 143 | remote AC-5 status: a line open only on another machine is listed under way with its machine, never in the queue | kept |
| 199 | remote AC-6 next: a line claimed on origin is never started, and its dependent waits | kept |
| 212 | remote AC-6 next: a declared cannot-open of a line claimed elsewhere is dropped | kept |
| 505 | remote AC-12 probe: the installation is the project-scoped one at or above the folder, else the user-scoped one | kept |

`roadmap-named.test.mjs`:

| Line | Test | Disposition |
|---|---|---|
| 369 | D-3 runFileOfChange: two run files naming the id, the default first | kept (body unchanged; the `run()` / `conducted()` helper now builds an items run, H-3) |
| 391 | D-3 helper-next of a change on the alpha run records its place in the alpha file only | kept (body unchanged; the `run()` / `conducted()` helper now builds an items run, H-3) |

`roadmap-named-status-conducted.test.mjs`:

| Line | Test | Disposition |
|---|---|---|
| 24 | conductor AC-7 board: a conducted default run judges an alpha change from the alpha run file, not from its own task, holds and owner line | edited: `heldRun` and `TASK` build an items run |
| 33 | conductor AC-7 board: with both runs conducted, an alpha change reads the alpha run’s hold, not the default run’s | edited: as 24 |
| 42 | conductor AC-7 board: a conducted alpha run’s owner line puts its change in "Waiting for you", answered in the session the run was typed in | edited: as 24 |

`change-state-since.test.mjs`:

| Line | Test | Disposition |
|---|---|---|

`change-loop-remote-state-locate.test.mjs`:

| Line | Test | Disposition |
|---|---|---|
| 111 | change-state AC-4 command: a roadmap change of a conducted run is running, ready, until a tick claims it | edited: `TASK_REC` replaced by an item; the name ends "until its session claims it" |
| 142 | change-state AC-4 command: a change off the roadmap gets no ready reason in a conducted run | edited: as 111 |
| 890 | commit-message-loose-ends AC-6 K11 the skill keeps a timing remark out of a message | kept |

`change-loop-remote-state-budget.test.mjs`:

| Line | Test | Disposition |
|---|---|---|
| 1017 | change-state AC-4 facts: runFactsOf reads each field of the run file | edited: `runFactsOf` is given an items run; `conducted` follows `isConducted` |
| 1517 | change-state AC-1 command: nothing is written | edited: as 1017 |

`test-slots.test.mjs`:

| Line | Test | Disposition |
|---|---|---|
| 186 | capacity AC-22 ledger: a ledger written by a take is the version-1 shape on disk | kept (the ledger shape) |
| 274 | capacity AC-22 test-run: with only roadmap-run-alpha.json recording a task, a default change’s gate is capped by alpha’s caps | edited: alpha's run file records an item in place of a task |

`delivery-train-next.test.mjs`:

| Line | Test | Disposition |
|---|---|---|
| 780 | delivery-train P9 next: the same session step twice in a row ends blocked, and a different one goes on | edited: the run file records an item in place of a task |

`roadmap-loop.test.mjs`:

| Line | Test | Disposition |
|---|---|---|
| 1812 | fresh-base-check 21: helper-next fetches the base once per call before it judges its change, and a fetch that fails judges from the local copy | edited: the run file records an item in place of a task; no `--machines` on `helper-next` |

`review-round.test.mjs`:

| Line | Test | Disposition |
|---|---|---|
| 2054 | review-round conductor text: Which path runs counts the scheduled prompt of a conducted roadmap run, and Never keeps the Workflow tool for this round  | edited: "Which path runs" names no scheduled prompt; Never keeps the Workflow tool off every untyped turn |

`change-loop-declared-ends.test.mjs`:

| Line | Test | Disposition |
|---|---|---|
| 211 | coordinator-loop-fixes AC-1 T12 the skills name reply waiting-pause and waiting-owner-decision, the decision never as what | edited: slices "### The drive" |
| 243 | coordinator-loop-fixes AC-1 T17 declare on an unreadable record exits 3 with declare-unreadable and leaves the file byte for byte | kept (a false hit of the search: `conducted(` is the file's own conduct reader, `TASK` a tasks.md text, `startedTaskOf` a started session's task) |
| 253 | coordinator-loop-fixes AC-10 T25 the first red gate of a phase hands the implementer fix-gate and records one entry | kept (a false hit of the search: `conducted(` is the file's own conduct reader, `TASK` a tasks.md text, `startedTaskOf` a started session's task) |
| 268 | coordinator-loop-fixes AC-10 T26 a second red gate of the same phase ends the run blocked with tests-red | kept (a false hit of the search: `conducted(` is the file's own conduct reader, `TASK` a tasks.md text, `startedTaskOf` a started session's task) |
| 279 | coordinator-loop-fixes AC-10 T27 with one red recorded, next at the gate still gives the gate, never fix-gate | kept (a false hit of the search: `conducted(` is the file's own conduct reader, `TASK` a tasks.md text, `startedTaskOf` a started session's task) |
| 289 | coordinator-loop-fixes AC-10 T28 a red recorded for phase 1 leaves the first red of phase 2 its own fix | kept (a false hit of the search: `conducted(` is the file's own conduct reader, `TASK` a tasks.md text, `startedTaskOf` a started session's task) |
| 299 | coordinator-loop-fixes AC-10 T29 a red gate declared away from that phase’s gate is refused and records nothing | kept (a false hit of the search: `conducted(` is the file's own conduct reader, `TASK` a tasks.md text, `startedTaskOf` a started session's task) |
| 314 | coordinator-loop-fixes AC-10 T30 the stop is refused after a first red with the fix not handed, and allowed after a second | kept (a false hit of the search: `conducted(` is the file's own conduct reader, `TASK` a tasks.md text, `startedTaskOf` a started session's task) |
| 327 | coordinator-loop-fixes AC-10 T31 the skill’s gate item and the roadmap item 3 name declare gate-red and the exit-3 fallback | edited: slices "### The drive" |
| 418 | coordinator-loop-fixes AC-8 T61 ship-change’s stop-plan-approval row writes - Plan: <next.plan>; the devkit skill names detail.plan | edited: slices up to "### The drive" |

`stage-models-table.test.mjs`:

| Line | Test | Disposition |
|---|---|---|
| 423 | stage-models AC-5 the skill step 2 agent item of a session of its own says the same | edited: slices "### The drive" |

`train-head-gate.test.mjs`:

| Line | Test | Disposition |
|---|---|---|
| 853 | train-head-gate T14 pr-verifier and its copies run the step through the test slot in a conducted run | edited: "a roadmap tick's session" becomes "a roadmap item's session" in its expected text |

`change-loop-compozy-triage.test.mjs`:

| Line | Test | Disposition |
|---|---|---|
| 372 | upfront AC-5 skill: the grill skill and the devkit skill hand the triage only when the grill action’s helpers name it | edited: "in a roadmap tick" becomes "in a roadmap item's session" |

`test-suite.test.mjs`:

| Line | Test | Disposition |
|---|---|---|
| 2494 | fast-suite AC-3 a spawned --own-files --direct run prints the tier and runs only the direct tests; a train branch runs the whole suite | edited: the direct entry `tick-gate.mjs` leaves `DIRECT`, `run-file.mjs` gains `run-file` |

## 1. Setup and the locks read no tick (phase 1)

- [x] 1.1 AC-5: the shared fixtures. In `plugins/openspec/hooks/roadmap-loop-fixtures.mjs` add `MARKER`, `ITEM`,
  `itemsOf`, `itemTurn`, `claimFor` and `lkItem` (H-3, H-4, H-5), and make `roadmap-loop-sessions.test.mjs` import
  `MARKER`, `ITEM` and `itemTurn` from there in place of its own. Check: `git grep -n -e "^const MARKER" -e "^const ITEM "
  -e "^const itemTurn" -- plugins/openspec/hooks/` prints only `roadmap-loop-fixtures.mjs` lines, and the sessions file
  passes whole: `env TMPDIR=/var/tmp/tr node scripts/test-suite.mjs plugins/openspec/hooks/roadmap-loop-sessions.test.mjs`
  (saved as `proof/1-1-sessions.txt`).
- [x] 1.2 AC-5: T7, red. Add T7 to `plugins/openspec/hooks/guard.test.mjs` as the test table says. Check:
  `env TMPDIR=/var/tmp/tr node scripts/test-suite.mjs plugins/openspec/hooks/guard.test.mjs --test-name-pattern="^tick-leftover-code-removal T7"`
  fails on the ask variant (`tick-never-asks`). Save it as `proof/1-2-t7-red.txt`; its evidence row reads
  `pass: red on the base as the plan expects`.
- [x] 1.3 AC-4, AC-5: the guard and the lock decisions (H-6 without its phase 3 items, H-7 phase 1). Edit the phase 1
  tests of the inventory in `guard.test.mjs`, `roadmap-loop-conductor.test.mjs` (the `locks` and `skill`-independent
  lock tests, lines 1815 to 2127) and `roadmap-overlaps.test.mjs` (679, 693), deleting the ones marked deleted, with
  `tickLines`, `tickRun` and `runOfTick` (H-5). Check: the T7 command of 1.2 passes, and each touched file passes
  whole, one at a time (`guard.test.mjs`, `roadmap-loop-conductor.test.mjs`, `roadmap-overlaps.test.mjs`), saved as
  `proof/1-3-<file stem>.txt`.
- [x] 1.4 AC-5: no tick reader is left in the guard. Check: `git grep -n -e TICK_TAG -e tickTaskId -e isTickTaskIdOf
  -e rootOfTickPrompt -e tickRootOf -e sameClone -e "inTick" -e recordedDelegation -e "[^_]ASK_REFUSAL" -e "roadmap tick"
  -e tickRoot -- plugins/openspec/hooks/guard.mjs plugins/openspec/hooks/roadmap-loop.mjs` prints nothing (`[^_]` leaves
  `ITEM_ASK_REFUSAL` out; the grep reads no test file, so no new test name is among its hits). Save it as `proof/1-4-grep.txt`.
- [x] 1.5 AC-7: `tick-bare-prompt-guard-form` has nothing left: the 1.4 grep is its proof, cited by its evidence row.
- [x] 1.6 Gate: `env TMPDIR=/var/tmp/tr node scripts/test-suite.mjs --own-files --direct --concurrency=3` green (AC-4, AC-5). The run's `selected` lines and `suite:` line go under `proof/gate-1.txt`.

## 2. The tick verb and its prompt hook (phase 2)

- [x] 2.1 AC-1, AC-3: T1, T3 and T4, red. Add them to `plugins/openspec/hooks/roadmap-loop-sessions.test.mjs`, and T2 to
  `guard.test.mjs`. Check:
  `env TMPDIR=/var/tmp/tr node scripts/test-suite.mjs plugins/openspec/hooks/roadmap-loop-sessions.test.mjs --test-name-pattern="^tick-leftover-code-removal T[134]"`
  fails on each, and the same with `guard.test.mjs` and `T2` fails. Save them as `proof/2-1-red.txt` (both runs); each
  run is its own evidence row reading `pass: red on the base as the plan expects`.
- [x] 2.2 AC-4: the verb's code goes (H-7 phase 2, H-8 phase 2) and its tests follow the inventory. That covers the
  tick tests of `roadmap-loop-conductor.test.mjs`, now deleted or moved to `itemTurn` and `conduct` (H-4), the
  `tickReady` tests of `roadmap-loop-sessions.test.mjs`, and the `elsewhere` tests. Check: each touched test file passes
  whole, one at a time, saved as `proof/2-2-<file stem>.txt`.
- [x] 2.3 AC-1: the prompt hook goes. Delete `plugins/openspec/hooks/tick-gate.mjs` and
  `plugins/openspec/hooks/tick-gate.test.mjs`, and remove the `UserPromptSubmit` block of
  `plugins/openspec/hooks/hooks.json`. Add `plugins/openspec/hooks/run-file.test.mjs` with the moved cases of the
  inventory (`liveClaim`, `commonDirOf`, `localRunFilePath`, `localRunFiles`, `localFacts`, `holdReady`,
  `trainReady`), each with its invariant, layer and suite comment. In the same commit, edit `scripts/test-map.json` and
  `test-suite.test.mjs` as H-12 says, and remove the fixtures' import from `./tick-gate.mjs` (H-5) and the sessions
  file's `import { gate }`. Check: `git grep -n tick-gate -- plugins scripts` prints nothing, and the T2 command of 2.1
  passes; `run-file.test.mjs` and `test-suite.test.mjs` pass whole, one at a time (`proof/2-3-run-file.txt`,
  `proof/2-3-test-suite.txt`).
- [x] 2.4 AC-1: T1 passes. Check: the 2.1 sessions command with `T1` passes (`proof/2-4-t1.txt`).
- [x] 2.5 AC-3: `helperNextCmd` refuses `--machines` (H-7). Check: the 2.1 sessions command with `T3` passes
  (`proof/2-5-t3.txt`), and the `helperNextOf` fixture and every `helper-next` call of the tests pass no `--machines`
  (`git grep -n "helper-next.*--machines" -- plugins/openspec/hooks` prints only T3's lines).
- [x] 2.6 AC-3, AC-6: the skill (H-10). Edit `plugins/openspec/skills/devkit/SKILL.md` and the skill-slicing tests of
  the inventory. Check: the 2.1 sessions command with `T4` passes (`proof/2-6-t4.txt`); `grep -c "^### The drive$"
  plugins/openspec/skills/devkit/SKILL.md` prints 1, and `grep -c "^### A tick$"` prints 0; the title line `# Request:`
  that `session-per-change-doc` added is in "The drive" step 2 when that change is on the base.
- [x] 2.7 AC-6: the texts of H-11 that name the verb or the hook: `plugins/openspec/README.md`,
  `plugins/openspec/agents/overlap-mediator.md`, the two `ship-change` rows, `review-change` and its test
  (`review-round.test.mjs`, line 2054), `requirements-grill`, and the `docs/openspec-flow.md`, `docs/roles.md` and
  `docs/coordination-design.md` passages. Then run `python3 scripts/gen-catalog.py`. Check:
  `python3 scripts/gen-catalog.py --check` and `node plugins/compozy/kit/scripts/gen-agents.mjs --check` exit 0, and
  `review-round.test.mjs` passes whole (`proof/2-7-review-round.txt`).
- [x] 2.8 AC-7: `tick-why-unreadable-only`, `tick-task-id-unread-elsewhere` and the tick half of
  `tick-machines-flag-unread` have nothing left. Check: `git grep -n -e tickCmd -e TICK_CRON -e takeOver -e readyIds
  -e tickReady -e "'elsewhere'" -e unreadTaskOf -- plugins/openspec/hooks/*.mjs` prints only `deliver-check.mjs`'s
  release states (`state: 'elsewhere'`), which are another reader, and `remoteVerdict`'s and `run`'s classes. Save it as
  `proof/2-8-grep.txt`.
- [x] 2.9 Gate: `env TMPDIR=/var/tmp/tr node scripts/test-suite.mjs --own-files --direct --concurrency=3` green (AC-1, AC-3, AC-4, AC-6). The run's `selected` lines and `suite:` line go under `proof/gate-2.txt`.

## 3. The task field, the texts, and the proof (phase 3, the evidence gate)

- [x] 3.1 AC-2, AC-5, AC-6: T5, T6 and T8, red. Add T5 and T8 to `roadmap-loop-sessions.test.mjs` and T6 to
  `guard.test.mjs`. T8 reads the files as phase 2 left them. Check:
  `env TMPDIR=/var/tmp/tr node scripts/test-suite.mjs plugins/openspec/hooks/roadmap-loop-sessions.test.mjs --test-name-pattern="^tick-leftover-code-removal T[58]"`
  fails on T5 (the `@run` line) and on T8 only for the texts phase 3 changes (the `boarded` row of `ship-change`).
  `guard.test.mjs` with `T6` fails on `{ task }`. Save them as `proof/3-1-red.txt`, with each run its own row.
- [x] 3.2 AC-5: M1, one mutation on the 3.3 tree: in `run-file.mjs#isConducted`, put back `(run.task ?? null) !== null
  || ` before the items test. Run the `guard.test.mjs` `T6` command: it fails on `isConducted: a task alone`, so T6
  pins each predicate. Undo by editing the line back. Save it as `proof/3-2-m1.txt`; its row reads `pass: red under M1
  as the plan expects`. Check: after the undo the T6 command passes.
- [x] 3.3 AC-2: the field (H-2, H-6 phase 3, H-7 phase 3, H-8 phase 3) and the fixtures (H-3). Convert every test of
  the inventory marked "kept (H-3)" or edited for the task run. Check: T5 and T6 pass, and each touched test file
  passes whole, one at a time, saved as `proof/3-3-<file stem>.txt`.
- [x] 3.4 AC-2: one reading remains. Check: `git grep -n -e "run\.task" -e "\.task?\.id" -e "task: TASK" -- plugins/openspec/hooks/*.mjs ':!*.test.mjs' ':!*fixtures*.mjs'`
  prints only the two `runCmd` lines of H-2, and `git grep -n "'@run'" -- plugins/openspec/hooks/*.mjs ':!*.test.mjs'`
  prints nothing. Save both as `proof/3-4-grep.txt`.
- [x] 3.5 AC-4: the messages and the boarded texts (H-9). Check: `git grep -n -e roadmap-no-run -e roadmap-no-task -e
  roadmap-task-id-unread -e roadmap-no-scheduler -e roadmap-task-installed -e running.next-tick --
  plugins` prints nothing; `delivery-train-next.test.mjs` and `flow-check.test.mjs` pass whole, one at a time
  (`proof/3-5-<file stem>.txt`).
- [x] 3.6 AC-6: the 3.1 sessions command passes for T8 (`proof/3-6-t8.txt`), on a tree that holds `session-per-change-doc`'s
  paragraph "A session per change." (merged from `main`); before that merge T8's hit on that paragraph is the sibling's.
- [x] 3.7 AC-6, AC-7: nothing of the tick is left to read. Check:
  `git grep -n -i -e "roadmap tick" -e "devkit-roadmap-tick" -e "next tick" -e "conductor's tick" -- 'plugins/openspec/*.md' 'plugins/core/*.md' docs/openspec-flow.md docs/roles.md`
  prints nothing but `ship-change`'s and `openspec/config.yaml`-free hits of a roadmap line's tick (`tick-roadmap`,
  "the roadmap tick" of the archive), each named in the proof. The grep reads no test file, so T8's name is not among
  its hits. `git diff origin/main --name-only -- docs/adr` prints nothing. Save
  both as `proof/3-7-grep.txt`.
- [x] 3.8 Conductor: AC-1, AC-3, AC-4, AC-5: the script proof P1 to P5 of H-13, in a scratch project under `/var/tmp/tr`.
  P5's base copy comes from `git archive origin/main plugins/openspec/hooks`. Each part is its own evidence row, its
  extracted lines under `proof/p<n>.txt`, with the P5 diff whole (it names no path).
- [x] 3.9 Conductor: AC-4, AC-5: the `claude -p` cases A, B and C of H-13. First one short run probes the login. Then
  each case runs with `CLAUDE_CONFIG_DIR=$HOME/.claude-ultra`, the claude binary called by its path, and
  `--plugin-dir` set to the worktree's `plugins/openspec` and `plugins/core`. Each case's tool-call list and last
  message are extracted to `proof/claude-<case>.txt`, home paths redacted. Each case is its own evidence row, in
  `evidence.md` before the first review round.
- [x] 3.10 `openspec validate tick-leftover-code-removal --type change --strict` passes, `python3 scripts/check.py` exits 0,
  `python3 scripts/gen-catalog.py --check` exits 0 and `claude plugin validate .` passes, on the working tree. Each is
  its own evidence row.
- [x] 3.11 AC-7: `tick-skips-review-nits`, clause by clause, from the proposal's list: each clause's evidence row cites
  the deleted test or code of 2.2, 2.3 or 2.8. Check: `git grep -n -e "takeOver" -e "lines.*claim: null" -- plugins/openspec/hooks/roadmap-loop.mjs`
  prints nothing (`proof/3-11-grep.txt`).
- [x] 3.12 Gate: `env TMPDIR=/var/tmp/tr node scripts/test-suite.mjs --own-files --concurrency=3` green after the last merge of `origin/main` (AC-1 to AC-7). The run's `selected` lines and `suite:` line go under `proof/gate.txt`.

## Workflow follow-up

- At the archive, tick in `openspec/roadmaps/coordinator.md` the line `tick-leftover-code-removal` and these lines, each
  followed by ` (closed by tick-leftover-code-removal)`: `tick-bare-prompt-guard-form`, `tick-machines-flag-unread`,
  `tick-why-unreadable-only`, `tick-skips-review-nits` and `tick-task-id-unread-elsewhere`.
- The retro records that `runCmd`'s reading of a leftover `task` (H-2) can go once no project runs a version that
  scheduled the task, and notes D-1, D-2 and D-3 with the coordinator's answers.
- The next real roadmap run dogfoods "The drive" in the run's session and in an item's session, covering the train
  and a full drive through the review, which 3.9 does not cover.
- The pull request body names `tick-leftover-code-removal`, AC-1 to AC-7 and
  `openspec/changes/tick-leftover-code-removal/evidence.md`.

