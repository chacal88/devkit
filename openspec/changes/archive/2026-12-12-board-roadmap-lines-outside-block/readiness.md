<!-- devkit-stage readiness result=passed attempt=2 commit=3bd026db3040c588bc64196388a8513d9d380231 -->
# Readiness review: board-roadmap-lines-outside-block

## 1. Decision
- Status: APPROVED
- Confidence: high
- Ready to implement: yes

The three blockers of round 1 are fixed. The panel gate (1.11) and the own-files gate (1.12) were not run on the base (section 6).

## 2. Scope validation
Classification: correct. One key, `outsideLines`, on every roadmap's JSON board, no screen change. `openspec validate --type change --strict` passes. `release.md` reads well and no task bumps a version or numbers an ADR.

## 3. Proposal review
No findings. It now says that named roadmaps get rows although text `status` prints none for them.

## 4. Design review
No findings. D-2a is true against the code: `statusBoard` calls `collectRoadmap` once per roadmap (`plugins/openspec/hooks/roadmap-loop.mjs:2925-2950`), and `statusCmd` takes no roadmap option (`:2951-2963`). The claims re-derived in round 1 are unchanged.

Ordering rules: the plan states none. The `block` condition of D-1 filters between two rows that both exist, and L-4 covers it.

## 5. Specs review
No findings. Fix 1 is in: the requirement covers named roadmaps and has its own scenario.

## 6. Tasks review
- L-5 asserts a ticked row on the named roadmap `alpha`, and `[]` on `beta`.
- 1.8 (a) now checks rows by a rule. Its listed ids match the repository: the same rule, run read-only here, gives the same 14 ids on the six roadmaps.
- 1.2's check now confirms the four fixture ids against the default roadmap.
- Base checks: `python3 scripts/check.py` passes. The panel tests and `--own-files` were not run, as the caller forbade tests while another suite was running. No result was handed over. Run both once on the base when the machine is free; a red one is to be settled before implementation.

## 7. Omission detection
No findings.

## 8. Execution risks (top 5 failures)
1. Cause: a sibling change edits `boardJsonOf` or T-7/T-20. Impact: stale evidence. Prevention: task 1.7.
2. Cause: the base merge ticks or archives roadmap lines. Impact: the ids listed in 1.8 move. Prevention: 1.8's rule decides over the list.
3. Cause: the same merge changes the default roadmap's ticked lines. Impact: 1.2's four-id check no longer holds if run again. Prevention: task 1.7 corrects the plan when the merge changes it.
4. Cause: a gate already red on the base. Impact: found only at 1.11 or 1.12. Prevention: the base run of section 6.
5. Cause: the real run's clone reads claims from the worktree's branches. Impact: a line's group differs from expectation. Prevention: base and branch hooks run under the same conditions, and the `diff`s compare like with like.

## 9. Mandatory fixes before implementation
- none

## 10. Optional improvements (within scope)
- [ ] AC-1 (`proposal.md`, `requirements.md`) says "the words of its text `status` row", which a named roadmap's line does not have. The spec, D-2a and L-5 settle it; no implementer has to choose.

## 11. Explicitly out of scope
- [ ] Drawing the rows on the roadmap panel.

## 12. Mandatory review questions
1. Problem defined: yes.
2. Result measurable: yes.
3. Error behaviors: no new one.
4. Edge cases: covered, named roadmaps included.
5. Dependencies: clear.
6. Contracts: shape and boards fixed.
7. Two readings: none material.
8. Implicit decisions: none.
9. Tasks deliver the outcome: yes.
10. Discovered too late: only a gate red on the base, unverified here.

## 13. Final conclusion
- Can we start? Yes.
- What must be fixed? Nothing in the plan.
- Main risk if ignored? A sibling's merge moving the tests or roadmap lines before the final verify.
