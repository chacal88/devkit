# Deviations from the approved plan (phase 5)

Recorded for `evidence.md`. `design.md` is not edited: an edit would stale the approval.

## 1. The first paragraph of the flow page's delivery row section

`design.md` D-12 dictates "... maps `deliver-check`'s next step to its actor, agent and final state and
applies the four overrides below ...". `docs/openspec-flow.md` reads "applies its overrides" instead:
the section below that paragraph describes two overrides, so "the four overrides below" would be
false there. Decided by the approver of the plan and handed to the implementer with the phase.

The rest of the paragraph is as D-12 dictates, with the rule of the fetch that
`change-loop-release-note.test.mjs` (`fresh-base-check 11`) pins unchanged.

## 2. A comment in `plugins/panel/hooks/project.ts`

D-11 removes the change folder readers from `project.ts` (phase 4) and gives no text for the module's
header comment, which still said the module covers "the change folders (design D5)". The header was
reworded to name what the module still holds: where the panel is on, which checker runs, and what the
project's configuration and the branch say. Comment lines only. Decided by the approver of the plan.
`project.ts` is already in the file list of `design.md`.
