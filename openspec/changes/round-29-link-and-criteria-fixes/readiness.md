<!-- devkit-stage readiness result=passed attempt=2 commit=3638fbc9f8e22b06e1a2ed0ed8c642ec17813d5e -->
# Readiness review: round-29-link-and-criteria-fixes

## 1. Decision
- Status: APPROVED
- Confidence: high
- Ready to implement: yes

`openspec validate round-29-link-and-criteria-fixes --strict` passes. Both mandatory findings of attempt 1 are closed; one Low finding remains (section 9).

## 2. Scope validation
Classification: correct. Four defects, each a line of `openspec/roadmap.md` Round 29, with in-scope and non-goals explicit. No scope was added since attempt 1.

## 3. Proposal review
Problem, goals, five modified capabilities and impact are clear. AC-1 (`proposal.md:64`) now carries the same exceptions as the record's decision 1 and design D-1 (the `- ADR:` lines of `decisions.md` and `release.md`; "that record" excludes a foreign one). Four criteria only (AC-1 to AC-4), each provable before the merge; the roadmap ticks are in the `## Workflow follow-up` of `tasks.md:191` and have no criterion.

## 4. Design review
Claims re-checked against the base (HEAD `3638fbc9`, unchanged): `holdsCitations(path)` one-argument (`deliver-check.mjs:36`), `maskCitations(text, path, adrs)` (:2355), `maskRelease` (:2368), `releaseOnlyEdit` (:2383), `changeAdrs` (:2318), `acceptanceItem` (:777), `digestPlan` (:2814), `planRevisedSince` (:2848); `rewriteCitations` (`release-merge.mjs:322`), `assignBlocking` (:370), `numberRelease` (:485), `git grep ... CITATION_PATHSPEC` (:618); `boardRows` (`roadmap-loop.mjs:613`), `collectRoadmap` (:809), `otherIds` (:823); `guard.test.mjs:2279` end-anchored `\)$`; `requirements-grill/SKILL.md:103` names `/\bAC-\d+/`. The new names (`ownCitationPathspec`, `ownNumbers`, `criteriaIds`, `archive-links.mjs`) do not exist, as the plan says.
The false statement of attempt 1 is gone: D-1 now says the record carries the exceptions, the "until the answer" gate and its risk row are removed, and Open Questions reads "None". The record (`docs/adr/round-29-link-and-criteria-fixes.md`, decision 1) matches D-1.

## 5. Specs review
Five deltas with SHALL language and WHEN/THEN scenarios. The decision-table outcomes of D-3 now all have scenarios, including exit 3 (`specs/change-delivery/spec.md:86`); D-4's unterminated fence and table/prose ids are covered (:105-106).

## 6. Tasks review
Ordered, test first, checkboxes, a gate per phase (existing commands), a real run per fix. `scripts/test-map.json` and `DIRECT_ENTRIES` edits are in the same commit as the new test file (task 2.1). `release.md` exists and reads (`packs:` two lines, title, body, no open fence); no task bumps a version, edits a CHANGELOG line or numbers the record; `decisions.md` lists the record unnumbered. Task 2.1 now lists the exit 3 cases. Task 5.3 is a plain check of the four roadmap lines, no evidence row.

## 7. Omission detection
Validation, errors, idempotency, give-back with and without a merge, compatibility with approvals recorded before the numbering, and test strategy are covered. No findings.

## 8. Execution risks (top 5 failures)
1. Own-folder file missed by a give-back path leaves a stale number. Prevention: both give-back tests and real run 1.6.
2. The train and archive run the base's code, so this change's own folder must hold no Markdown link outside it. Prevention: backtick-only citations and task 5.2.
3. Masked digest mismatch after a join stales the approval. Prevention: the digest-equality tests of task 1.2.
4. `archive-links.mjs` drifting from `check_links`. Prevention: real run 2.5.
5. A reader of the `ADRs:` line of `openspec/config.yaml` anchored at its end breaks on the new entry. Prevention: the design's search and the changed `guard.test.mjs:2279`.

## 9. Mandatory fixes before implementation
None.

## 10. Optional improvements (within scope)
- [ ] Low, fix during implementation: `design.md:335` (Risks, give-back row) names "the real run of task 1.7"; `tasks.md` has no 1.7, the real run of fix 1 is task 1.6. Change the reference to 1.6.

## 11. Explicitly out of scope
- [ ] Archive of a `/devkit project` slice, links into change folders from elsewhere, a board block per named roadmap (all non-goals).

## 12. Mandatory review questions
1. Objectively defined: yes, four defects with roadmap lines.
2. Measurable: yes, each AC has a failing-before test and a real run.
3. Error behaviors: yes (script exits 0, 2, 3; `blocked: archive`; give-back).
4. Edge cases: yes (fences, second run, two folders, foreign slug, unnumbered approvals).
5. Dependencies: clear, none open.
6. Contracts: defined (CLI, JSON, message key, helper signatures).
7. Two developers could differ: no material point.
8. Implicit decisions: none found; the exceptions are written in the record, design and AC-1.
9. Tasks deliver the outcome: yes.
10. Discovered late: a give-back path of fix 1 (HIGH risk in the estimate), covered by the planned real run.

## 13. Final conclusion
- Can we start? Yes.
- What must be fixed? Nothing before implementation; the Low reference of section 10 during it.
- Main risk if ignored? A wrong task number in a risk row only.
