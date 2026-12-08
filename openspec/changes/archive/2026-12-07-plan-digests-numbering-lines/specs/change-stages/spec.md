<!-- devkit-stage specs result=passed attempt=1 commit=0eb731a045cb2d5474654a6f54ec655c5f813fd5 -->
# Spec Delta

## MODIFIED Requirements

### Requirement: The numbering of a change's own records is no plan edit
The plan digest and the readiness hash the owner's approval records SHALL be read with the numbers of the change's own records (each unnumbered path its `decisions.md` lists that the tree holds under one number only) masked back to their slugs, and a plan file or `readiness.md` that differs from its text at the commit the approval or the readiness was recorded at only by that numbering, line by line, as that commit's text. With none numbered, both SHALL be read from the bytes as before.

#### Scenario: A plan the delivery numbered
- **WHEN** a task is ticked, `approval.md` records the plan digest and the readiness hash, and the train's join or `assign-release` renames `docs/adr/feat.md` to `docs/adr/0027-feat.md` and rewrites `ADR [feat]` to `ADR 0027` in the change's `proposal.md`, `design.md` and `readiness.md`
- **THEN** the plan readiness and the approval stay passed, and the owner is not asked again

#### Scenario: A plan that already quoted the number
- **WHEN** a committed `approval.md` records the plan digest and the readiness hash, `design.md` and `readiness.md` cite `ADR [feat]` and also quote `ADR 0027`, and `assign-release` or the train's join numbers the record `0027` and rewrites only `ADR [feat]` and its file links on those lines
- **THEN** the approval stays passed for the full script and for the short script, the plan reads as not revised since the approval, and the owner is not asked again

#### Scenario: A failed readiness and the numbering
- **WHEN** a task is ticked, the plan readiness records `result=failed`, and the only commit since its file's last commit is the numbering of a plan that already quoted the number
- **THEN** no plan revision counts against that failure, and the planner is handed the fix again

#### Scenario: A plan edited in the same commit
- **WHEN** the same commit also changes a sentence of `design.md` that is not a citation
- **THEN** the plan readiness is reported stale, as for any plan edit

#### Scenario: A quoted number with another change on the line
- **WHEN** the commit that numbers the record also changes a line of a plan file that already quoted the number in any way other than the rewrite of that line's citations, adds or removes a line, or changes a `- ADR:` line
- **THEN** the approval asks the owner again, the plan reads as revised, and a failed readiness counts that commit as a plan revision

#### Scenario: An approval recorded again after the numbering
- **WHEN** the owner records the approval again after the numbering (for a release note changed after it), and that `approval.md` is first left uncommitted and then committed
- **THEN** it records the plan digest and the readiness hash of the files as they are, and the approval stays passed in both states

#### Scenario: An approval recorded before the numbering
- **WHEN** the change's record is not numbered yet
- **THEN** the plan digest and the readiness hash equal those of the files' bytes, so an approval recorded before this rule stays current
