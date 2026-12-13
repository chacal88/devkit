<!-- devkit-stage requirements result=pending attempt=1 commit=none -->
# Requirements

## Request

> Deliver the roadmap line slice-unreadable-commands (openspec/roadmaps/coordinator.md, Round 83 of the train 141 text), found by the review of panel-null-stages-sentence:
>
> "on a slice whose checker ends previous-script or marker-missing, `node plugins/openspec/hooks/project-loop.mjs status` fails with "Cannot read properties of null (reading 'id')" and `next` fails or replies 'unknown step', and the refusal `archive` now gives tells the person to finish the slice with `/ship-change`, which finishes a change and not a slice; make `status` and `next` give the checker's reason and give a refused slice reply text of its own, with a real run of each."
>
> Reproduced on 2026-12-13 on a scratch project, on main f87627a4: `status` fails in both cases ("reading 'id'"); `next` replies unknown-step for a lost marker and fails ("reading 'state'") for the previous script; `archive` refuses both but names /ship-change.
>
> The owner answers through the coordinator session of this round. Constraints: devkit-lite, no ADR, no screen; change only what this line needs; prefer an existing message key or text kept in project-loop.mjs over new keys in change-loop.mjs, which sibling sessions are editing.

## Assumptions

<!-- Each confirmed by the owner. Literal paths, fields, names. -->
- 

## Acceptance criteria

<!-- Stable ids, observable and testable. -->
- AC-1: 

## Out of scope

- 
