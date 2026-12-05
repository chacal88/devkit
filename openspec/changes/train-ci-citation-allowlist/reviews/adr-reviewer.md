Verdict: approved
Commit: a395875b11bdb865c43b6e80555a447167a3f274

## ADR review — train-ci-citation-allowlist

### Findings
- [nit] plugins/openspec/hooks/deliver-check.mjs:2504 (joinCitationEdit, with citationLinesNumbered at :2479) — The new item applies the records a commit numbered to every boarded change's folder, so a join of one change that rewrote its citation in another boarded change's folder (even one already quoting the number) passes, while ADR 0040 decision 1 (`docs/adr/0040-round-29-link-and-criteria-fixes.md`) has the join write only the numbered change's own folder; the spec delta allows it and the whole-file mask already takes the unquoted case, so either narrow the folder to the change whose decisions.md lists the record or say in design D-2 that the check is deliberately wider than the join.
- [nit] openspec/changes/train-ci-citation-allowlist/tasks.md, Workflow follow-up (design.md Non-Goals, line 74) — The line rule reaches only the train check, so by reading the unchanged releaseOnlyEdit and masks (not run) an assign-release numbering of a file that already quoted its number would still read as an edit, against the intent of ADR 0040 decision 2 and its review trigger (`docs/adr/0040-round-29-link-and-criteria-fixes.md`); the non-goal is declared, but no follow-up records the remaining gap, so add one line for it.

ADRs reviewed: ADR 0012 (`docs/adr/0012-the-reviews-check-follows-the-change-script.md`), ADR 0022 (`docs/adr/0022-reviewed-changes-leave-on-a-delivery-train.md`), ADR 0025 (`docs/adr/0025-a-base-merge-stales-only-on-the-changes-own-files.md`), ADR 0034 (`docs/adr/0034-release-at-merge.md`), ADR 0035 (`docs/adr/0035-release-at-merge-step-record.md`), ADR 0040 (`docs/adr/0040-round-29-link-and-criteria-fixes.md`), ADR 0041 (`docs/adr/0041-git-seam-tests.md`); the Number lines of ADR 0042 (`docs/adr/0042-coordination-panels.md`) and ADR 0044 (`docs/adr/0044-helper-conductor.md`). No open-decisions log was found.

### Conformance

- ADR 0034 decision 5 and ADR 0040 decision 2: the train check allowing the join's citation rewrites is carried out, not changed. The new item accepts only lines equal to the join's own rewrite, for a record the commit numbered; test files, fixtures, a boarded change's release.md, other change folders, the archive and the `- ADR:` lines of a boarded folder stay refused.
- ADR 0022 decision 6 and ADR 0012: the judgement of boarded changes, containment and the train record is untouched; the first five items of the new list keep the former acceptance in the same order.
- ADR 0025 and ADR 0035: the staleness rules, the masks and the step record are not edited. `rewriteCitations` moves unchanged into `deliver-check.mjs` and is re-exported by `release-merge.mjs`, so the join writes what it wrote before.
- ADR 0034 decisions 1 and 2: the change carries a release note and no hand-written version, changelog line, pin or ADR number.
- No accepted ADR is edited and no new record is needed: the change adds no technology or boundary and stays within what ADR 0034 and ADR 0040 already decide. The exception named in the Number lines of ADR 0042 and ADR 0044 ends by the roadmap line, as the proposal records.
- ADR 0041: the new tests that run git over a repository call `realGit(t)`; the replay script that spawns git lives under `openspec/`, outside the suite's folders.

No suite or test file was run in this review; the recorded gate outputs were read.

### Summary
- 2 findings (0 blocking, 0 important, 2 nit) + 0 praise; open: F1, F2; fixed: none; refuted: none
