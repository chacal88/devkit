<!-- devkit-stage proposal result=passed attempt=1 commit=00482f8ce9c65560be890373f2dac9336e19d93d -->
# Proposal

Change: `compozy-driver-gaps` · Date: 2026-11-28 · Owner: Kaue (chacal88) · PRD / tech spec: n/a
(sources: `requirements.md`, `decisions.md`, the proposed record
[`docs/adr/compozy-driver-gaps.md`](../../../docs/adr/compozy-driver-gaps.md), `release.md`). Base:
`main` at `b8624bb9` (pull request #179); the branch was opened on it (`16c479d5`) and has merged
nothing since.

## Why

`compozy-driver` shipped the CompozyOS driver before three features of the Claude driver were
carried onto it, and `docs/compozy-kit.md` ("Not carried yet") lists them: a project on
`settings.driver: compozy` can board a change on its delivery train but never depart it, its stage
agents ignore the stage-to-model table and get no retry a model up, and every grill question
reaches the owner because no loop dispatches the `requirements-triage` seat. The roadmap line
`compozy-driver-gaps` asks for the three, each proven on a real run.

## What Changes

- The CompozyOS view of `change-loop.mjs next --view compozy` gains two fields, `model` and
  `helpers`, and a fifteenth kind, `boarded`: a boarded change ends its run saying it waits for the
  train, not as an owner question (`on-train` and `wait-train` stay the `github` kind). **BREAKING**
  for a project that edited its installed `devkit-change` loop: its `read` schema lacks the two
  fields until the kit is installed again (ADR [compozy-driver-gaps], Consequences).
- The run record (`<git common dir>/devkit-compozy/<id>.json`) records each stage seat's outcome; the
  view hands a stage whose seat failed on Haiku or Sonnet once more a model up, and ends the run
  blocked with `role-failed` after a second failure or a failure on Opus. A new record step,
  `change-loop record-outcome`, writes the outcome; `compozy-retry` also forgets the outcomes.
- The `devkit-change` loop passes the view's model to the seat, records each stage seat's outcome,
  and, on a flow whose grill lists the triage, runs the `requirements-triage` seat on each drafted
  question before the owner; a sourced triage answer is recorded and never reaches the owner.
- A new kit loop, `devkit-train`, departs the delivery train on CompozyOS by asking
  `train-loop.mjs next` each turn through new deterministic driver commands of
  `compozy-driver.mjs` (`train-view`, `train-confirm`, `train-step`, `train-retry`), which run each
  `session` step's command as `train-loop.mjs` built it. `/devkit train` on the CompozyOS driver
  starts one run of it (`compozy-driver.mjs train-start`), or says `train-nothing` and starts
  nothing.
- The seat paragraph of every generated kit agent says to pass the prompt's model on the Agent call
  and how a node with no `outcome` field (the triage's) is answered; `.compozy/bin/devkit-kit`
  resolves `compozy-driver`; the kit installer ships the fourth loop; this repository's `.compozy/`
  is installed again.
- Docs: the "On the CompozyOS driver" section of the `devkit` skill gains `train`, and
  `docs/compozy-kit.md` loses the three "Not carried yet" lines and describes the fourth loop, the
  model and the triage seat; every file that says "three loops" says four.
- Not changed: `plugins/openspec/hooks/train-loop.mjs`, `plugins/openspec/hooks/roadmap-loop.mjs`,
  the Claude driver's `next` output, the CompozyOS roadmap verbs.

## Acceptance criteria

- AC-1 `boarded-ends-run`: on a change whose delivery reaches `boarded`, `change-loop next --view compozy` returns a view whose kind ends the run with the `waiting-train` reply, not an owner question; `on-train` and `wait-train` still give the `github` kind. Proven by a test of `change-loop-compozy.test.mjs`.
- AC-2 `train-verb-compozy`: on a project with `settings.driver: compozy`, `/devkit train` (the `train` mode of `start`) starts a CompozyOS run of the `devkit-train` loop and says so; with nothing boarded it says `train-nothing` and starts nothing. Proven by a test, and by the real run on CompozyOS.
- AC-3 `train-loop-template`: the kit ships `devkit-train`, installed by the kit installer and listed in `.compozy/kit-manifest.json`; it runs `train-loop.mjs next` through `.compozy/bin/devkit-kit`, carries each `session` step by its command, never adds a flag to a command and never forces a push, and has no timer or cron node. Proven by `loop-templates.test.mjs` and by the real run on CompozyOS departing one train with one boarded change.
- AC-4 `view-model`: every `agent` view and grill view carries `model`, equal to the model the Claude driver's action carries for the same stage with `[1m]` dropped; the `read` node's schema and the `run_role` prompt carry it; the generated seats say to pass it on the Agent call; `node plugins/compozy/kit/scripts/gen-agents.mjs --check` exits 0. Proven by tests, and by the real run on CompozyOS showing a stage agent started on the view's model.
- AC-5 `retry-model-up`: after a seat's `failure` on a Sonnet stage, the next view of the same progress key carries `opus`; a second failure, or a failure on Opus, ends the run blocked with `role-failed`. Proven by tests, and by the real run on CompozyOS of a forced failure.
- AC-6 `triage-dispatch`: the grill view carries `helpers` naming `requirements-triage`; the `devkit-change` loop runs that seat before `ask_grill`, and a question the triage answers from the files never reaches `ask_grill`. Proven by tests, and by the real run on CompozyOS of a grill where at least one question is answered by the triage and one goes to the owner.
- AC-7 `scope-held`: the diff edits no line of `plugins/openspec/hooks/roadmap-loop.mjs` or `plugins/openspec/hooks/train-loop.mjs`, and the Claude driver's `next` output (without `--view compozy`) is unchanged for every existing test. Proven by `git diff --stat` and the existing tests passing.
- AC-8 `real-run-named`: `tasks.md` holds one task named "real run on CompozyOS" covering AC-2 to AC-6, to run on a machine with CompozyOS installed; `evidence.md` rows for those cases come only from that run.

## Non-goals

- `roadmap-loop.mjs` and the CompozyOS roadmap verbs; the Claude driver's session-per-change roadmap
  (replaced by `helper-conductor`).
- `train-loop.mjs` and the Claude driver's own Train, model and grill paths.
- A model key given to CompozyOS itself; installing CompozyOS on this machine.
- The token budget, the Jira entry, the `state` view and the declared steps on CompozyOS (the other
  limits of ADR 0024 and ADR 0032 stay limits).
- The `compozy-driver-dogfood` live checks of the archived change.

## Capabilities

### New Capabilities

- `compozy-train`: how the delivery train departs on the CompozyOS driver: `/devkit train` starts
  one run of the train loop, and each turn runs the step `train-loop.mjs` names, with no agent.

### Modified Capabilities

- `compozy-driver`: a boarded change ends its run; the view carries the stage's model and the seat
  passes it; a failed stage seat gets one retry a model up; the grill asks the triage seat first;
  the owner's retry forgets the recorded outcomes.
- `compozy-kit-setup`: the first install also writes `loops/devkit-train/loop.yaml`.

## Impact

- `plugins/openspec` (devkit-openspec): the CompozyOS sections and the message table of
  `hooks/change-loop.mjs`; `hooks/compozy-driver.mjs` (train commands, a CLI entry); the
  `devkit` skill; tests in `change-loop-compozy.test.mjs`, `compozy-driver.test.mjs`,
  `change-loop.test.mjs`.
- `plugins/compozy` (devkit-compozy): `kit/templates/loops/devkit-change/loop.yaml`, the new
  `kit/templates/loops/devkit-train/loop.yaml`, `kit/templates/bin/devkit-kit`,
  `kit/scripts/gen-agents.mjs` and the twenty-one generated agents, `kit/scripts/install-kit.mjs`,
  the README and the pack description; tests of `kit/scripts/`.
- Repository: `.compozy/` installed again; `docs/compozy-kit.md`, `README.md`,
  `docs/coordination-design.md`, `.claude-plugin/marketplace.json`, `docs/catalog.md`, the ADR
  list of `openspec/config.yaml`, the headers of ADR 0023 and ADR 0024; `CLAUDE.md` only with the
  owner's word (design D-12).
- Dependencies: CompozyOS 0.6.2 on the owner's Mac for the real run; the change `helper-conductor`
  (in progress) edits the same `change-loop.mjs` and `change-loop-compozy.test.mjs` (design, Risks).

## Exit criteria

- `node scripts/test-suite.mjs --own-files --direct` and `python3 scripts/check.py` pass at each phase gate except the last; the evidence gate names `node scripts/test-suite.mjs --own-files`.
- `node plugins/compozy/kit/scripts/gen-agents.mjs --check`, `python3 scripts/gen-catalog.py --check`
  and `claude plugin validate .` pass.
- `openspec validate compozy-driver-gaps --type change --strict` passes.
- The "real run on CompozyOS" task's proof is committed under `proof/` and every AC-2 to AC-6 row of
  `evidence.md` cites it.

## Decisions cited

- ADR [compozy-driver-gaps] (`docs/adr/compozy-driver-gaps.md`, proposed, listed in `decisions.md`).
- ADR 0022 decision 4 (a train departs on request, one at a time, no timer, no cron); ADR 0023
  decisions 1, 3 and 5; ADR 0024 decisions 1 to 6 and its three CompozyOS rules; ADR 0021 decision 3
  and ADR 0010 (the triage); ADR 0017 (one place derives a change's state); ADR 0034 (the release
  note, the unnumbered record); ADR 0036 (the selective gate).

## Open decisions inherited

None: the repository keeps no open-decisions log, and the record's two choices left to the plan (the
driver command's name and the loop's nodes, decision 3; the record's field shape, decision 5) are
made in `design.md` (D-4, D-8).
