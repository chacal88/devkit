<!-- devkit-stage requirements result=passed attempt=2 commit=ef8515c56d5904ff571af8efa8e7c29f525618b5 -->
# Requirements

## Request

> setup-pr-plan-only-seeds (after: helper-conductor) — found by helper-conductor's real run, round 5 (2026-11-30, `openspec/changes/helper-conductor/proof/run-real-6/setup-pr-check-failure.txt`): the setup pull request that adds a run's seed changes fails `devkit-reviews` (`this PR delivers no change: seed-a, seed-b hold only a plan`, the rule `deliver-check-cli.test.mjs` pins at line 1212), so with the ruleset on it cannot merge; the round switched the ruleset off for a minute and the recipe now pushes the setup before applying the ruleset. Decide whether a pull request whose only change folders are plan-only seeds of a roadmap passes `devkit-reviews` with a line that names them (as `train-pr-typed-and-roadmap-line` does for the owner's roadmap-line pull request) or stays refused with a reason that says how to land seeds, with a `deliver-check-cli.test.mjs` row and the sentence in `docs/openspec-flow.md`.

## Assumptions

- Confirmed by the coordinator under the owner's standing delegation, 2026-12-06, replacing the first answer of the same day (pass with a note): a pull request of roadmap seeds alone stays refused, with a reason that says how to land seeds. There is no pass, no new ADR, no amendment of ADR 0012 and no check of the pull request's diff paths.
- ADR 0012 decision 2 stays true as written: a pull request that touches devkit-script changes and delivers none of them fails. Only the text of that failure grows.
- The rule lives in `runSeveral` of `plugins/openspec/hooks/deliver-check.mjs`, in the branch that produces `this PR delivers no change` today. A touched plan-only change is a roadmap seed when `roadmapFacts(root, id)`, the existing reader of `openspec/roadmap.md` and `openspec/roadmaps/*.md`, says it is listed and not ticked; no second parser of roadmap lines.
- When every plan-only change of that branch is a seed, the failure message keeps today's first sentence byte for byte and appends one sentence: `these plan-only changes are open lines of a roadmap (roadmap seeds); a pull request of seeds alone is refused: add them to the pull request of a change that delivers`. Same `fail:` line, exit 1, the same text in `error` of `--json`.
- When any plan-only change of that branch is not a seed (a mix included), the text is exactly today's.
- The checker's message advises only adding the seeds to the pull request of a change that delivers; it never advises pushing to the base branch.
- `docs/openspec-flow.md` (rule 3 of "Which change is checked" and the `this PR delivers no change` row of the error table) gets the sentence and the way to land seeds: in the pull request of a change that delivers, where the check judges that change and notes the seeds. It also says, as what a new project does while its ruleset is not applied yet, that the setup commit may be pushed to the base branch before the ruleset that requires `devkit-reviews` is applied; never as a way around a ruleset that is on.
- The behaviour is recorded in `openspec/specs/reviews-check/spec.md` through a spec delta: the requirement "A pull request that delivers no change still fails", modified whole, with one new scenario.
- A pull request that touches one plan-only seed is selected by the single-change path and judged as before (the `One plan-only change` scenario, unchanged).

## Acceptance criteria

- AC-1: A pull request touching two or more plan-only devkit-script changes that are all open lines of a roadmap file (`openspec/roadmap.md` or a file under `openspec/roadmaps/`) still fails with exit 1, and its `fail:` line and the `error` of `--json` read today's text followed by the roadmap-seeds sentence.
- AC-2: Any other pull request that delivers no change fails with today's text, byte for byte: plan-only changes with no roadmap line, a plan-only change whose roadmap line is ticked, and a mix of seeds and changes that are not seeds; the existing test of today's text is unchanged.
- AC-3: `docs/openspec-flow.md` states the seeds sentence and the way to land seeds (the pull request of a change that delivers), and says that a new project may push its setup commit to the base branch before it applies the ruleset that requires `devkit-reviews`, never past a ruleset that is on.
- AC-4: No other behaviour changes: a seed beside a delivered change stays a note, one plan-only change is judged as before, and a pull request of changes on other schemas passes as before.

## Out of scope

- Letting a pull request of seeds alone pass, with or without a note, and any check of the pull request's diff paths.
- A new ADR or an amendment of ADR 0012.
- A pull request that touches one plan-only seed (single-change path).
- The setup step of the `devkit` skill and the recipe that pushes the setup before the ruleset: they keep working and are not edited here.
