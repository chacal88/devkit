<!-- devkit-stage requirements result=passed attempt=1 commit=none -->
# Requirements

## Request

> Roadmap line boarded-change-own-pr-path of openspec/roadmaps/train.md: in a train project a boarded change reads boarded in nextStep of deliver-check before any assign-release row, so a change that must reach main before the next train has no path of its own; give it a declared path or say in the readout that it waits for the owner's train.

## Assumptions

Classification: domain=process type=feature flags=[] (confirmed by the coordinator on the owner's delegation, 2026-12-07)

- No declared path: ADR 0022 (decisions 1 to 3 and 5) makes every reviewed change leave on a train, and the `delivery-train` spec keeps it, so a path of its own would amend that ADR; the change gives the readout only.
- The three texts that say a boarded change waits today are reworded to name who departs the train: the change's `boarded` reason (`plugins/openspec/hooks/deliver-check.mjs`, the `if (train) return step('boarded', ...)` row), the archive's `boarded` reason (the `the archive PR ... leaves with the next train` row) and the readout line `boarded: waiting for the next train`. Each says the change waits for the owner's train, which the owner departs with `/devkit train` or, in a conducted run, the conductor's tick departs.
- `change-loop.mjs` `waiting-train` already names `/devkit train`; it gets the conducted-run half so the three texts agree.
- The step stays `boarded`, with the same `detail`; no row, key or routing changes.

## Acceptance criteria

- AC-1 `reason-names-departure` - In a train project a change whose contract is met reads `boarded` with a reason that says it waits for the owner's train and names `/devkit train` and the conductor's tick; an archive pull request ready to board reads the same.
- AC-2 `readout-names-departure` - The one-line readout of a `boarded` step says the change waits for the owner's train and how it departs.
- AC-3 `no-routing-change` - Every step before and after `boarded` is unchanged: the existing tests of `delivery-train-next.test.mjs` and `delivery-train-boarding.test.mjs` stay green.
- AC-4 `spec-states-it` - The `delivery-train` spec's scenario `Boarded with pending checks` says the run ends naming who departs the train (a MODIFIED requirement), and `docs/openspec-flow.md` and the ship-change `boarded` row say the same.

## Out of scope

- A declared path to `main` outside a train (a new ADR); changing when a train departs; any other step's wording.

## Answered by triage

1. [project rules] Does a rule ask for an own path? -> No: ADR 0022 decisions 1-3 and 5 send every reviewed change through a train. (source: `docs/adr/0022-reviewed-changes-leave-on-a-delivery-train.md`)

## Questions asked

Answered by the coordinator's session on the owner's delegation, 2026-12-07.

1. [scope] A declared path for a change that must reach `main` before the next train, or only the readout sentence? -> Readout only; ADR 0022 stands.
