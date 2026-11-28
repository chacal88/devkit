<!-- devkit-stage readiness result=passed attempt=2 commit=e2ca1c7b7925a6983e9b8b7705ae70816388796b -->
# Readiness review: multi-roadmaps

## 1. Decision
- Status: APPROVED
- Confidence: high
- Ready to implement: yes

`openspec validate multi-roadmaps --strict` passes. The base is current (`git merge-base --is-ancestor origin/main HEAD` exits 0). On the base, `python3 scripts/check.py` and `gen-catalog.py --check` pass. I did not run the whole suite or `claude plugin validate .`. Round 2 re-reads the revision commit `e2ca1c7b` against the three round-1 findings.

## 2. Scope validation
Classification: correct. The proposal, the four spec deltas, the design and the tasks agree. The revision only narrows the round-label grammar and adds scenarios; it adds no scope.

## 3. Proposal review
No findings. `release.md` is well formed (`devkit-openspec: minor`, a `##` title and a body). No task bumps a version, edits a CHANGELOG line or a CI pin, or numbers the record. `decisions.md` lists `docs/adr/multi-roadmaps.md` unnumbered.

## 4. Design review
Round-1 finding 1 (label charset) is fixed. D-1 now has one `ROUND_LABEL` (`[a-z0-9][\w.-]*`) that `isRoundLabel`, `roundLabelOf`, `parseRoadmapArgs` (D-4 rule 3) and `roadmapRunOf` (D-5, design.md:164) all build from, so a printed run line always matches the reader. A title outside it is a round with no label. JS `\w` is ASCII-only, so `é` is rejected as the design says. The current `roadmapRunOf` marker regex (`guard.mjs:1302`) is `(\d{1,2}|stop)` and the design extends it.
Finding 3 (stale task references) is fixed. `design.md:313` now says task 7.1, which edits the `argument-hint` pin (`guard.test.mjs:2034`, still there). `design.md:328` says 6.4. `tasks.md` has tasks 7.1 and 6.4 as named.
The anchors of round 1 still hold; the revision touched no code.

## 5. Specs review
Finding 2 is fixed. The new requirement "The loop's commands act on the run they name" has scenarios for a forgotten flag (exit 3, no file changes), no flag in a default run, and an unknown roadmap or round. The new scenarios "A round title with no label" and "A malformed label typed" cover the label rules. Every decision row of D-4 and D-6 has a scenario.

## 6. Tasks review
Ordered by dependency, a test task before code in each phase, a gate that names `--own-files` and `check.py` in each. Task 2.1 and 4.1 carry the new label cases (`Round 2/3: x`, `Round é: x`, `2.1-b`, `alpha round 2/3`). Task 4.1 covers the D-6 refusal and the unknown-name usage error. The AC to task mapping is unchanged and complete (AC-1 to AC-14). Task 1.1's note on `test-map-hub-links` now says it is already merged.

## 7. Omission detection
No findings. Parser edges, rollback and the default-run byte-for-byte guarantee (AC-14) are decided.

## 8. Execution risks (top 5 failures)
1. A run-file reader missed in D-3. Cause: 14+ `runFilePath` callers. Impact: a named run's session reads the default file. Prevention: the grep in 3.4.
2. Drift of a default-run output. Prevention: the byte-for-byte test in 4.1.
3. A label such as `stop` or an all-digit label colliding with a command word. Cause: `isRoundLabel` accepts it. Impact: a confusing reply, not a lock failure. Prevention: the 4.1 table.
4. Test-map edits in a shared file. Prevention: task 2.1 and the `--own-files` gates.
5. Live-host rules the unit tests miss. Prevention: task 8.2.

## 9. Mandatory fixes before implementation
None.

## 10. Optional improvements (within scope)
- [ ] The D-9 text could name the test that proves that the places of a `places: run` claim are per run (`placeChange` at `change-loop.mjs:2575`).
- [ ] Task 4.1 could add `alpha round stop` and `alpha round 5` to the argument table, to pin the label-versus-command-word case.

## 11. Explicitly out of scope
- [ ] Train tick resolution for named roadmaps and `split-roadmaps` ids across roadmaps (proposal Non-goals).

## 12. Mandatory review questions
1. Objectively defined: yes.
2. Measurable: yes. Each AC has a task and a test or real-run case.
3. Error behaviors: defined (D-4, D-6 scenarios, exit 3).
4. Edge cases: covered, label charset included.
5. Dependencies: clear (ADRs; sibling `test-map-hub-links` already merged).
6. Contracts: defined in D-1 to D-13.
7. Two developers differ: no known point.
8. Implicit decisions: none found.
9. Tasks deliver the outcome: yes.
10. Discovered too late: host-specific behaviour, which task 8.2 covers.

## 13. Final conclusion
- Can we start? Yes.
- What must be fixed? Nothing.
- Main risk if ignored? A missed run-file reader (risk 1).
