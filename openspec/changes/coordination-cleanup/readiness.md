<!-- devkit-stage readiness result=passed attempt=5 commit=f0ab029c8bbbc3da63eea292018f4467f8bea099 -->
# Readiness review: coordination-cleanup

## 1. Decision
- Status: APPROVED
- Confidence: high
- Ready to implement: yes

## 2. Scope validation
Classification: correct and unchanged. The edit since the last round adds one test for guard G-1, narrows the command of the G-9 mutation proof and ticks phase 1. No scope or behaviour is added.

Stage: phase 1 implemented and not committed; phases 2 to 5 open. Package: `proposal.md`, `design.md`, `tasks.md`, `decisions.md`, `release.md`, `requirements.md`, `docs/adr/coordination-cleanup.md`, six spec deltas.

`openspec validate coordination-cleanup --type change --strict --no-interactive`: valid, no errors.

`design.md` and `tasks.md` differ from `HEAD`, where the approved plan is committed. `approval.md` was written before this edit; whether it still holds is the flow's check, not this review's. The "Authorized fourth readiness round" section of `design.md` covers the round at `attempt=4`; this review relies on no part of it.

## 3. Proposal review
No findings. `proposal.md` names no count or test that the edit changes.

## 4. Design review
Edited claims, checked against the working tree:

- G-1: the new test is at `plugins/openspec/hooks/delivery-row.test.mjs:456-469`, with its invariant and layer stated at `:454-455`. It builds an ADR number clash, expects `renumber-adr` with auto-merge off (`:463-464`) and `disable-auto-merge` with it on (`:465-468`). Without the early return (`delivery-row.mjs:275`) the row reaches `adrClash` first (`delivery-row.mjs:281`), so the test fails.
- G-1, the moved test: `release-merge-conflict 13` (`delivery-row.test.mjs:300-309`) builds no ADR clash. `releaseConflict` answers only a conflict stop (`delivery-row.mjs:176-180`), `assignConflict` only `assign-release` (`:220`) and `trainRejoin` only `rejoin-archive` (`:250`), so no override applies to `disable-auto-merge`, as D-13 says.
- Counts: `delivery-row.test.mjs` holds 31 tests and `delivery-row-release.test.mjs` 15, matching D-4 and task 1.5 (29 moved plus G-1 and G-19, and 15 moved).
- G-9: the assertion is at `change-loop-release-note.test.mjs:310` and the header words are at `delivery-row.mjs:1`. The name pattern with its colon does not match `fresh-base-check 19:` (`:326`). `proof/mutations.md` records control exit 0 and mutated exit 1 on that command. `openspec/config.yaml`'s rule on selecting tests by name speaks of gates; this is a one-off mutation proof, and D-13 states the exception.

Claims about phases 2 to 5: the hits for `conduct-check` and `conductState` in the other hook test files are the ones tasks 2.2 and 2.3 remove or allow. Phase 1 added no new one. Line numbers in the design are read at the base, as it says.

Not re-run here, because the edit does not touch them: the scratch trials of the earlier rounds (the move, `ROW_SCRIPT`, the D-7 map and pins, the panel removal, the R-1 cases, the D-6 dead-test scan). Phase 1's own record is `proof/gate-phase-1.txt` (36 files, 2164 pass, 0 fail, `check.py` passed) and `proof/next-diff.txt` (three cases equal to the base). No suite file was run in this round.

Metadata, roadmap and current-state artifacts: the project requires none for this schema. ADRs: the record is unnumbered and listed in `decisions.md`. Release note: `release.md` unchanged. `rules.readiness`: met, this file is written by the plan-readiness reviewer.

## 5. Specs review
No findings. The deltas are unchanged.

## 6. Tasks review
Every AC has a task and a stated proof; each phase has a gate; no task bumps a version or numbers an ADR. Tasks 1.5 and 1.8 agree with D-4 and D-13 after the edit. Whether the ticked phase 1 tasks are met is the verifier's call; this review checked only the claims the edit changes.

Gate part run on this tree: `python3 scripts/check.py` exit 0.

## 7. Omission detection
No findings. Rollback, migration and compatibility are written.

## 8. Execution risks (top 5 failures)
1. Cause: a sibling merges a new importer of `conduct-check.mjs` or a new reader of the old `state()` before the delivery. Impact: a module or suite fails to load. Prevention: written (Risks table: the AC-2 search runs again after the merge of `main`).
2. Cause: a `test-suite.test.mjs` pin is missed; phase 1 moved the lines D-7 and the mechanical list cite from the base. Impact: the phase 2 gate fails. Prevention: written (pins are named; D-7 greps every hit; task 2.3's check).
3. Cause: a sibling adds a test file under the suite's folders. Impact: map pins and counts differ from D-7. Prevention: `--own-files` refuses a map that misses a file; the plan files are edited with the merge.
4. Cause: a document edit moves a phrase a reader slices at. Impact: the phase 5 gate fails. Prevention: written (D-12 names the phrases; tasks 5.1 and 5.2 run the readers alone).
5. Cause: the `claude -p` login is expired at R-2. Impact: AC-1's real run waits. Prevention: written (one probe first).

## 9. Mandatory fixes before implementation
No findings.

## 10. Optional improvements (within scope)
- [ ] Low: `design.md` D-13 row G-9 writes the mutation as `execGit(root, ['fetch', 'origin'])`, but the signature is `execGit(args, options)` (`guard.mjs:68`). The proof that ran used `execGit(['-C', root, 'fetch', '-q', 'origin'], ...)`, as `proof/mutations.md` records; write that form in the row. The task is done and the failing assertion reads the source text, so the result does not depend on it.

## 11. Explicitly out of scope
- [ ] `guard.mjs#listRoadmapsAt` left with only its own test (already a Workflow follow-up).
- [ ] Trimming `deliver-check.mjs`.

## 12. Mandatory review questions
1. Is the problem objectively defined? Yes.
2. Is the result measurable? Yes.
3. Are error behaviors defined? Yes, for the parity check, the kit and the harness's error row.
4. Are edge cases covered? Yes; guard negatives are listed in D-13, and G-1 now has a test that its mutation fails.
5. Are dependencies clear? Yes.
6. Are contracts defined? Yes.
7. Can two developers interpret this differently? Not in a way that changes behaviour or scope.
8. Are any decisions implicit instead of written? None found.
9. Do the tasks fully deliver the intended outcome? Yes.
10. What will be discovered too late if implementation starts now? Nothing found; a sibling merged before the delivery is the open exposure, and the plan re-searches for it.

## 13. Final conclusion
- Can we start? Yes, phase 2 can go on.
- What must be fixed? Nothing before implementation.
- Main risk if ignored? Not applicable; the remaining item is the literal form of one mutation already proven.
