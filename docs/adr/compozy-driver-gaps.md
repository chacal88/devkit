# ADR [compozy-driver-gaps]: The CompozyOS driver carries the delivery train, the stage model with its one retry up, and the grill's triage

- Status: accepted
- Accepted by: the owner, on 2026-11-28, in the approval of the plan of change compozy-driver-gaps (openspec/changes/compozy-driver-gaps/approval.md)
- Date: 2026-11-28
- Change: compozy-driver-gaps
- Number: none; this record follows the release-note rule (ADR 0034
  (0034-release-at-merge.md), decision 3), so the delivery of its change gives it the next free number
  on the base and rewrites its citations outside `openspec/changes/`
- Relies on: ADR 0022 (0022-reviewed-changes-leave-on-a-delivery-train.md), decision 4, a train
  departs on request, one at a time, with no timer and no cron; ADR 0023
  (0023-the-model-is-chosen-by-stage.md), decisions 1 and 3, the stage-to-model table and the model
  as part of the loop's contract; ADR 0021 (0021-a-roadmap-run-opens-every-change-at-its-start.md),
  decision 3, and ADR 0010 (0010-openspec-as-the-harness.md), the `requirements-triage` agent that
  answers first the grill questions the files settle; ADR 0017
  (0017-a-change-state-is-derived-in-one-place.md), a change's state derived in one place
- Amends: ADR 0024 (0024-compozy-runs-the-short-loop.md), decision 1 ("a change runs as one short
  generic loop"): the kit gains a second loop, `devkit-train`, which asks `train-loop.mjs` instead of
  `change-loop.mjs`; decision 3 ("`/devkit` starts the run"): `/devkit train` starts that loop's run;
  decision 6 ("the run's state is bookkeeping"): on the CompozyOS driver the run record also holds the
  one retry of a failed stage. ADR 0023 (0023-the-model-is-chosen-by-stage.md), decision 5 ("the retry
  is derived from the transcripts, with no new stored state"): on the CompozyOS driver only, the retry
  is derived from the driver's existing run record, not from transcripts

## Context

ADR 0024 made the CompozyOS driver one short loop that asks the checker each turn, and its change
`compozy-driver` was written before three features of the Claude driver had landed or were carried.
`docs/compozy-kit.md` ("Not carried yet") lists them, and the requirements grill of this change found
none of them in the code at the commit of this record:

- The delivery train (ADR 0022). The CompozyOS view (`buildView` and `VIEW_FIELDS` in
  `plugins/openspec/hooks/change-loop.mjs`, section "the view (D-3)") turns `on-train` and
  `wait-train` into the `github` kind, as it should, but turns `boarded` into a generic owner
  question, and no kit loop runs `train-loop.mjs`, so a project on `settings.driver: compozy` with a
  train can board a change and never depart it.
- The stage model (ADR 0023). The view has no `model` field, so a CompozyOS seat hands its stage to
  the Claude agent on that agent's frontmatter model, and `compozyState` calls `nextAction` without
  the hand-off facts the Claude driver reads its retry from. A seat's outcome is not recorded
  anywhere the checker reads: the run record (`<git common dir>/devkit-compozy/<id>.json`) gets its
  `failed` field only from `run-step` (`runStepCommand`), whose failure ends the next view blocked
  with `step-failed`. A seat that returns `Outcome: failure` goes through `after_role` to `turn_end`,
  and the next view, read with the handed key as `--after`, is the checker's `no-progress` blocked
  end (K2), on any model.
- The triage (ADR 0021 decision 3). The `requirements-triage` agent is installed with the other kit
  agents, but the grill view carries no `helpers` and no loop dispatches the seat, so every grill
  question of a CompozyOS run reaches the owner.

The Claude driver's retry counts the stage's failed hand-offs from the session's transcripts
(`handOffsOf`). A CompozyOS seat is its own CompozyOS session, and nothing the checker reads names
the transcript of the seat's Agent call; the run record is the one file of the CompozyOS driver the
checker already reads and the loop already writes (through `confirm` and `run-step`), so this change adds the recording
of a seat's outcome there (the plan's `record-outcome` step, appending to a `handOffs` list beside
the hand-off `confirm` records). CompozyOS is not installed on the machine this change is planned on;
the earlier live proof ran CompozyOS 0.6.2 on the owner's Mac.

## Decision

1. **A boarded change ends its CompozyOS run.** When the delivery reaches `boarded`, the change's
   view is an end that says the change is boarded and waits for the next train (`waiting-train`),
   not an owner question. `on-train` and `wait-train` stay the `github` kind. Nothing wakes a boarded
   change: the train departs it.
2. **A second kit loop departs the train.** The kit ships a `devkit-train` loop, installed as
   `.compozy/loops/devkit-train/` and listed in the kit manifest, that asks
   `plugins/openspec/hooks/train-loop.mjs next` each turn through `.compozy/bin/devkit-kit`, as the
   change loop asks `change-loop.mjs`. On `settings.driver: compozy`, `/devkit train` (the `train`
   mode of `start`) starts one CompozyOS run of it and says so; with nothing boarded it says
   `train-nothing` and starts nothing. The train still departs only on request, one at a time, with
   no timer and no cron node (ADR 0022 decision 4).
3. **The train's steps run with no agent.** Each `session` step of `train-loop.mjs` (`depart`,
   `update-train`, `push-train`, `open-train-pr`, `enable-auto-merge`, `close-boarded-pr`,
   `clean-train`) is a command the checker built; the loop runs it through a deterministic driver
   command in `plugins/openspec/hooks/compozy-driver.mjs`, as ADR 0024 decision 4 has the loop run
   `accept-decisions` with `run_step`, never adding a flag and never forcing a push. A command's
   refusal keeps its own `reply`. `train-loop.mjs` is not changed; its GitHub wait is the loop's wait
   and its owner end is an `ask` node. The driver command's name and the loop's nodes are the plan's.
4. **The view carries the stage's model.** Every `agent` view and grill view carries `model`, the
   model the Claude driver's action carries for the same stage (`modelsOf`), with any `[1m]` suffix
   dropped, as the Claude driver drops it on its Agent call. The seat passes it on its Agent call;
   CompozyOS itself is given no model key. The view stays derived from the Claude driver's action
   (ADR 0017): no stage model is chosen in the CompozyOS sections.
5. **One retry a model up, read from the run record** (amends ADR 0023 decision 5 on this driver,
   and ADR 0024 decision 6). A seat that returns `failure` on a Haiku or Sonnet stage makes the next
   view of the same progress key carry the next family up (Haiku to Sonnet, Sonnet to Opus), once. A
   second failure of that key, or a failure on Opus, ends the run blocked with `role-failed`, as ADR
   0023 decision 5 says. The failure and the retry taken are read from the existing run record; no
   new file is written. The record's field shape is the plan's.
6. **The grill runs the triage first.** The grill view carries the `helpers` the Claude driver's
   grill action carries. The `devkit-change` loop's grill path runs the `requirements-triage` seat
   on the drafted questions before `ask_grill`; only the questions it passes on reach the owner, and
   each triage answer is recorded in `requirements.md` with its source, as the `requirements-grill`
   skill says. A change whose flow lists no triage helper keeps its grill with no triage.

## Consequences

- Positive: a project on the CompozyOS driver delivers through its train as one on the Claude
  driver does; its stage agents run on the table's models and get the same one retry; its owner is
  asked only what the files do not settle. Each feature reaches the CompozyOS driver from the Claude
  driver's own action or script, so there is still one place that decides it. Three lines leave the
  "Not carried yet" section of `docs/compozy-kit.md`.
- Negative, accepted: the view's shape grows by two fields (`model`, `helpers`), pinned by
  `VIEW_FIELDS` and by the `read` node's `output_schema`; a project that edited its installed
  `devkit-change` loop keeps the old schema until it reinstalls the kit (Accepted: the kit installer
  already reinstalls over an edited loop and keeps what it edited, ADR 0024 Consequences).
- Negative, accepted: the run record stops being pure bookkeeping for one fact. A killed run still
  restarts from the files, but a deleted or lost run record forgets a retry already taken, so that
  stage may be handed once more a model up before it blocks (Accepted: the cost is one extra stage
  run, and no gate rests on the record).
- Negative, accepted: the seat's own CompozyOS session runs on its provider's default model; only the
  Claude agent it hands the stage to follows the table (Accepted: no file shows CompozyOS accepts a
  model key, and the stage's work is the handed agent's).
- Negative, accepted: the train's deterministic steps on CompozyOS run through a second command
  (the driver command of decision 3) that reads `train-loop.mjs`'s action and runs its
  `detail.command`; a step whose meaning `train-loop.mjs` changes must be checked against that
  command (Mitigated: the command runs `detail.command` as given, and the template test pins that no
  flag is added).
- Proof: CompozyOS is not installed on this machine; every proof that needs it is one task named
  "real run on CompozyOS", run on a machine that has it, and its `evidence.md` rows come only from
  that run.

### Review trigger

CompozyOS gains a per-agent or per-session model key; the seat's Agent call stops honouring a
`model` argument; `train-loop.mjs` gains a step that needs judgement (an AI) rather than a command;
a retried CompozyOS stage fails on its stronger model in more than a few runs; the run record is
moved, renamed or made optional.

## Alternatives considered

| Option | Why not |
|---|---|
| The change's own run departs the train when it boards | ADR 0022 decision 4: a train departs on request, one at a time, carrying every boarded change together |
| A timer or cron node in `devkit-train` | ADR 0022 decision 4 rejects a timer and a cron |
| `boarded` kept as an owner question | The owner has nothing to answer: the next step is the train's, and a pending question keeps a run open with nothing to do |
| The train's steps carried by the `change-coordinator` seat running `detail.command` | ADR 0024 rejected the same for `accept-decisions`: an AI would run a deterministic command, and a refusal would come back as the agent's `failure`, losing the command's own `reply` |
| A CompozyOS view added to `train-loop.mjs` | It edits the Claude driver's train script, which this change keeps unchanged, and the driver command reads its existing JSON action |
| A `model:` key in the generated CompozyOS agent files | No file shows CompozyOS accepts one, and the seat's model is not the stage's: the stage runs in the Claude agent it hands off to |
| The CompozyOS view chooses its own model per stage | Two places would choose a stage's model; ADR 0017 keeps a change's state derived in one place |
| The retry derived from the seat sessions' transcripts, as on the Claude driver | Nothing the checker reads names the transcript of a seat's Agent call; the run record is already read by the checker and written by the loop, and this change has the loop record each seat's outcome there |
| A new file for the retry | A second stored log beside the run record, which ADR 0010 decision 3 and ADR 0023 decision 5 avoid |
| No retry on CompozyOS, blocking on the first failure as today | The two drivers would differ on the same stage: a cheaper model's miss would block a CompozyOS run that the Claude driver retries |
| The triage left to the `change-coordinator` seat drafting the grill | ADR 0024 decision 2 gives each role its own seat; the triage is a read-only agent of its own, and the grill seat would both ask and answer |
| An ADR-free change | It changes ADR 0024 decisions 1, 3 and 6 and ADR 0023 decision 5 on the CompozyOS driver, and the view's pinned contract |
