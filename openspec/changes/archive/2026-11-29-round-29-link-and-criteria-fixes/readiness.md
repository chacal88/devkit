<!-- devkit-stage readiness result=passed attempt=3 commit=8d1c51e76011cd024ef1414006d6856866f1394d -->
# Readiness review: round-29-link-and-criteria-fixes

## 1. Decision
- Status: APPROVED
- Confidence: high
- Ready to implement: yes

`openspec validate round-29-link-and-criteria-fixes --strict` passes and `python3 scripts/check.py` passes on HEAD `8d1c51e7`. This round re-reads the plan after the merge of the base (split-roadmaps): no blocker; two Low findings (section 10).

## 2. Scope validation
Classification: correct. The scope is the four defects of attempt 2. The merge changed only where the four roadmap lines live; no behaviour, task or criterion was added.

## 3. Proposal review
`proposal.md:14-16` names the lines both at the plan base (Round 29 of `openspec/roadmap.md`) and where they are now. I checked each line in the roadmap files: `train-renumber-links` and `archive-rewrite-links` are in `openspec/roadmaps/train.md:4-5`, `acceptance-ids-from-list-items` is in `openspec/roadmaps/suite.md:8`, `status-roadmap-of-open-change` is in `openspec/roadmaps/panels.md:7`, once each and unticked. `openspec/roadmap.md` has none of them. AC-1 to AC-4 are unchanged and each is provable before the merge.

## 4. Design review
Every code claim of attempt 2 still holds. `git diff 3638fbc9 HEAD -- plugins scripts docs openspec/config.yaml` shows only the new record `docs/adr/round-29-link-and-criteria-fixes.md`, so the anchors stand: `holdsCitations` (`deliver-check.mjs:36`), `digestPlan` (:2814), `rewriteCitations` (`release-merge.mjs:322`), `assignBlocking` (:370), `numberRelease` (:485), `CITATION_PATHSPEC` grep (:618), `boardOf` (`roadmap-loop.mjs:597`), `boardRows` (:613), `collectRoadmap` (:809). The risk row at `design.md:337` now names the three roadmap files the archive PR stages; this matches the lines' real places.
The rule "Base renames" of `openspec/config.yaml:44` is met: the plan's spec deltas, test table and real runs do not name `openspec/roadmap.md` lines or ticks. The only roadmap-line reader is the Workflow follow-up check (task 5.3), and it greps both `openspec/roadmap.md` and `openspec/roadmaps`.

## 5. Specs review
Five deltas, unchanged since attempt 2 (not touched by the merge): SHALL language, WHEN/THEN scenarios, every decision-table outcome of D-3 and D-4 covered.

## 6. Tasks review
`tasks.md:185` (task 5.3) greps `openspec/roadmap.md openspec/roadmaps` for the four lines; run by hand at HEAD it lists each once. `tasks.md:196` (Workflow follow-up) names the three files the archive PR stages, as the risk row does. Task 1.1 is ticked and its done condition is met (merge done, validate passes). `release.md` is unchanged and reads; no task bumps a version, edits a CHANGELOG line or numbers the record; `decisions.md` lists the record unnumbered. Every phase gate uses existing commands; the plan runs no suite in this round.

## 7. Omission detection
Validation, error exits, idempotency, give-back with and without a merge, unterminated fences, compatibility with approvals made before the numbering and the test strategy are covered, as in attempt 2. Nothing new from the merge.

## 8. Execution readiness
No open doubt for the next phase. The merge superseded one claim (where the lines live) and the same commit edited `proposal.md`, `tasks.md`, `design.md` and `requirements.md`, as CLAUDE.md asks.

## 9. Mandatory fixes before implementation
None.

## 10. Optional improvements (within scope)
- [ ] Low, fix during implementation: `design.md:335` (Risks, give-back row) still names "the real run of task 1.7"; `tasks.md` has no 1.7 and the real run of fix 1 is task 1.6. Change the reference to 1.6. (Open since attempt 2.)
- [ ] Low, nice to have: `requirements.md:44` and `:49` cite `openspec/roadmap.md:244` and `:245` as sources; that file has 213 lines now and its Round 29 is at lines 207-210. These are the triage answers recorded at the plan base and no task reads them; update the anchors to the roadmap files when `requirements.md` is next edited.

## 11. Explicitly out of scope
- [ ] Archive of a `/devkit project` slice, links into change folders from elsewhere, a board block per named roadmap (all non-goals).

## 12. Mandatory review questions
1. Objectively defined: yes, four defects with roadmap lines that exist once each.
2. Measurable: yes, each AC has a failing-before test and a real run.
3. Error behaviors: yes (script exits 0, 2, 3; `blocked: archive`; give-back).
4. Edge cases: yes.
5. Dependencies: clear, none open; the base merge is done.
6. Contracts: defined.
7. Two developers could differ: no material point.
8. Implicit decisions: none found.
9. Tasks deliver the outcome: yes.
10. Discovered late: a give-back path of fix 1, covered by the planned real run.

## 13. Final conclusion
- Can we start? Yes.
- What must be fixed? Nothing before implementation. The plan files changed after the approval of attempt 2 (`approval.md` records the plan hash of `3638fbc9`), so the approval gate may ask the owner's approval again; that is the approver's call, not a finding of this review.
- Main risk if ignored? A wrong task number in a risk row and two stale line anchors in a history answer.
