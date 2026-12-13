<!-- devkit-stage proposal result=passed attempt=1 commit=f38b1e1377ada5d5ac40b991d81753685a3aa94d -->
# Proposal

Change: `tick-leftover-code-removal` · Date: 2026-12-13 · Owner: the coordinating session (delegated) · Script:
`devkit-lite` · Requirements: [requirements.md](requirements.md) · Tasks: [tasks.md](tasks.md) · Release note:
[release.md](release.md) · PRD / tech spec: n/a · Decisions: [ADR 0054](../../../docs/adr/0054-roadmap-run-preopens-sessions.md)
decisions 8, 9 and 10, [ADR 0044](../../../docs/adr/0044-helper-conductor.md) decisions 1, 2 and 10 (reversed by ADR 0054
decision 9), [ADR 0051](../../../docs/adr/0051-tick-firing-in-another-folder.md) (moot once its hook is gone).

## Why

ADR 0054 replaced the scheduled task that ticked a roadmap run with one waiting session per item. Its decision 10
kept the tick's code until a later roadmap line would delete it, and this is that line. The `tick` verb, its prompt
hook, the guard's reading of the scheduler's envelope and the task fields a typed run no longer writes still ship and
are still tested. Five open roadmap lines are about that code, and the skill and specs still tell sessions to run or
expect a tick.

## What Changes

- **BREAKING (for a project still on a version that scheduled the task):** `roadmap-loop.mjs tick` is gone. It now
  answers the usage error of an unknown verb, and `/devkit roadmap tick` is no longer a reserved word: `tick` reads as
  a roadmap name like any other.
- `plugins/openspec/hooks/tick-gate.mjs`, its test file and the `UserPromptSubmit` entry of
  `plugins/openspec/hooks/hooks.json` are deleted. No hook of the pack reads a prompt any more. The cases of
  `tick-gate.test.mjs` that pin `run-file.mjs` move to a new `plugins/openspec/hooks/run-file.test.mjs`.
- The guard (`guard.mjs`) stops reading the scheduler's envelope. A first message that carries it gets no lock of its
  own, and the session is judged like any other session. The item's session and the run's session are held as before.
  The ask lock's refusal is now `ITEM_ASK_REFUSAL` alone.
- The run file keeps exactly one reading of `task`. A typed `run`, and a `run stop`, clear a task that an earlier
  version left and name it once with `roadmap-task-left`. Its text now says that this version no longer reads the
  task's firings. `isConducted`, the guard's `conductedOf`, `endRun`, the `@run` owner line, the board's next-tick row
  and the `elsewhere` hold no longer read `task`. A run file that records only a task is no conducted run.
- `helper-next` refuses `--machines` as `conduct` does, and the `devkit` skill no longer passes it.
- The skill's part "A tick" becomes "The drive", which the item's session and the run's session follow. It keeps the
  sweep, the drive (with the `# Request: <one line>` title line that `session-per-change-doc` adds), the train, the
  pushes and the test capacity. The skill's other tick sentences, the README rows, `docs/openspec-flow.md`,
  `docs/roles.md`, `docs/coordination-design.md`, `docs/catalog.md`, `ship-change`, `review-change`,
  `requirements-grill` and the overlap mediator's description no longer name a tick of the roadmap. The paragraph
  "A session per change." of `docs/openspec-flow.md` is left to `session-per-change-doc`.
- The `pr-verifier` agent (`plugins/core/agents/pr-verifier.md`) names a roadmap item's session where it named a
  tick's. The CompozyOS kit's template `plugins/compozy/kit/templates/agents/pr-verifier/AGENT.md` follows it, with
  the generated `.compozy/agents/pr-verifier/AGENT.md` and `.compozy/kit-manifest.json`
  (`node plugins/compozy/kit/scripts/gen-agents.mjs`); `train-head-gate.test.mjs` pins the sentence in each copy.
  The release note adds `devkit-compozy: patch`.
- The message keys `roadmap-no-run`, `roadmap-no-task`, `roadmap-task-id-unread`, `roadmap-no-scheduler`,
  `roadmap-task-installed` and `running.next-tick` are deleted (`gate.task-left` stays: `task-left` is still a gate
  id, and the board renders a phrase for every gate id), in English and in Brazilian
  Portuguese. `roadmap-task-left`, `waiting-train` and `boarded` are reworded in both languages.
- Out of scope: `tick-recorded` and `tick-refusals.jsonl` keep their names. The verbs `wait`, `hold`, `checkout` and
  `push --what grill|plan` are not touched, and neither is CompozyOS's own `compozy-tick` or `.compozy/`. Accepted ADRs
  are not edited, and no ADR is added.

### The roadmap lines this change closes

- `tick-bare-prompt-guard-form`: moot. The guard reads no tick in either form, and no hook reads the prompt.
- `tick-machines-flag-unread`: done for `helper-next`, which refuses `--machines`. The `tick` half is moot, since the
  verb is gone.
- `tick-why-unreadable-only`: moot. The `claim: null` with `why: "ready"` reply was the tick's.
- `tick-skips-review-nits`: moot, clause by clause. There is no tick test of two unreadable lines, of an unplaced line
  or of `lines` on a delegated hand-off reply. There is no skill test of "character for character" or "never
  translate" for the tick's `lines`, since the bullet goes with the tick's call. `docs/openspec-flow.md` needs no
  sentence on the tick's `lines`. No line is taken over, since `takeOver` goes. No firing reaches the model through a
  hook.
- `tick-task-id-unread-elsewhere`: moot. Its code (`tick-gate.mjs`) is deleted. The owner discarded this line and
  `tick-bare-prompt-guard-form` on 2026-12-13.

### The removed requirements, per capability

- `roadmap-conductor`: removed are "An empty tick is refused before the model", "A tick claims at most one item",
  "A tick's prompt is the run's command", "The task fires every five minutes and a tick sweeps the run", "The tick's
  note says which pack settings it did not get", "A firing is read by its task's id or that id with the app's suffix",
  "A firing in another folder is refused naming both folders" and "A task an earlier run left is blocked and named
  once". Three more are replaced under new headers: "A change splits over machines by its pushed branch" by "A change
  opens on its own machine and is left to the machine that claims it", "A run's places count the changes that load
  the tests" by "A run's places count the changes whose stage loads the tests", and "In a run of item sessions the
  run's session and the item's session do the tick's work" by "A tick a requirement names is the work of the run's
  session or the item's session". Two are modified, because they name a driver's session "a tick's or an item's":
  "One read-only mediator per overlapping group" and "The mediator's proposal decides nothing" now name the item's
  session, in their text and in the scenarios that named a tick. A third, "The overlap map is kept in a file beside the
  run file, one entry per group", is modified in its two scenarios that an archive on `main` reworded the same way.
- `roadmap-coordination`: removed are "A change claimed by another machine is driven here only from its pushed branch"
  and "A tick leaves a line it cannot read unclaimed". Four are replaced under new headers: "The roadmap command reads
  its number" by "The roadmap command reads its number, a name or stop", "A typed command or a tick resumes from the
  files" by "A typed command resumes from the files", "A run ends by itself" by "A run of item sessions ends by
  itself", and "The row of a ready change says how it goes on" by "The row of a ready change says whether a session
  goes on with it". One is added: "A tick a requirement of this capability names is a session's turn".
- `coordination-locks`: removed are "The first message of the run's scheduled task counts as a typed tick", "A tick's
  tag and project are the run's own" and "A first message of text blocks is read for the tag as their joined text".
  Three are replaced under new headers: "A change run is known from the typed command and the loop's line" by "A
  change run is known from the typed command and the loop's printed line", "Lock decisions can be recorded" by "Lock
  decisions are recorded when the log is asked", and "The typed session of a conducted run may stop" by "The typed
  session of a run of item sessions may stop". "A roadmap run is known from the typed roadmap command and the loop's
  line" is modified. Two are added: "A run file that records only a scheduled task is no conducted run" and "A tick a
  lock requirement names is an item's session".
- `change-state`: "Each entry carries the time its state began" and "A declared end records when it was declared" are
  modified, because their scenarios named a tick as the one that claims or drives; no added reading rule covers this
  capability.
- Requirements that said a run is conducted because its file records its task are modified to say what is true now,
  that it records item sessions and no end (or its end): `coordination-locks` "A conducted roadmap run's stop is judged
  by its sessions' rules", "In a conducted roadmap run only a claiming session hands work, for its claimed change", "A
  tick's session does not stop while its claim's drive has no wait" and "The run's session holding the train's claim
  stops as a tick's does"; `roadmap-coordination` "The board places each open change by its state"; and two scenarios
  of `change-state` "Each entry carries the time its state began".
- `change-state`: "A ready roadmap change with no claim is running with the reason ready" is replaced by "A ready
  roadmap change of a run of item sessions is running with the reason ready".
- `stage-models`: "The 1M variant is an explicit opt-in" is replaced by "The 1M variant is an explicit opt-in on every
  stage agent".
- `delivery-train`: "A reviewed change boards the train" is modified, because the boarded end names the run's session
  in place of the conductor's tick.
- `change-coordination`: "A change session sets its own title" and "Only a change's own sessions set their title" are
  modified. The title rule no longer names a tick's session, and "the skill's tick part" is now "the skill's drive
  part".

The requirements that still name a tick only as the actor of behaviour that survives (for example "the next tick, or
the run session's next turn") keep their text. The added requirement of each capability reads that word as the run's
session or the item's session, as the replaced roadmap-conductor requirement already did. Their full rewording is not
part of this change; see Decisions. The two mediator requirements above are the exception: they name the tick beside
the item's session, so this change rewords them.

## Acceptance criteria

- AC-1: `roadmap-loop.mjs tick` answers as an unknown verb, and no hook of the pack reads a prompt on
  `UserPromptSubmit`.
- AC-2: the `run` verb still deletes a task an earlier version left in a run file and names it once; no other reading
  of that field remains.
- AC-3: `helper-next` refuses `--machines`, and the `devkit` skill passes it to no verb that refuses it.
- AC-4: a typed roadmap run behaves as before: `run`, `conduct`, `item-turn`, `helper-next` and `tick-recorded` give
  the same replies for a run of item sessions.
- AC-5: the guard holds an item's session and the run's session as before, and a message carrying the scheduler's
  envelope gets no lock of its own.
- AC-6: no skill, spec or document of the pack tells anyone to run or expect a tick of the roadmap; the accepted ADRs
  are not edited.
- AC-7: each of the lines `tick-bare-prompt-guard-form`, `tick-why-unreadable-only`, `tick-task-id-unread-elsewhere`
  and `tick-skips-review-nits` has nothing left to do in the code, and `tick-machines-flag-unread` is done for
  `helper-next`.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `roadmap-conductor`: the tick, its prompt hook, its firing and its takeover requirements go. The machines, places
  and tick-wording requirements are replaced, and the two
  mediator requirements and the two scenarios of the overlap map are modified.
- `roadmap-coordination`: the reserved `tick` word, the tick's resume and end, the takeover, the unreadable-line tick
  and the next-tick row go or are replaced.
- `coordination-locks`: the envelope's reading goes. A task-only run file is no conducted run, and the log records no
  prompt.
- `change-state`: the ready reason is judged for a run of item sessions, not for a run that records its task.
- `stage-models`: the 1M scenario names an item's session in place of a roadmap tick's.
- `delivery-train`: the boarded end names the run's session.
- `change-coordination`: the title rule names no tick's session.

## Impact

- devkit-openspec, hooks: `roadmap-loop.mjs`, `run-file.mjs`, `guard.mjs`, `change-loop.mjs` (message tables) and
  `hooks.json` are edited. `tick-gate.mjs` and `tick-gate.test.mjs` are deleted, and `run-file.test.mjs` is added.
  The test files and fixtures that pin the removed code are edited or lose tests (the inventory in
  [tasks.md](tasks.md)), and `scripts/test-map.json` follows. `deliver-check.mjs` is unchanged: it calls `conductedOf`,
  whose task branch goes.
- devkit-openspec, skills and docs: the `devkit` and `ship-change` skills, `agents/overlap-mediator.md` and
  `README.md`.
- devkit-core: the `review-change` skill (its "Which path runs" and Never lines) and the `requirements-grill` skill
  (steps 2b and 2c), with the test of `review-round.test.mjs` that pins the review-change text.
- Repository docs: `docs/openspec-flow.md`, `docs/roles.md` and `docs/coordination-design.md`, plus
  `docs/catalog.md`, which `scripts/gen-catalog.py` regenerates.
- Roadmap `openspec/roadmaps/coordinator.md`: the five lines above are ticked at the archive (Workflow follow-up).
- Siblings: `tick-folder-mismatch-nits` (PR 660) landed in train 137 and is on the plan base (`main` af08db81). Its
  edits of `tick-gate.mjs` and `tick-gate.test.mjs` are deleted with them. `session-per-change-doc` edits "A tick"
  step 2, the refusals of `conductedAgent` and "A session per change.". This change merges after it, keeps its title
  line and leaves that paragraph alone. It still rewords the three texts that change leaves: the `boarded` and
  `waiting-train` messages, the guard's train pull-request refusal, and the two devkit-core sentences. Other sessions
  edit other functions of `roadmap-loop.mjs`. This change edits only the functions [tasks.md](tasks.md) names.

## Review round 1

- The end of a run is written as `ended {why, at, task: null}`: a session still on the previous plugin keeps an
  end only when `ended.task` is a string or null, and would otherwise read an ended run as conducted.
- Canonical requirements that still described the tick are now in the deltas: in `coordination-locks` the
  coordinator's stop and the typed run's hand-off; in `roadmap-coordination` the change of the number, the stop,
  the end's cleanup and the two base-fetch requirements; in `roadmap-conductor` the hand-off of each stage and
  the delegated gate. The delegated gate is replaced, because its hand-off rules were the tick's: it now states what a
  run of item sessions does, which is also what the base branch does, and one `SHALL` of the old text ("its item
  SHALL never be claimed") has no successor, because the item's session does claim it.
  No accepted ADR states that rule, and `main` already claims the item: `holdReady` answers true for a `delegated`
  hold (`plugins/openspec/hooks/run-file.mjs:408` on `main`), so `item-turn` takes the claim
  (`plugins/openspec/hooks/roadmap-loop.mjs:1795` on `main`).
- "The drive" passes `--lang <l>`, the language of the run's settings.

## Decisions

- Recorded: ADR 0054 decision 10 decides the removal. No new ADR is needed, and no accepted ADR is edited.
- The leftover task is cleared and named by `run` (typed and stop) only. `run.task` survives in `emptyRun`,
  `readConductor` and `OUTLIVES` so that the typed run can read it. The retro records that this reading can go once no
  project runs a version that scheduled the task.
- Provisional (default taken, for the coordinator): an old run file whose tick run already ended holds `ended.task`
  and an `@run` owner line, not `run.task`. After this change nothing names that task again. The `@run` key is dropped
  when the file is read, and `ended.task` is ignored. The owner was already told when that run ended.
- Provisional (for the coordinator): `item-turn`'s claim prunes `tick-refusals.jsonl` as the tick's claim did. Without
  that, only `conduct`'s train claim would prune it.
- Provisional (scope, for the coordinator): requirements that name a tick only as the actor of surviving behaviour are
  covered by one added reading rule per capability and are not reworded one by one. About fifty such blocks exist in
  `roadmap-conductor`, `roadmap-coordination` and `coordination-locks`. Rewording each one is a spec-only follow-up if
  the coordinator wants it.
