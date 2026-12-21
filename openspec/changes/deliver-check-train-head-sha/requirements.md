<!-- devkit-stage requirements result=pending attempt=1 commit=none -->
# Requirements

## Request

> Two defects of the delivery checks, both on what the train and the delivery check accept.
>
> 1. Roadmap line `deliver-check-train-head-sha` of `openspec/roadmaps/coordinator.md`: `plugins/openspec/hooks/deliver-check.mjs` accepts a passing `train head` row of `evidence.md` without comparing the `head` its proof file names to the branch's product files, so a row that predates a product commit passes. Make the check read the proof's `head` and refuse a row whose head is older than the last commit that changed a product file.
>
> 2. Found 2026-12-21, no roadmap line: `boardedSet` in `plugins/openspec/hooks/train-loop.mjs` recognises an archive pull request only on a branch `chore/archive-<id>`, while `archiveHeads` and `isArchiveHead` in `plugins/openspec/hooks/deliver-check.mjs` also accept `archive-<id>`. An archive PR opened from `archive-<id>` passed the delivery check and was invisible to the train (PR 715 had to be reopened as PR 716). Make the two agree through one shared helper (search before writing a second copy) and keep whatever name the archive step itself creates working.
>
> Plan rules: one test per condition of every new guard, negatives included; before the plan goes for approval list the existing tests that pin the rules changed (search by field and key names and through the helpers that read them); a new or moved test file edits scripts/test-map.json in the same commit; state the gate's selection from scripts/test-map.json. In the archive commit tick the roadmap line and note defect 2 in the retro as delivered by this change.

## Assumptions

<!-- Each confirmed by the owner. Literal paths, fields, names. -->
- 

## Acceptance criteria

<!-- Stable ids, observable and testable. -->
- AC-1: 

## Out of scope

- 
