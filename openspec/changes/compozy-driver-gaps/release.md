# Release note

packs:
- devkit-compozy: minor
- devkit-openspec: minor

## the CompozyOS driver departs the delivery train, runs each stage on its model with one retry up, and asks the triage first

- **devkit-openspec**: the CompozyOS view of `change-loop.mjs next --view compozy` carries two more
  fields, `model` (the stage's model, without `[1m]`, on a stage hand-off and on the grill) and
  `helpers` (the grill's helpers), and a new kind, `boarded`, which ends a boarded change's run with
  its `waiting-train` reply instead of asking the owner. A new record step, `record-outcome`, keeps
  each stage seat's outcome in the run record, so a stage whose seat failed on Haiku or Sonnet is
  handed once more a model up and a second failure, or one on Opus, ends the run blocked
  (`role-failed`); `compozy-retry` forgets them, and `record-answer` takes a triage answer's
  `--source`. `compozy-driver.mjs` gains the train commands (`train-start`, `train-view`,
  `train-confirm`, `train-step`, `train-retry`), which run each step of `train-loop.mjs` exactly as
  it built it; `/devkit train` on the CompozyOS driver starts one run of the train loop, or says
  nothing is boarded and starts nothing. The Claude driver's `next` and `train-loop.mjs` are
  unchanged.
- **devkit-compozy**: a fourth kit loop, `devkit-train`, departs the train from `/devkit train`
  with no agent, no timer and no cron. The `devkit-change` loop passes the stage's model to the
  seat, records each stage seat's outcome, runs the `requirements-triage` seat on each grill question
  of a flow-2 change before asking the owner, and ends at `end_boarded` for a boarded change. Every
  seat passes the prompt's model on its Agent call; `bin/devkit-kit` resolves `compozy-driver`. A
  project reinstalls the kit with `/devkit setup`; an edited `devkit-change` loop keeps its old
  schema until the owner accepts the new one.
- Repository: `.compozy/` installed again; `docs/compozy-kit.md` describes the four loops, the model
  and the triage seat, and its "Not carried yet" section is gone; ADR [compozy-driver-gaps] amends
  ADR 0023 and ADR 0024.
