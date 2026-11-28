<!-- devkit-stage readiness result=passed attempt=3 commit=224471fc78cc6ef90c7113cbea4443dbd0dcc0a1 -->
# Readiness review: fast-suite (round 3)

## 1. Decision
- Status: APPROVED
- Confidence: high
- Ready to implement: yes

Round 2's one finding is fixed: `proposal.md:115` now reads "before phase 3 (task 3.1 checks it)",
which matches `tasks.md:159-161` and `design.md:326`. No new finding.

## 2. Scope validation
Classification: correct. Eight acceptance criteria, each with a task (table at `tasks.md:32-41`),
explicit non-goals (`proposal.md:51-54`).

## 3. Proposal review
`openspec validate fast-suite --strict` passes. `release.md` reads (`packs:` list, `marketplace: minor`, a
`##` title and a body, no open fence). No task bumps a version, edits a CHANGELOG line or a CI pin, or
numbers an ADR (`tasks.md:14-18`). A grep of `proposal.md`, `design.md` and `tasks.md` for a phase or a
task number above 3 finds none.

## 4. Design review
Unchanged since round 2. Re-checked against the code: `docs/coordination-design.md:185` row 9 still says
`the whole suite and its coverage` and task 1.4 edits it; `change-loop-compozy.test.mjs:702` pins the
role text that task 1.4 names; `scripts/test-suite.mjs` still has `concurrency: availableParallelism()`
(`:280`) and a `runPool` that starts files while `active < concurrency` (`:434`), so task 1.2's change is
real and the plan's description of the base is true. The base is still `224471fc`, and the only
working-tree change is to `requirements.md`.

## 5. Specs review
No change: full MODIFIED requirements with scenarios for every D-4 outcome row. No finding.

## 6. Tasks review
Phases ordered by dependency; ids 1.1-1.7, 2.1-2.8, 3.1-3.9; each phase ends in a gate that names
`node scripts/test-suite.mjs --own-files` and `python3 scripts/check.py`. Every AC id appears in a task.
Map edits sit in the same tasks as the moves. `test-map-hub-links` is still under `openspec/changes/`
(not archived); task 3.1 stops phase 3 until it is, which is the stated dependency, not a gap in the
plan.

## 7. Omission detection
No finding.

## 8. Execution risks (top 5 failures)
1. The cap projects about 820 s unless the work falls by more than 60%, so AC-2 can miss. Prevention:
   tasks 2.1 to 2.3 profile first and stop to report.
2. The bash fake `gh` drifts from the Node one. Prevention: the Node fallback, and the 13 `fakeGh()` files
   run alone and in the whole run.
3. AC-3 rests on fixtures, since most `change-loop.mjs` tests import it. Prevention: the 2.6 probe.
4. `contentTouched` misreads a rename or a hand-resolved merge. Prevention: the fail-safe list and T-9 to
   T-12.
5. A sibling merges a map or fixture edit first. Prevention: the base-merge rule in CLAUDE.md.

## 9. Mandatory fixes before implementation
None.

## 10. Optional improvements (within scope)
No findings.

## 11. Explicitly out of scope
- The CI runner's speed, `docs/openspec-flow.md`'s "runs the suite on the merged ref" sentence, and
  declaring `devkit.tests.unit` here (already out of scope in the plan).

## 12. Mandatory review questions
1. Objectively defined problem? Yes: 735 s measured, nine slow files, a map selecting 24 to 32 of 44 files.
2. Measurable result? Yes: 300 s, 120 s, 180 s per file, and the same sorted test names.
3. Error behaviours defined? Yes: the content rule fails safe, the wait never stalls, stop points report.
4. Edge cases covered? Yes.
5. Dependencies clear? Yes: phase 3 waits for `test-map-hub-links` and task 3.1 checks it.
6. Contracts defined? Yes (D-2, D-4).
7. Can two developers interpret this differently? Little.
8. Implicit decisions? None found.
9. Do the tasks deliver the outcome? Yes, subject to the measures.
10. Discovered too late? Whether L1 and L2 reach 300 s; task 2.3 measures that before any split.

## 13. Final conclusion
- Can we start? Yes.
- What must be fixed? Nothing.
- Main risk if ignored? AC-2 misses the 300 s target; the plan already stops to report in task 2.3.
