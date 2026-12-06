<!-- devkit-stage readiness result=passed attempt=9 commit=6d73dca33796d9358671c47fd67d4eaabdbc77eb -->
# Readiness review: coordination-cleanup

## 1. Decision
- Status: APPROVED
- Confidence: high
- Ready to implement: yes

## 2. Scope validation
Classification: correct. The edit since attempt 8 leaves the whole `openspec/changes/` tree out of the searches of D-12 and says so in the proposal's reading of AC-1 and AC-2. No behaviour, task or product file changes.

Stage: phases 1 to 5 committed on the merged base; task 5.10 and the evidence are open.

`openspec validate coordination-cleanup --type change --strict --no-interactive`: valid, no errors.

## 3. Proposal review
No findings. "How the search of AC-1 and AC-2 is read" now states what the two criteria mean for change folders, those in flight included. The AC-1 line itself, here and in `requirements.md`, still names `openspec/changes/archive/`; the paragraph under the criteria is the written reading, as it already was for the roadmaps and the canonical specs. The paragraph says the plan's approver widened it; whether the recorded approval covers this edit is the flow's check, and this verdict does not rest on it.

## 4. Design review
Claims checked against the tree at `6d73dca3`.

The mandatory fix of attempt 8 is closed:
- The exclusion list `X` of D-12 holds `openspec/changes/` in place of the archive and this change's folder, and the sentence above it matches.
- S-1, run here with that list, hits only the seven allowed files: `docs/coordination-design.md:359`, `:360`, `:507`, `:573`; `devkit-kit.test.mjs:315-316`; `change-loop-compozy.test.mjs:221-222`; `change-loop-next.test.mjs:113`; `release-note.test.mjs:828`; `fixtures/proposal.ts:5`; `panel.test.tsx:6`, `:461`.
- S-2 hits only `plugins/panel/hooks/fixtures/proposal.ts`, S-3 nothing, S-4 only `plugins/panel/hooks/register.tsx:16`.
- "Run at the base: 51 files hit" still holds with the new list at `34c1fdf5`.
- The section appended to `proof/search.txt` (S-1 to S-3 on `b3db9141`) agrees with these runs; no product, script or document file differs between `b3db9141` and `HEAD`.

Metadata, roadmap and current-state artifacts: the project requires none for this schema. ADRs: the record is unnumbered and listed in `decisions.md`. Release note: `release.md` unchanged. `rules.readiness`: met, this file is written by the plan-readiness reviewer.

## 5. Specs review
No findings. The deltas are unchanged and validate.

## 6. Tasks review
Task 5.5 ("only the seven allowed files") holds on this tree. The other ticks were read against their proof files at attempt 8, and nothing they cover has changed since. Task 5.10 is open. Every AC has a task and a stated proof.

Gate part run on this tree: `python3 scripts/check.py` exit 0. No test or suite file was run.

## 7. Omission detection
No findings. The search now has a rule for the records of changes in flight.

## 8. Execution risks (top 5 failures)
1. Cause: a sibling merges a new live reference to a removed name outside change folders. Impact: S-1 to S-3 hit it. Prevention: written (Risks table: the AC-2 search runs again after the merge of `main`; any other hit fails).
2. Cause: the sibling merged at `dc8ae604` changed `deliver-check.mjs`, `flow-check.mjs` and their tests after the whole-suite runs. Impact: a join defect shows late. Prevention: written (task 5.10, the evidence gate).
3. Cause: a later base merge stales the proofs that compare against the base. Impact: a proof describes an older tree. Prevention: written (`openspec/config.yaml`, "Base renames"; the verifier's rows after each merge).
4. Cause: a base merge changes the kit templates before the delivery. Impact: the kit manifest goes stale. Prevention: `gen-agents.mjs --check` in task 5.10 and task 3.2's commands.
5. Cause: the verifier reads the AC-1 line without the paragraph under the criteria. Impact: a hit in a change record is read as a failure. Prevention: written (`proposal.md`, the reading; D-12).

## 9. Mandatory fixes before implementation
No findings.

## 10. Optional improvements (within scope)
- [ ] Low: `design.md` D-12 still dictates "applies the four overrides below", while the page reads "applies its overrides" (`proof/deviations.md`, point 1).
- [ ] Low: `design.md` D-13 row G-9 writes the mutation as `execGit(root, ['fetch', 'origin'])`, but the signature is `execGit(args, options)`. `proof/mutations.md` records the form that ran.

## 11. Explicitly out of scope
- [ ] `guard.mjs#listRoadmapsAt` left with only its own test (already a Workflow follow-up).
- [ ] Trimming `deliver-check.mjs`.

## 12. Mandatory review questions
1. Is the problem objectively defined? Yes.
2. Is the result measurable? Yes.
3. Are error behaviors defined? Yes, for the parity check, the kit and the harness's error row.
4. Are edge cases covered? Yes; guard negatives are listed in D-13.
5. Are dependencies clear? Yes.
6. Are contracts defined? Yes.
7. Can two developers interpret this differently? Not in a way that changes behaviour, scope or the result of a search.
8. Are any decisions implicit instead of written? None found.
9. Do the tasks fully deliver the intended outcome? Yes.
10. What will be discovered too late if implementation starts now? Nothing found; a sibling merged before the delivery is the open exposure.

## 13. Final conclusion
- Can we start? Yes, the evidence stage can go on.
- What must be fixed? Nothing before implementation.
- Main risk if ignored? None from the two remaining items; both are the plan's wording against what was done.
