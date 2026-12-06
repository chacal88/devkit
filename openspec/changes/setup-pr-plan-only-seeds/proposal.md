<!-- devkit-stage proposal result=passed attempt=1 commit=a2b72891d56d2ab9972de6c526331d85e2e2f53d -->
# Proposal

Change: `setup-pr-plan-only-seeds` · Date: 2026-12-06 · Owner: Kaue (chacal88) · PRD / tech spec: n/a
(source: [requirements.md](requirements.md); the how is in [tasks.md](tasks.md), devkit-lite has no
design stage). Plan base: the branch at `a2b72891`, cut from `main` at `0c9f6b57` (train 64).
`origin/main` is at `a2dc26d0` (train 65, change `merge-setup-at-base`), which edits
`plugins/openspec/hooks/deliver-check.mjs` and `docs/openspec-flow.md` elsewhere: `runSeveral` and
`roadmapFacts` are unchanged there and the two doc lines move down by one (777 and 815). It
was merged into the branch before the readiness round (tasks.md, Workflow follow-up).

## Why

helper-conductor's real run (round 5, now
`openspec/changes/archive/2026-11-30-helper-conductor/proof/run-real-6/setup-pr-check-failure.txt`)
opened a setup pull request carrying only a run's seed changes, each an open line of a roadmap. It
failed `devkit-reviews` with `this PR delivers no change: seed-a, seed-b hold only a plan (no ticked
task in tasks.md)`, which is right by ADR 0012 decision 2 but says nothing about how seeds land; the
flow page even advises moving plan-only folders "to their own PR", which fails the same way.

## What Changes

- `runSeveral` of `plugins/openspec/hooks/deliver-check.mjs`: in the branch where a pull request
  touches plan-only devkit-script changes and delivers none, when every plan-only change is an open
  roadmap line (`roadmapFacts(root, id)` says listed and not ticked; the existing reader, no second
  parser), the failure message keeps today's text byte for byte and appends one sentence:
  `these plan-only changes are open lines of a roadmap (roadmap seeds); a pull request of seeds alone
  is refused: add them to the pull request of a change that delivers`. Same `fail:` line shape, exit
  1, the same text in `error` of `--json`. Any plan-only change that is not a seed (a mix included):
  today's text exactly. The message never advises pushing to the base branch. `deliver-check.mjs`
  imports nothing new.
- `plugins/openspec/hooks/deliver-check-cli.test.mjs`: `severalRepo` takes an optional set of base
  files (a roadmap), and eight new tests pin the sentence, its absence and the note (tasks.md H-2).
- `docs/openspec-flow.md`: rule 3 of "Which change is checked" and the `this PR delivers no change`
  row of the error table state the sentence and the way to land seeds (the pull request of a change
  that delivers, where the seeds are notes); the row loses its advice to move plan-only folders to
  their own pull request. Both say that a new project may push its setup commit to the base branch
  before it applies the ruleset that requires `devkit-reviews`, never past a ruleset that is on.
- The spec delta of `reviews-check` (below) and `release.md` (`devkit-openspec: patch`).

Non-goals: no pass for a pull request of seeds alone, no check of the pull request's diff paths, no
ADR and no amendment of ADR 0012 (its decision 2 stays true), no change to the single-change path or
to the `devkit` skill's setup step.

## Acceptance criteria

- AC-1: A pull request touching two or more plan-only devkit-script changes that are all open lines of a roadmap file (`openspec/roadmap.md` or a file under `openspec/roadmaps/`) still fails with exit 1, and its `fail:` line and the `error` of `--json` read today's text followed by the roadmap-seeds sentence.
- AC-2: Any other pull request that delivers no change fails with today's text, byte for byte: plan-only changes with no roadmap line, a plan-only change whose roadmap line is ticked, and a mix of seeds and changes that are not seeds; the existing test of today's text is unchanged.
- AC-3: `docs/openspec-flow.md` states the seeds sentence and the way to land seeds (the pull request of a change that delivers), and says that a new project may push its setup commit to the base branch before it applies the ruleset that requires `devkit-reviews`, never past a ruleset that is on.
- AC-4: No other behaviour changes: a seed beside a delivered change stays a note, one plan-only change is judged as before, and a pull request of changes on other schemas passes as before.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `reviews-check`: the requirement "A pull request that delivers no change still fails" also says
  that, when every touched plan-only change is an open roadmap line, the failure names them roadmap
  seeds and says to add them to the pull request of a change that delivers; one new scenario,
  "Several plan-only seeds" ([spec delta](specs/reviews-check/spec.md)).

## Impact

- Surface `devkit-openspec` (`plugins/openspec/hooks/deliver-check.mjs`, run as `deliver-check --ci`
  and `guard.mjs ci`): one longer failure message in one case; exit codes, the `--json` keys and every
  other output unchanged. Consumer CI gets it with the next pinned release.
- Repository docs: two passages of `docs/openspec-flow.md`.
- Tests pinned and unchanged (grep of every test file for `delivers no change`, `hold only a plan`,
  `holds only a plan`, `Tick a finished task` and `move the plan-only folders`): in
  `plugins/openspec/hooks/deliver-check-cli.test.mjs`, lines 1181-1194 (a plan beside a delivered
  change is a note), 1204-1210 (one plan-only change is judged as before) and 1212-1219 (today's text,
  with `$`, through both entries). No other test file asserts the message, and no test reads rule 3 or
  the error-table row of the flow page. The change-planner agent files mention `plan-only` in another
  sense and are not touched.
- `scripts/test-map.json`: not edited; `deliver-check-cli.test.mjs` is already in it and no file is
  added or moved.
- Decisions cited: ADR 0012 decision 2 (stays true), ADR 0039 (the named roadmaps the reader covers),
  ADR 0034 (the release note), ADR 0036 (the evidence gate). No open decision is inherited.
- Dependencies: none beyond the base; helper-conductor (archived) found the case.
