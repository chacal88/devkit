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

## 3. The allowed list of search S-1 (D-12, task 5.5)

On 2026-12-05, after phase 5 ran the searches, S-1 also hit four lines of
`docs/coordination-design.md` that D-12 itself dictates, while its list of allowed files omitted the
page, so the check of task 5.5 could not pass as written. The approver of the plan decided to correct
the plan rather than record a deviation only: `design.md` D-12 and `tasks.md` 5.5 now name the page,
seven files instead of six. No behaviour, test or page text changes. `proof/search.txt` is the run
made before the correction and shows the same four hits.

## 4. The exclusion list of the D-12 searches

On 2026-12-05 readiness attempt 8 failed: on the merged tree S-1 also hit the gate record of another
change still in flight (`openspec/changes/flow-readout-openspec-only/proof/own-files.txt`). The
approver of the plan chose to leave the whole `openspec/changes/` tree out of the searches of D-12,
since change folders are records of what a change did. `design.md` D-12 and `proposal.md` say so;
S-1 to S-3 were run again on the merged tree into `proof/search.txt`, with no unexpected hit. No
product or test changes.
