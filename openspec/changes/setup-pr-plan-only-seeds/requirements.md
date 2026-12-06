<!-- devkit-stage requirements result=passed attempt=1 commit=82ee1fb9c6a2170aae0078309c02e49f5b1227dc -->
# Requirements

## Request

> setup-pr-plan-only-seeds (after: helper-conductor) — found by helper-conductor's real run, round 5 (2026-11-30, `openspec/changes/helper-conductor/proof/run-real-6/setup-pr-check-failure.txt`): the setup pull request that adds a run's seed changes fails `devkit-reviews` (`this PR delivers no change: seed-a, seed-b hold only a plan`, the rule `deliver-check-cli.test.mjs` pins at line 1212), so with the ruleset on it cannot merge; the round switched the ruleset off for a minute and the recipe now pushes the setup before applying the ruleset. Decide whether a pull request whose only change folders are plan-only seeds of a roadmap passes `devkit-reviews` with a line that names them (as `train-pr-typed-and-roadmap-line` does for the owner's roadmap-line pull request) or stays refused with a reason that says how to land seeds, with a `deliver-check-cli.test.mjs` row and the sentence in `docs/openspec-flow.md`.

## Assumptions

- Confirmed by the coordinator under the owner's standing delegation, 2026-12-06: pass, with a line that names the seeds; the guard and the reader below; one test per guard.
- The rule lives in `runSeveral` of `plugins/openspec/hooks/deliver-check.mjs`, where `this PR delivers no change` is produced today. A touched change is a seed when its folder is plan-only and `roadmapFacts(root, id)` says it is listed and unticked (an open `- [ ] <id>` line of a file under `openspec/roadmaps/` or `openspec/roadmap.md`); no second parser of roadmap lines.
- The pass holds only when every path of the pull request's diff (merge base to head) is inside a seed's own change folder, under `openspec/roadmaps/`, or `openspec/roadmap.md`. Any other path keeps today's refusal text, naming every plan-only change.
- When all touched changes are plan-only and some are not seeds, the refusal names only the ones that are not seeds. With no seed it reads as today.
- The pass prints one `note:` line naming the seeds and exits 0; `--json` lists them in `notes` with `why: 'seed'`.
- A pull request that touches one plan-only seed is selected by the single-change path and is judged as before (`one plan-only change` scenario, unchanged).
- The sentence goes in `docs/openspec-flow.md` (the `devkit-reviews` rule 3 and the error-table row) and a scenario in `openspec/specs/reviews-check/spec.md` through a spec delta.

## Acceptance criteria

- AC-1: A pull request touching two or more plan-only changes that are all open lines of a roadmap file, and nothing else outside their folders and the roadmap files, exits 0 and prints a note naming them.
- AC-2: Plan-only changes with no open roadmap line still fail with `this PR delivers no change: <ids> hold only a plan (no ticked task in tasks.md)`; the existing test is unchanged.
- AC-3: A mix of seeds and plan-only changes with no roadmap line fails naming only the ones that are not seeds.
- AC-4: Seeds plus any other path in the diff (a file under `src/`, `docs/`, a script) fail with today's refusal naming every plan-only change.
- AC-5: A seed whose roadmap line is ticked is not a seed.
- AC-6: A seed beside a delivered change: the delivered change is judged and the seed stays a note, as before.
- AC-7: No other behaviour changes.

## Out of scope

- A pull request that touches one plan-only seed (single-change path).
- The recipe that pushes the setup before the ruleset: it keeps working, and is not edited here.
