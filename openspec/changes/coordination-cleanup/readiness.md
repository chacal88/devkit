<!-- devkit-stage readiness result=passed attempt=7 commit=1fcdd72a8f065992d6c596c5bc4551853e2a4f4a -->
# Readiness review: coordination-cleanup

## 1. Decision
- Status: APPROVED
- Confidence: high
- Ready to implement: yes

## 2. Scope validation
Classification: correct. The revision keeps two pinned rules that phase 5 would have removed (the fetch rule of the flow page, section 10's "Waiting on GitHub" decision), widens the reader list of `docs/openspec-flow.md` and adds three sweep scripts with their outputs under `proof/`. No behaviour or scope is added.

Stage: phases 1 to 3 committed, phases 4 and 5 open. Package: `proposal.md`, `design.md`, `tasks.md`, `decisions.md`, `release.md`, `requirements.md`, `docs/adr/coordination-cleanup.md`, six spec deltas.

`openspec validate coordination-cleanup --type change --strict --no-interactive`: valid, no errors.

## 3. Proposal review
No findings. The two new sentences match D-12 and the two tests they cite.

## 4. Design review
Claims checked against the tree at `1fcdd72a`.

The mandatory fix of attempt 6 is closed:
- The rule of `docs/openspec-flow.md:279` stays as the new section's first paragraph. The paragraph D-12 dictates holds the whole string `change-loop-release-note.test.mjs:420` asserts, and does not match the pattern that test refuses (`never fetches (run`).
- The rewording to `deliver-check` is true: `deliver-check.mjs:3` ("never writes, pushes, posts or fetches"); the change loop fetches inside `nextAction` (`change-loop.mjs:1705`, `:3539`, `:3801`); `/devkit roadmap` does the same (`roadmap-loop.mjs:1750-1764`, `:2530`).
- `docs/coordination-design.md:464` holds the decision `change-loop-compozy.test.mjs:347` asserts, and D-12 now keeps it.
- The reader list of the flow page (28 files) matches the test files that name the page, and each exists. The 8 readers of `docs/coordination-design.md` in task 5.1 match as well.

Sweeps:
- The three scripts under `proof/`, run again, reproduce their committed outputs (the phase 4 and 5 one compared line by line, as were the absence and ADR ones).
- A separate comparison of this review (string and regex literals of the readers of both pages, whitespace collapsed too, against each page minus its touched lines) found two real pins, `change-loop-release-note.test.mjs:420` and `change-loop-compozy.test.mjs:347`, both now kept. Its other hits are kept by D-12 (`roadmap-loop-followups.test.mjs:116`, the `Tense:` slice, the headings) or assert other files or values.
- Both comparisons are static: neither sees an assertion built at run time. Tasks 5.1 and 5.2 run every reader, which covers that.

Phase 3's record is `proof/gate-phase-3.txt` (86 files, 5078 tests, 5074 pass, 0 fail). The commits since change only the plan folder. No suite file was run in this round.

Metadata, roadmap and current-state artifacts: the project requires none for this schema. ADRs: the record is unnumbered and listed in `decisions.md`. Release note: `release.md` unchanged. `rules.readiness`: met, this file is written by the plan-readiness reviewer.

## 5. Specs review
No findings. The deltas are unchanged.

## 6. Tasks review
Every AC has a task and a stated proof; each phase has a gate; no task bumps a version or numbers an ADR. Task 5.2 now names every reader to run alone and states that `fresh-base-check 11` passes unchanged. Some of those files take minutes; the header of `tasks.md` already holds them to the whole-suite lock.

Gate parts run on this tree: `python3 scripts/check.py` exit 0; `gen-catalog.py --check` exit 0; `gen-agents.mjs --check` up to date.

## 7. Omission detection
No findings. The table of existing tests now covers the removed and reworded text of both pages. Rollback, migration and compatibility are written.

## 8. Execution risks (top 5 failures)
1. Cause: the dictated paragraph, or the bold sentence of section 10, is wrapped inside a pinned phrase. Impact: `fresh-base-check 11` or the section 10 test fails. Prevention: tasks 5.1 and 5.2 run both files alone.
2. Cause: a sibling merges a new reader of a removed document line before the delivery. Impact: a test fails at the gate. Prevention: `proof/sweep-phase-4-5.py` can be run again after the merge; its line ranges move with the pages.
3. Cause: a sibling touches the panel pack before phase 4. Impact: S-2 to S-4 hit new lines. Prevention: written (task 4.1 stops on any other hit).
4. Cause: a sibling changes a kit template before the delivery. Impact: the manifest goes stale again. Prevention: task 3.2's commands re-render it.
5. Cause: the `claude -p` login is expired at R-2. Impact: AC-1's real run waits. Prevention: written (one probe first).

## 9. Mandatory fixes before implementation
No findings.

## 10. Optional improvements (within scope)
- [ ] Low, Fix during implementation: `design.md` D-12, the dictated paragraph: "applies the four overrides below". The code applies four, but the kept text below it reads "Two overrides sit in front of that mapping" (`docs/openspec-flow.md:329`), lists the release-file conflict (with its `assign-release` form) and the archive that left a train, and does not describe the ADR-number clash. Write "applies its overrides" in place of "applies the four overrides below", in D-12 and in the page in the same commit. No test pins the phrase and no behaviour depends on it.
- [ ] Low: D-12 says "Once planning and dependencies pass" is reworded without giving the words; `proof/sweep-absence.mjs` tries "Once the planning stages pass". Write that in D-12.
- [ ] Low: `design.md` D-13 row G-9 writes the mutation as `execGit(root, ['fetch', 'origin'])`, but the signature is `execGit(args, options)` (`guard.mjs:68`). `proof/mutations.md` records the form that ran.

## 11. Explicitly out of scope
- [ ] `guard.mjs#listRoadmapsAt` left with only its own test (already a Workflow follow-up).
- [ ] Trimming `deliver-check.mjs`.
- [ ] Describing the ADR-number override in the flow page, which the page did not do before this change.

## 12. Mandatory review questions
1. Is the problem objectively defined? Yes.
2. Is the result measurable? Yes.
3. Are error behaviors defined? Yes, for the parity check, the kit and the harness's error row.
4. Are edge cases covered? Yes; guard negatives are listed in D-13.
5. Are dependencies clear? Yes.
6. Are contracts defined? Yes.
7. Can two developers interpret this differently? Not in a way that changes behaviour or scope.
8. Are any decisions implicit instead of written? Only the new words for one sentence opening (section 10, second item).
9. Do the tasks fully deliver the intended outcome? Yes.
10. What will be discovered too late if implementation starts now? Nothing found; a sibling merged before the delivery is the open exposure.

## 13. Final conclusion
- Can we start? Yes, phase 4 can go on.
- What must be fixed? Nothing before implementation.
- Main risk if ignored? The flow page ships a section that announces four overrides and describes fewer.
