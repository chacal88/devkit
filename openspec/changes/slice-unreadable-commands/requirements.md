<!-- devkit-stage requirements result=passed attempt=1 commit=483dca1785be90986bc303c01b05f52630d46f12 -->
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
- Classification: domain=process type=bug flags=[] (confirmed by the coordinator session of this round).
- An unreadable slice is one whose stage check in `plugins/openspec/hooks/flow-check.mjs#computeFlow` ends `marker-missing` or reads the previous script. A slice never began under a previous script, so both are treated as a lost marker.
- The code change is in `plugins/openspec/hooks/project-loop.mjs`. Slice texts may add message keys, en and pt-BR, in `plugins/openspec/hooks/change-loop.mjs`; the existing `blocked-why.previous-script` and `blocked-why.marker-missing` keep their text for a change.
- `status` of an unreadable slice prints the slice title, the machine line when the slice names a machine, and one line with the reason; it prints no stage line.

## Acceptance criteria

<!-- Stable ids, observable and testable. -->
- AC-1 `status-gives-reason`: `project-loop.mjs status <slice>` on a slice whose check ends `marker-missing` or reads the previous script exits 0 and prints the title, the machine line if any and one line with the reason, with no stage line.
- AC-2 `next-gives-reason`: `project-loop.mjs next --slice <slice>` on the same two slices exits 2 with a blocked end whose reply gives the reason; it neither fails nor answers `unknown-step`, and `wait --slice` follows it.
- AC-3 `slice-reply-own-text`: the reply of `next` and of `archive` on those slices, in en and pt-BR, names the file whose first line is missing, says to restore that line from the last commit that has it and then to type `/devkit project <slice>`, with no git recipe to adapt and no `/ship-change`.
- AC-4 `change-texts-unchanged`: no behaviour changes for a change: its readout, `next`, `open` and their replies stay as they are.
- AC-5 `readable-slice-unchanged`: on a readable slice `status`, `next` and `archive` behave as before.
- AC-6 `one-test-per-reason`: `marker-missing`, previous-script and the readable slice each have their own test, and each of `status`, `next` and `archive` on an unreadable slice has a real run recorded in the change's evidence.

### Answered by triage

1. [scope] Do the other surfaces that depend on `next` count, and do `rounds` and `record-review` stay out? → `wait --slice` is covered because it polls `nextSlice`; the unfinished-slice list handles both readings through `whereOf` and needs no change; `rounds` and `record-review` never call the stage check and stay out (source: `plugins/openspec/hooks/project-loop.mjs:394-397`)
2. [project rules] Do new message keys comply, and does an existing key fit a slice? → No rule forbids new keys and both languages must hold the same keys; the existing `blocked-why` keys say `/ship-change` and do not fit a slice (source: `plugins/openspec/hooks/change-loop-next.test.mjs:119`)

## Out of scope

- `rounds`, `record-review` and the unfinished-slice list of `/devkit project`.
- Any reply or readout of a change.
- The roadmap line `slice-archive-lost-marker`, already delivered by `panel-null-stages-sentence`.
