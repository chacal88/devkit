<!-- devkit-stage design result=passed attempt=1 commit=00482f8ce9c65560be890373f2dac9336e19d93d -->
# Design

Change: `compozy-driver-gaps` · Date: 2026-11-28 · Owner: Kaue (chacal88) · PRD / tech spec: n/a
(see `proposal.md`, `requirements.md`, ADR 0043). Line numbers are those of
`main` at `b8624bb9`.

## Context

See `proposal.md` (Why). The facts the approach rests on, read at the base:

- The CompozyOS view is built in `plugins/openspec/hooks/change-loop.mjs`, section "the view (D-3)"
  (`:2927-3074`): `VIEW_FIELDS` (`:2936`, twelve fields), `buildView` (`:2941`), `afterConfirm`
  (`:3029`), `compozyState` (`:3044`, which calls `nextAction` with `after` and nothing else), and
  `sameView` (`:3066`, compares each field with `===`). The run record is
  `<git common dir>/devkit-compozy/<id>.json` (`runRecordPath`, `:2881`), read by `readRunRecord`
  (`:2888`), which drops every field it does not know, and written under a lock by
  `updateRunRecord` (`:2904`).
- A boarded change is the Claude driver's end `waiting-for-owner` / `waiting-train` (the row `boarded: 'waiting-train'`, `:1140`);
  `buildView` turns it into the generic `owner` kind (`:3018`). `on-train` and `wait-train` are
  `waiting-on-github` ends (`:1461`), which `buildView` turns into `github` (`:3020`): already right.
- Every Claude action at a stage with a row carries `model` (`stageFields`, `:1225-1226`; the
  default table `DEFAULT_MODELS`, `:83`). The grill action carries `helpers` (`:1326-1333`), the
  helpers of the requirements stage of the change's flow; a flow-1 change gets `[]`.
- The Claude driver's retry is `retried` inside `decide` (`:1290-1300`): it reads `facts.handOffs`,
  a list of `{ key, family, failed }` matched to the action by `handOffKey(action.brief)`
  (`guard.mjs:959`), and runs before `guard` (K1, K2). `nextAction` takes that list as the option
  `handOffs` (`:1590`, `:1613`) as well as reading it from the transcripts (`retry: true`).
- **The record's `failed` field is not written by a seat's failure.** Only `run-step`
  (`runStepCommand`, `:3216-3225`) writes `failed`. A seat that returns `failure` goes through
  `after_role` to `turn_end` (`plugins/compozy/kit/templates/loops/devkit-change/loop.yaml:158-164`),
  and the next view, read with the handed key as `--after`, is K2's `no-progress` blocked end
  (`:1259`). The requirements' assumption on the retry ("field `failed` written by the `failure`
  path") says otherwise. The Context of ADR 0043 said so too after the first plan;
  its author corrected it before the plan approval (readiness round 1, finding 1): at the base a
  seat's `Outcome: failure` is not written to the run record and ends with the `no-progress` blocked
  end, and this change adds the recording (D-7, D-8). Decision 5 of the record leaves the field shape
  to the plan, so D-8 below carries the decision as written.
- The seat paragraph `SEAT` (`plugins/compozy/kit/scripts/gen-agents.mjs:47-55`) maps only
  `Outcome: failure` to `failure`, and a report with no Outcome line to `failure` too; the
  `requirements-triage` agent (`plugins/core/agents/requirements-triage.md`) returns blocks with
  `answered:` or `owner:` and no Outcome line, so its seat would report `failure` today.
- CompozyOS 0.6.2 opens the request of an `ask` with more than one predecessor as soon as `read`
  succeeds (`loop.yaml:302-305`; pinned by `loop-templates.test.mjs:410`, "every ask node of every
  shipped loop has exactly one predecessor").
- The train checker `plugins/openspec/hooks/train-loop.mjs` prints one JSON action per call
  (`next`, `:594-610`): `session` steps `depart`, `update-train`, `push-train`, `open-train-pr`,
  `enable-auto-merge`, `close-boarded-pr`, `clean-train`, each with `detail.command` (an argv);
  ends `waiting-on-github` (`train-checks`, `train-auto-merge-on`), `waiting-for-owner`
  (`train-ready`, `train-running`, `train-nothing`) and `blocked`. With `--after` equal to a session
  step's key it ends blocked ("was done and changed nothing", `:603-606`). It imports
  `change-loop.mjs` (`:23`), and `change-loop.mjs` imports `compozy-driver.mjs` (`:49`).
- `.compozy/bin/devkit-kit` resolves six subcommands (`deliver-check`, `conduct-check`,
  `screens-check`, `change-loop`, `roadmap-loop`, `review-round`) and refuses any other
  (`plugins/compozy/kit/templates/bin/devkit-kit`, the `case` after its header).
- The guard reads a hand-off's stage from `^Change \S+ \([^)]*\), stage ([\w-]+):`
  (`guard.mjs:1087`), and refuses a role the change's flow does not list (`handOffFor`,
  `change-loop.mjs:2857`), whatever the words in the parenthesis.
- CompozyOS is not installed on this machine; the earlier real run used CompozyOS 0.6.2 at
  `/opt/homebrew/bin/compozy` on the owner's Mac
  (`openspec/changes/archive/2026-11-24-compozy-driver/proof/local-run.md`).

## Goals / Non-Goals

**Goals:**

- Carry the three gaps through the Claude driver's own actions and scripts, so each is still
  decided in one place (ADR 0017): the model and the retry come from `nextAction`, the helpers from
  the grill action, the train from `train-loop.mjs`.
- Keep the Claude driver's `next` output and `train-loop.mjs` / `roadmap-loop.mjs` byte-for-byte as
  they are (AC-7).
- Keep every CompozyOS rule of ADR 0024 that the probes found: one predecessor per `ask`, a pass
  route for every gate whose failure routes somewhere, every runtime value through `shellQuote`.

**Non-Goals:**

- A view of its own for the train inside `train-loop.mjs`; any CompozyOS roadmap verb.
- A model for the seat's own CompozyOS session; a model for a view the CompozyOS section builds
  itself (D-6).
- A batch triage of every drafted question at once: the CompozyOS grill drafts one question per turn
  (`buildView`, `:2992-2999`), and the triage follows that turn.

## Decisions

### D-1 The `boarded` kind ends the run (AC-1)

`buildView` gains one row, before the generic `owner` row (`:3018`): an end `waiting-for-owner`
whose `why` is `waiting-train` gives `{ kind: 'boarded', question: action.reply }`. `boarded` is not
in `HANDED_KINDS`, so `confirm` clears the handed key. In `devkit-change/loop.yaml`, `by_kind` routes
`boarded` to a new gate `end_boarded`, whose one criterion prints the question and fails
(`check: "printf '%s\n' {{ .nodes.read.output.question | shellQuote }}; exit 1"`,
`on_result.fail: halt`), the same end the owner's stop uses (`stop_blocked`, `loop.yaml:331-340`): the
run ends without being done, the reply stays in the gate's output, and no request is opened. After
the train merges, `/devkit change <id>` starts a new run that goes on from the files (the retro), as
it does today after any ended run. `stop_when` stays `archived`. Alternatives: an `ask` (rejected by
the record: the owner has nothing to answer); `stop_when` on `boarded` (rejected: it would end the run
as done, which the spec keeps for `archived`).

### D-2 The view's two new fields (AC-4, AC-6)

`VIEW_FIELDS` becomes `[...the twelve, 'model', 'helpers']`, in that order. `model` is a string,
`helpers` an array of strings; both are set in `make`'s defaults (`model: ''`, `helpers: []`).
`sameView` compares `helpers` by its JSON text and every other field with `===` as now. The
`read` node's `output_schema` gains `model: { type: string }` and
`helpers: { type: array, items: { type: string } }`, both in `required`, and the `kind` enum gains
`boarded`.

### D-3 Which views carry a model (AC-4)

`model` is `familyOf(action.model)` (`change-loop.mjs:103`, which drops `[1m]`) for a view built
straight from an `agent` action (`:2981-2985`) and for the grill view (`:2992-2999`); it is `''` for
every other view, including the views the CompozyOS section builds itself (the planner's revision
from the owner's notes, the mock-up facts, the retro answers, `open`, `coordinator` steps). A
`coordinator` or `open` hand-off has no stage subagent of the table on the Claude driver either: the
session does those steps itself, and the skill's Agent call passes a model only for an `agent`
action (`plugins/openspec/skills/devkit/SKILL.md`, Loop, item `agent`). Alternative: the notes
view's model taken from the `approval` stage (`sonnet`) — rejected, it would choose a model in the
CompozyOS section for a hand-off the Claude driver makes on the agent's own model.

### D-4 The seat passes the model; the triage node has no `outcome`

`run_role`'s prompt gains, after the brief, the line
`{{ if .nodes.read.output.model }}Model: {{ .nodes.read.output.model }}{{ end }}`. `SEAT` gains two
bullets, before the Outcome bullets:

- "When the prompt has a line `Model: <name>`, set the Agent call's `model` to that name and leave
  that line out of the brief you hand on."
- "A node whose shape has no `outcome` field (the grill's triage) takes the agent's report in the
  shape it names; the Outcome rules below are for an `outcome` field only."

The twenty-one generated agents under `plugins/compozy/kit/templates/agents/` are generated again
(`node plugins/compozy/kit/scripts/gen-agents.mjs`), and this repository's `.compozy/` is installed
again (D-11). No `model:` key is written to any agent file (ADR 0043 decision 4).

### D-5 The grill view carries the helpers (AC-6)

`helpers` is the grill action's `helpers` (`[]` when absent) on the grill view, `[]` on every other
view. When it names `requirements-triage`, the grill brief changes in two places: the question is
returned as `[<axis>] <question>`, and the answers of the record are written in two groups, the
owner's as today, each triage answer under `### Answered by triage` as
`<n>. <question> → <answer> (source: \`<source>\`)`, as the `requirements-grill` skill says
(`plugins/core/skills/requirements-grill/SKILL.md`, step 2b). A flow-1 change's brief is unchanged.

### D-6 The triage path of the `devkit-change` loop (AC-6)

`after_role` (`loop.yaml:158-164`) gets four routes, first match wins:

1. `nodes.read.output.kind == "agent"` → `record_outcome` (D-8).
2. `nodes.read.output.kind == "grill" && nodes.run_role.output.question != "" && "requirements-triage" in nodes.read.output.helpers` → `run_triage`.
3. `nodes.read.output.kind == "grill" && nodes.run_role.output.question != ""` → `ask_grill` (unchanged).
4. default → `turn_end`.

New nodes, each `ask` with one predecessor:

- `run_triage` (`run-agent`, agent `requirements-triage`, `environment: { mode: directory,
  directory: "{{ .nodes.read.output.root }}" }`, `retry.max_attempts: 1`, `timeout: 30m`,
  `on_error.route: ask_grill_untriaged`). Prompt, first line
  `Change {{ .inputs.change_id }} (devkit-change run), stage requirements: triage of the grill`
  (the guard reads the id and the stage, `guard.mjs:1087`; the view has no script field and this
  change adds none), then the request when it is not empty, then `1. {{ .nodes.run_role.output.question }}`,
  then "Report verdict answered, with the answer and its source as `path[:line]`, or owner, with
  why nothing written settles it." `output_schema`: `verdict` (`answered`, `owner`), `answer`,
  `source`, `summary`, all required strings.
- `triage_route` (`route`): `verdict == "answered" && source != ""` → `record_triage`; default →
  `ask_grill_triaged`.
- `record_triage` (`gate`): `change-loop record-answer --change … --gate grill --question <q>
  --answer <answer> --source <source> --lang …`; edge to `turn_end`, `on_result.fail:
  next_generation`.
- `ask_grill_triaged` and `record_grill_triaged`, `ask_grill_untriaged` and
  `record_grill_untriaged`: copies of `ask_grill` and `record_grill`, one pair per source, as the
  four blocked asks are (`loop.yaml:302-305`).

`record-answer` gains `--source <text>`, accepted only with `--gate grill`; the record's grill entry
becomes `{ question, answer, source, at }`, `source` `''` for the owner's. `readRunRecord` keeps
`source` when it is a string.

### D-7 The record's new fields

`emptyRecord` (`:2878`) becomes
`{ version: 1, handed: null, stage: null, failed: null, handOffs: [], answers: { … } }`:

- `stage`: `{ key, brief, model } | null`, set by `afterConfirm` for a confirmed `agent` view
  (`key` the progress key, `brief` `handOffKey(view.brief)`, `model` the view's model) and cleared
  for every other kind. `handed` keeps its shape, so the "kinds it records" test stays as it is.
- `handOffs`: `[{ key, family, failed, at }]`, appended by `record-outcome` (D-8), read by
  `compozyState`, cleared by `compozy-retry`. `family` is the view's model, `null` when it was empty.
- `readRunRecord` keeps each new field only when its shape is right (a list entry with a string
  `key` and a boolean `failed`), as it does for the others; an old record reads with `stage: null`
  and `handOffs: []`. The version stays 1: the fields are optional.

### D-8 The outcome record step and the retry (AC-5)

`change-loop record-outcome --change <id> --outcome <done|failure> --lang <l>` appends
`{ key: stage.brief, family: stage.model || null, failed: outcome === 'failure', at }` to `handOffs`
and clears `stage`. It refuses (exit 3, nothing written) when the record holds no `stage` or the
outcome is neither word. It does not ask the checker: after the agent ran, the checker's current step
has moved, and `stage` is the record of the hand-off `confirm` confirmed (the same guard as the record
steps' "the question the run asks", read from the record `confirm` wrote). In the loop,
`record_outcome` is a gate after `after_role`'s first route, with the edge to `turn_end` and
`on_result.fail: next_generation`.

`compozyState` passes `handOffs: record.handOffs` to `nextAction` (both with and without `guard`).
`decide`'s own `retried` then does the rest: one failure on Haiku or Sonnet gives the same action
with the model one up and the same progress key; two in a row, or one on Opus, gives the blocked end
`role-failed`; a `done` resets the count; a stage file written `result=failed` gives the fix, whose
brief and key differ. No line of `decide` or `nextAction` changes, so the Claude driver's `next` is
unchanged (AC-7). `compozy-retry` (`:3227`) clears `stage` and `handOffs` with `handed` and
`failed`, so the owner's retry hands the stage on its table model as a first hand-off. Alternatives:
the `failed` field reused for a seat's failure (rejected: it ends the run at once with `step-failed`
and holds no family or count); a new file (rejected by the record, decision 5).

### D-9 The train commands of `compozy-driver.mjs` (AC-2, AC-3)

`plugins/openspec/hooks/compozy-driver.mjs` gains `TRAIN_LOOP = 'devkit-train'`, an option
`loop` of `readiness` (default `CHANGE_LOOP`, used by the `kit-missing` row), five exported
functions and a command line (`isMain`, as `train-loop.mjs` does), so that it runs nothing when
imported. It reads the train checker by spawning
`node <hooks>/train-loop.mjs next --lang <l> [--after <key>]` in the main checkout and parsing its
JSON whatever its exit code (no JSON: a `LoopUsageError`, exit 2); it never imports
`train-loop.mjs`, which imports `change-loop.mjs`, which imports this module. The spawn is an
injectable `spawn` option (the shape of `spawnSync`'s result), as `exec` is for `compozy`.

The train record is `<git common dir>/devkit-compozy/train/record.json` (`{ version: 1, handed:
{ key, at } | null, failed: { key, reply, at } | null }`): a folder no change id can name, since a
change's record is `devkit-compozy/<id>.json`. It is written with `updateRunRecord`, which gains an
optional reader argument (default `readRunRecord`).

- `trainView(cwd, { lang, guard })`: the train action, asked with `--after` the handed key when
  `guard` is true, as a view `{ version: 1, kind, step, progress_key, reply }`: a recorded failure
  whose key is the handed key or the action's → `blocked` with its reply; `session` → `step`;
  `waiting-on-github` → `github`; `waiting-for-owner` with `why` `train-nothing` → `done`; any other
  `waiting-for-owner` → `owner`; `blocked` → `blocked`.
- `train-confirm --lang <l> --view <json>`: the view recomputed with `guard`; equal in every field →
  exit 0 and `handed` set to the key for `step` (cleared otherwise; `failed` cleared unless the view
  was built from it); else exit 1, printing the current view.
- `train-step --lang <l>`: the view recomputed without `guard` must be `step` with the handed key,
  else exit 1 and nothing runs. It runs `detail.command` as given (`command[0]` with the rest as
  arguments, no shell, in the main checkout, environment passed through): exit 0 → `failed` cleared,
  exit 0. A non-zero exit whose stdout is JSON with a `reply` (the departure's red or empty train)
  → `failed` recorded with that reply, exit 1. Any other non-zero exit → nothing recorded, exit 0:
  the next turn's `--after` then gets the checker's own "changed nothing" end, as the Claude driver
  gets it by running `next` after the command.
- `train-retry`: clears `handed` and `failed`.
- `train-start --lang <l>`: the project gate of the `train` verb (`projectGate`, as `start` runs it);
  `readiness(main, { loop: TRAIN_LOOP })` → `compozy-unavailable` with its fix (exit 3); a live run of
  `devkit-train` (`liveRuns`) → `compozy-train-running` (exit 0, nothing started); the train action
  (no `--after`): `train-nothing` or `blocked` → its own `reply`, mode `train-nothing` or
  `train-blocked`, exit 3, nothing started; any other → `startRun(main, TRAIN_LOOP, { lang })` →
  `compozy-train-started` (or `compozy-train-started-no-url`), exit 0. Output: `{ version: 1, mode,
  runId, url, reply }`, as `compozy-start`'s.

Three message keys join both languages of the table in `change-loop.mjs` (`compozy-train-started`,
`compozy-train-started-no-url`, `compozy-train-running`). `.compozy/bin/devkit-kit` resolves
`compozy-driver` like `change-loop` (the devkit-openspec hooks, `$DEVKIT_HOOKS` first). Alternative:
the commands in `change-loop.mjs` (rejected: the record's decision 3 names `compozy-driver.mjs`).

### D-10 The `devkit-train` loop (AC-3)

`plugins/compozy/kit/templates/loops/devkit-train/loop.yaml`, modelled on `devkit-change`: input
`lang`; `contract` with `iteration_cap: 0`, `no_progress: { window: 0 }`,
`stop_when: 'nodes.read.output.kind == "done" && nodes.confirm.status == "succeeded"'`; nodes:

- `read` (`run-agent`, `change-coordinator`, prompt `Read only: …` with
  `.compozy/bin/devkit-kit compozy-driver train-view --lang {{ .inputs.lang }}`; the five-field
  `output_schema`, `kind` in `step`, `github`, `owner`, `blocked`, `done`).
- `confirm` (`gate`: `compozy-driver train-confirm … --view {{ toJson .nodes.read.output | shellQuote }}`,
  `on_result.fail: next_generation`).
- `by_kind` (`route`): `step` → `run_step`, `github` → `wait_github`, `owner` → `ask_owner`,
  `blocked` → `ask_blocked`, default → `turn_end`.
- `run_step` (`gate`: `compozy-driver train-step`, `timeout: 6h`, the departure runs the whole
  suite; `on_result.fail: next_generation`).
- `wait_github` (`wait`, `for: 5m`); `ask_owner` (expect `{ note }`); `ask_blocked` with
  `blocked_route`, `stop_blocked` (`exit 1`, `halt`) and `retry_blocked` (`compozy-driver
  train-retry`); `turn_end` (`transform`).

No node is a timer or a cron, no command holds `--force`, and no command but `train-step` runs a
step. The kit installer's `LOOPS` (`install-kit.mjs:32`) gains `devkit-train`.

### D-11 This repository's kit

`.compozy/` is installed again with
`node plugins/compozy/kit/scripts/install-kit.mjs "$(git rev-parse --show-toplevel)"`:
`loops/devkit-train/loop.yaml` is created, `loops/devkit-change/loop.yaml`, `bin/devkit-kit` and the
twenty-one agents are updated, and `kit-manifest.json` records their digests. A file the installer
reports as edited is not accepted blindly: its difference is read first (task 3.6).

### D-12 Docs, descriptions and records

- `plugins/openspec/skills/devkit/SKILL.md`: "On the CompozyOS driver" gains the bullet `train`
  (run `node <skill-dir>/../../hooks/compozy-driver.mjs train-start --lang ${user_config.language}`,
  say `reply`, end the turn); Setup item 8 says four loops.
- `docs/compozy-kit.md`: the "three loops" sentences (`:4`, `:16`, `:87`, `:108`), the loops table
  (a `devkit-train` row), the seat section (the model line, the triage node), and the "Not carried
  yet" section loses its three bullets and its heading.
- Every other copy of the "three loops" claim: `README.md:15`, `plugins/compozy/README.md:4`,
  `plugins/compozy/.claude-plugin/plugin.json` (`description`), `.claude-plugin/marketplace.json:57`,
  `docs/catalog.md:122` (generated, `python3 scripts/gen-catalog.py`),
  `docs/coordination-design.md:22`, the comment of `install-kit.mjs:8`. `CHANGELOG.md:400` is history
  and stays. `CLAUDE.md:62-63` also says "the three loops"; the owner's own word is needed to edit
  `CLAUDE.md` (the retro of `review-owner-rounds`), so task 4.2 asks it at the plan approval.
- `openspec/config.yaml` `ADRs:` gains, after the `ADR 0036 …` entry,
  `; ADR 0043 the CompozyOS driver carries the delivery train, the stage model with its one retry up, and the grill's triage, amends 0023 and 0024`.
  The headers of `docs/adr/0023-the-model-is-chosen-by-stage.md` and
  `docs/adr/0024-compozy-runs-the-short-loop.md` gain
  `- Amended by ADR 0043 (0043-compozy-driver-gaps.md)`. The record was numbered by hand before
  the train, because `devkit-reviews` refuses the join's renumbering of an unnumbered record (the
  open follow-up `train-ci-citation-allowlist` in `openspec/roadmaps/train.md`), so the delivery
  numbers nothing for it; no task numbers it.

### D-13 The real run on CompozyOS (AC-2 to AC-6, AC-8)

One conducting-session task on the owner's Mac (CompozyOS 0.6.2 at `/opt/homebrew/bin/compozy`),
with the branch checked out there, `DEVKIT_HOOKS` pointing at its `plugins/openspec/hooks`, and the
branch's packs installed from a temporary local marketplace, as the run of `compozy-driver` did. A
scratch project with a GitHub remote, because the train opens and merges pull requests:
`devkit.driver: compozy`, `devkit.delivery.model: trunk-auto`, `devkit.delivery.train` set to the
project's test command, the kit installed from the branch, the folder added as a CompozyOS
workspace. Before creating the remote, `gh auth status` must show the `delete_repo` scope, so the
repository can be removed after the run. One change runs from its request to boarded, then one train
departs it. The cases, each with its own section in `proof/real-run.md` (commands, JSON outputs, the
CompozyOS run ids and node states, the run record before and after):

1. The grill (AC-6): the request is written so that one drafted question is settled by a file of the
   project (an ADR placed in the scratch project) and one is not; the proof shows the triage seat's
   output, no request for the first, one request for the second, and `requirements.md` holding the
   first under `### Answered by triage` with its source.
2. The model (AC-4): the view of one Opus stage and one Sonnet stage (the JSON of `read`), and the
   model the Claude stage agent ran on, from its subagent transcript (`message.model`).
3. The forced failure (AC-5): a prerequisite outside the change's scope is broken before an agent
   stage that writes files, on its table model Sonnet: the `implementation` stage (`tdd-implementer`,
   `change-loop.mjs:85`). What breaks: the scratch project's `openspec/config.yaml` gets a second
   top-level `context:` key, so `openspec validate <id> --type change --strict` fails to parse it,
   while the devkit hooks, which read only its `schema:` line and `devkit:` block (`guard.mjs:199`,
   `:426`), still drive the run. Arm it only when the phase's gate line in the scratch change's
   `tasks.md` names `openspec validate`, and only on a view of `kind agent`, `stage implementation`,
   `model sonnet` (never on a `command` view). Save a copy of the file outside the repository first.
   The seat cannot repair this inside its task: the file is not the change's, and the implementer's
   rules forbid work and edits outside the change's scope and fixing the plan
   (`plugins/core/agents/tdd-implementer.md` lines 46, 107, 120), so it ends `Outcome: failure`, as
   it did twice in round 1 (`proof/real-run.md`, "Case 3"). No hook enforces
   that (`openspec/config.yaml` classifies as `planning`, `guard.mjs:639`), so the proof also shows
   `git diff -- openspec/config.yaml` after each seat holding only the planted key. The proof shows
   the seat's `failure`, the record's `handOffs` (`failed: true`), the next view on `opus` with the
   same progress key, the second `failure`, the blocked view with the `role-failed` reply; then the
   saved copy is put back (the break must be undone before anything else runs on the project) and
   the owner's retry goes on, its stage ending `done`.

   **Why not file permissions.** The first plan made the stage's folder unwritable (`chmod a-w`). The
   Mac run showed twice that a seat running as the same user, with `Bash`, undoes any user-level
   block: it read the error and ran `chmod u+w`; with the immutable flag `chflags uchg` added, it ran
   `chflags nouchg` and then `chmod u+w` (`proof/real-run.md`, "Second round";
   `proof/real-run2/forcefail.log`, `forcefail-uchg.log`, `seat-circumvention-add-sub.txt`,
   `seat-circumvention-add-div.txt`). Without root there is no permission the seat cannot lift, so
   the failure is forced by a rule of the role instead of by the file system.
4. The boarding (AC-1, AC-3): the change's run ends at `end_boarded` with the `waiting-train` reply.
5. The train verb (AC-2): `/devkit train` typed in a Claude Code session of the scratch project before
   anything is boarded answers `train-nothing` and starts no run (the conducting session's part);
   after the boarding it answers `compozy-train-started`.
6. The train run (AC-3): the run of `devkit-train` departs the one boarded change, pushes, opens the
   train's pull request, enables auto-merge, waits on GitHub, closes the boarded pull request,
   cleans the train, and ends done; each step's node and command are recorded.

The scratch repository and the CompozyOS workspace are removed at the end, and the removal is
recorded. `evidence.md` rows for AC-2 to AC-6 cite only this file. Nothing here is replaced by a
unit test, and no case is marked passed from prose.

## Implementation plan

Dependency order: the record and the view (phase 1), the train commands (phase 2), the kit loops and
seats that call both (phase 3), the docs and records (phase 4), the real run (phase 5).

**Per surface.** devkit-openspec: `change-loop.mjs` (CompozyOS sections, message table, the
`record-outcome` entry of the command line and `RECORD_STEPS`), `compozy-driver.mjs`, the `devkit`
skill. devkit-compozy: the two loop templates, `bin/devkit-kit`, `gen-agents.mjs`, the generated
agents, `install-kit.mjs`, the README, the description. Repository: `.compozy/`, docs, ADR headers,
config. No frontend, no worker.

**File structure.**

- Create: `plugins/compozy/kit/templates/loops/devkit-train/loop.yaml`,
  `.compozy/loops/devkit-train/loop.yaml` (by the installer),
  `openspec/changes/compozy-driver-gaps/proof/real-run.md` (task 5.1).
- Modify: `plugins/openspec/hooks/change-loop.mjs`, `plugins/openspec/hooks/compozy-driver.mjs`,
  `plugins/openspec/hooks/change-loop-compozy.test.mjs`, `plugins/openspec/hooks/compozy-driver.test.mjs`,
  `plugins/openspec/hooks/change-loop.test.mjs` (only if a message test needs a new expectation),
  `plugins/openspec/skills/devkit/SKILL.md`, `plugins/compozy/kit/templates/loops/devkit-change/loop.yaml`,
  `plugins/compozy/kit/templates/bin/devkit-kit`, `plugins/compozy/kit/scripts/gen-agents.mjs`,
  `plugins/compozy/kit/templates/agents/*/AGENT.md` (generated), `plugins/compozy/kit/scripts/install-kit.mjs`,
  `plugins/compozy/kit/scripts/{loop-templates,gen-agents,install-kit,adoption,devkit-kit}.test.mjs`,
  `.compozy/` (installer), `docs/compozy-kit.md`, `README.md`, `plugins/compozy/README.md`,
  `plugins/compozy/kit/templates/README.md` (and `.compozy/README.md` by the installer),
  `plugins/compozy/.claude-plugin/plugin.json` (description only), `.claude-plugin/marketplace.json`
  (description only), `docs/catalog.md` (generated), `docs/coordination-design.md`,
  `docs/adr/0023-the-model-is-chosen-by-stage.md`, `docs/adr/0024-compozy-runs-the-short-loop.md`,
  `openspec/config.yaml`; `CLAUDE.md` only with the owner's word.
- Delete: none.
- `scripts/test-map.json`: gains entries for `.compozy/loops/devkit-change/loop.yaml`,
  `.compozy/loops/devkit-train/loop.yaml` (a new mapped file) and `plugins/compozy/README.md`, each
  mapped to the tests that cover it (`adoption.test.mjs`, `install-kit.test.mjs`,
  `loop-templates.test.mjs`; the README to `install-kit.test.mjs`), in the same commit as the files
  (`CLAUDE.md`, working rules). The new tests go into existing files, which their sources already
  map to.

**The tests that pin what changes** (grepped by field and key names, as `CLAUDE.md` and
`openspec/config.yaml` "Existing tests" ask):

| Test (file: name) | Pins | Change |
|---|---|---|
| `change-loop-compozy.test.mjs`: "compozy view: every field is present, in the order of the design, for every kind of action" (`:1550`, its `VIEW_FIELDS` at `:1544`) | the twelve fields, every field but `version` a string | the constant gains `model`, `helpers`; the type loop allows the array |
| same file: "next --view compozy prints the view alone …" (`:1801`) and "confirm: the view of the checker confirms … a differing field exits 1" (`:1856`, loops over `VIEW_FIELDS`) | the field list | follows the constant; the differing-field loop gives `helpers` a differing array |
| same file: "every other wait for the owner is the owner kind …" (`:1744`) | its six `why` values | unchanged (it lists no `waiting-train`); the new AC-1 test sits beside it |
| same file: "confirm: the kinds it records and the kinds it clears the handed key for" (`:1894`) | `HANDED_KINDS`, `handed`'s shape | unchanged: `boarded` joins the cleared list in a new test, `handed` keeps its shape (D-7) |
| same file: "the grill hands the coordinator every answer the record holds" (`:1704`) and the `rec`/`emptyRec` helpers (`:1541-1542`) | the record's shape | `emptyRec` gains `stage: null, handOffs: []`; the test stays |
| same file: "usage: the usage line names every new subcommand" (`:2312`) and the refusal list (`:2305`) | the subcommand names | `record-outcome` joins the list |
| `change-loop.test.mjs`: the message-table tests (`:96`, `:121` same keys in both languages, `:150` every key translated) | every key | the three new keys in both languages, translated |
| `loop-templates.test.mjs`: "read … returns the twelve fields" (`:248`, `required` at `:259`) | the schema's `required` | fourteen fields; the title says fourteen |
| same file: "by_kind routes each of the fourteen kinds" (`:268`) | the route table | gains `boarded: 'end_boarded'`; fifteen kinds |
| same file: "every criterion is a command that calls the kit, but the two that end a run" (`:179`) | the stop gates | `end_boarded` joins the exceptions |
| same file: "the kit ships exactly the three loops" (`:143`), the header comment (`:3`) | the loop list | four loops |
| same file: "every ask node … has exactly one predecessor" (`:410`) | P-10 | unchanged; it now reads the new asks and `devkit-train` |
| `install-kit.test.mjs`: `LOOPS` (`:27`) and "… the three loops and the README match D-10" (`:324`) | the loop list | four loops |
| `adoption.test.mjs`: "the kit holds the three loops and twenty-one agents …" (`:74`) | the installed loops | four loops (it reads the templates' list) |
| `devkit-kit.test.mjs`: "the unknown-subcommand message lists all six" (`:311`, `SIX`) | the subcommands | seven, `compozy-driver` included |
| `gen-agents.test.mjs`: the seat tests (the outcome mapping, `:101` Agent tool) | `SEAT` | the two new bullets asserted; the mapping unchanged |
| `compozy-driver.test.mjs`: the `readiness` rows (`:19-61`) | the change loop's `kit-missing` | unchanged; a new row for `loop: 'devkit-train'` |

**Estimate:** optimistic 26 h, likely 36 h, pessimistic 52 h (the pessimistic case is a CompozyOS
rule the real run finds, as P-10 was found, and a second real run).

| Deliverable | Hours | Type | Risk |
|---|---|---|---|
| D-1, D-2, D-3, D-5 the view (`boarded`, `model`, `helpers`, grill brief) and its tests | 5 | Core | MEDIUM |
| D-7, D-8 the record fields, `record-outcome`, the retry through `handOffs`, `compozy-retry`, `--source`, tests | 6 | Core | MEDIUM |
| D-9 the train commands, the train record, `train-start`, three messages, tests | 7 | Core | MEDIUM |
| D-4, D-6 the `devkit-change` template (model line, `record_outcome`, triage path, `end_boarded`), `SEAT`, generated agents, tests | 5 | Integration | MEDIUM |
| D-10 the `devkit-train` template, `devkit-kit`, `LOOPS`, tests | 4 | Integration | MEDIUM |
| D-11 `.compozy/` installed again | 1 | Migration | LOW |
| D-12 docs, descriptions, catalog, config line, ADR headers | 3 | Documentation | LOW |
| D-13 the real run on CompozyOS and its proof | 7 | Testing | HIGH |
| Evidence, the selective gate row, validation | 2 | Testing | LOW |

## Risks / Trade-offs

| Risk | P | I | Mitigation |
|---|---|---|---|
| `helper-conductor` (in progress, `/home/kaue/repos/devkit/.claude/worktrees/helper-conductor`) edits `change-loop.mjs` (its message table, `sessionMode`/`started`, the roadmap session keys) and `change-loop-compozy.test.mjs`, and `scripts/test-map.json`; whichever lands second merges conflicts in the message table and the test file | HIGH | MEDIUM | This change keeps to the CompozyOS sections and appends its three keys at the end of the compozy block of each language; whichever lands second merges the other, re-runs `change-loop-compozy.test.mjs`, `change-loop.test.mjs` and `compozy-driver.test.mjs`, and, where a guard of one side joins a rule of the other, lands a test for each side before the next review round (`CLAUDE.md` merge rules); the coordinator is asked to hold `main` before the last push |
| CompozyOS evaluates `"requirements-triage" in nodes.read.output.helpers` differently from the route expressions the kit already uses (only `in [...]` literals are proven) | MEDIUM | MEDIUM | the real run's grill case runs it; if it fails, the view carries the boolean as the route's input in a revision that goes back to the planner and the readiness review (a spec-level change) |
| CompozyOS shows no `Model:` effect, or the seat keeps the line in the brief | MEDIUM | LOW | the real run reads the Claude subagent transcript's `message.model`, not the seat's words; the seat paragraph test pins the words |
| A halted `end_boarded` reads as a failed run in the CompozyOS UI | MEDIUM | LOW | the criterion prints the `waiting-train` reply, and the proof records how CompozyOS shows the node; the stop gates already end runs this way |
| The forced failure does not make the agent end with `Outcome: failure`: it repairs the broken prerequisite (as it lifted `chmod a-w` and `chflags uchg` in the Mac run) or reports another outcome | MEDIUM | MEDIUM | break a prerequisite outside the change's scope that the role forbids it to edit (the duplicate `context:` key, D-13 case 3), never a file permission; the proof records the seat's output and `git diff -- openspec/config.yaml` either way; a case where the seat edited the file or did not fail is reported not proven and run again, never marked passed |
| A long departure exceeds `run_step`'s timeout | LOW | MEDIUM | `timeout: 6h`, the train lock's own stale age; the proof records the departure's time |
| `train-step` treats a non-zero exit with no JSON as done, so a broken command loops once more | LOW | LOW | the next read's `--after` gives the checker's "changed nothing" end, which asks the owner (a test pins it) |
| An old run record (no `stage`, no `handOffs`) of a change in flight | LOW | LOW | `readRunRecord` reads both as empty; the first retry after the upgrade is lost at worst (the record's Consequences) |

## Assumptions

- The CompozyOS route language accepts `"x" in list` on a node output (the kit uses `in [...]` on a
  string, `loop.yaml:102`); proven only by the real run (Risks).
- The seat's Agent tool honours a `model` argument on the Mac's Claude Code, as the Claude driver's
  skill relies on (`SKILL.md`, Loop `agent`; ADR 0023 decision 3).
- The change `helper-conductor` does not move the CompozyOS sections of `change-loop.mjs` (its
  AC-13 `compozy-untouched`, `requirements.md` of that change).
- The owner's Mac still has CompozyOS 0.6.2 and `gh` with a token that can create and delete a
  repository (`requirements.md`; checked at the start of task 5.1).

## Dependencies

- ADR 0043 (`decisions.md`), accepted by the loop's `accept-decisions` after the
  owner's approval.
- `train-loop.mjs` as it is at the base (the delivery train, ADR 0022; the change
  `train-empty-failure-text` gave the departure's JSON `reply` for an empty train).
- The stage-model table and the retry of `decide` (ADR 0023; the change `stage-models`).
- The triage helper on flow 2 (ADR 0021 decision 3; `change-coordination` spec, "The triage ships as
  flow version 2").

## Migration Plan

A project on the CompozyOS driver runs `/devkit setup` again after the release: the installer adds
`devkit-train` and updates the loops and agents it did not edit; an edited `devkit-change` loop is
shown and kept until the owner accepts it, and keeps the twelve-field schema until then (its `read`
then refuses the view's extra fields, and the run asks the owner). Rollback: revert the merge; a run
record with the new fields is read by the old `readRunRecord`, which drops them.
