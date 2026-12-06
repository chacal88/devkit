<!-- devkit-stage readiness result=failed attempt=8 commit=f030e3d0c2a4869db6a3a9b4480627578e9a642e -->
# Readiness review: coordination-cleanup

## 1. Decision
- Status: NEEDS-REVISION
- Confidence: high
- Ready to implement: no

## 2. Scope validation
Classification: correct. The edit since attempt 7 adds `docs/coordination-design.md` to the allowed files of search S-1 and ticks phases 4 and 5 up to task 5.9. No behaviour or scope is added.

Stage: phases 1 to 5 committed, the base merged again (`dc8ae604`, with `f46dd08d`); task 5.10 and the evidence are open.

`openspec validate coordination-cleanup --type change --strict --no-interactive`: valid, no errors.

The message that asked for this round says the approver of the plan approved the edit. The verdict does not rest on that.

## 3. Proposal review
The paragraph "How the search of AC-1 and AC-2 is read before the merge" does not cover the hit of section 4: it leaves out the archive, this change's own folder, the roadmaps and the canonical specs, not another change's folder. No other finding.

## 4. Design review
Claims checked against the tree at `f030e3d0`.

Failed:
- D-12, search S-1, run here with its exact command, hits an eighth file: `openspec/changes/flow-readout-openspec-only/proof/own-files.txt:17-19` (three `selected plugins/openspec/hooks/conduct-check-*.test.mjs` lines of that change's gate record). The file arrived with the merge `dc8ae604`; that change is not archived on the merged base. D-12 says "only the seven allowed files can remain" and "Any other hit fails the task", and the exclusion list `X` does not leave the folder out. `proof/search.txt` lists 13 hits and none of these, so it does not describe the merged tree.

Holds:
- The four lines of `docs/coordination-design.md` (`:359`, `:360`, `:507`, `:573`) are the section 8 sentence, the end of section 11 and the table row D-12 dictates, and each says the module was removed. The seven files D-12 names are the other seven S-1 hits.
- S-2 hits only `plugins/panel/hooks/fixtures/proposal.ts`, S-3 nothing, S-4 only `plugins/panel/hooks/register.tsx:16`.
- The 15 panel files of D-11 are gone.
- `docs/openspec-flow.md` holds the fetch rule `fresh-base-check 11` asserts, and `docs/coordination-design.md` the section 10 decision `change-loop-compozy.test.mjs:347` asserts.

Metadata, roadmap and current-state artifacts: the project requires none for this schema. ADRs: the record is unnumbered and listed in `decisions.md`. Release note: `release.md` unchanged. `rules.readiness`: met, this file is written by the plan-readiness reviewer.

## 5. Specs review
No findings. The deltas are unchanged and validate.

## 6. Tasks review
Ticks, read against the proof files and not re-run:
- 5.5: the corrected count matches the tree `proof/search.txt` was run on, not the merged one (section 4).
- 5.6: `proof/next-diff.txt` (three pairs equal, expected values held), `proof/parity-mutation.txt` (exit 1 with the `NOT_IDS` line, then 0), `proof/kit.txt` (hashes equal), `proof/gen-catalog.txt` and `proof/validate.txt` (exit 0).
- 5.8: both whole-suite files end with 86 files, 5078 tests, 5074 pass, 0 fail.
- 5.9: `proof/live-panel.md`, at head `dc8ae604`, holds the messages and the screens.
- 5.7: `proof/files.txt` compares against the base merged before `dc8ae604` and says so.
- 5.10 is open, correctly.

Gate parts run on this tree: `python3 scripts/check.py` exit 0; `gen-catalog.py --check` exit 0; `gen-agents.mjs --check` up to date. No test or suite file was run.

## 7. Omission detection
The search of AC-1 and AC-2 has no rule for the record of another change that is not yet archived. Rollback, migration and compatibility are written.

## 8. Execution risks (top 5 failures)
1. Cause: the verifier runs S-1 for AC-2 on the merged tree. Impact: the criterion reads failed, or is passed by a judgement the plan forbids ("Any other hit fails the task"). Prevention: missing (section 9).
2. Cause: another change in flight lands a record that names a removed file before the delivery. Impact: the same failure again. Prevention: missing unless the correction of section 9 is general.
3. Cause: a sibling merges a new importer of `conduct-check.mjs`. Impact: a module fails to load. Prevention: written (Risks table: the AC-2 search runs again after the merge of `main`).
4. Cause: the merge `dc8ae604` changed `deliver-check.mjs`, `flow-check.mjs` and their tests after the whole-suite runs. Impact: a join defect shows late. Prevention: written (task 5.10, the evidence gate).
5. Cause: a later base merge stales the proofs that compare against the base. Impact: a proof describes an older tree. Prevention: written (`openspec/config.yaml`, "Base renames"; the verifier's rows after each merge).

## 9. Mandatory fixes before implementation
- [ ] High, Mandatory before the evidence gate: `design.md` D-12, the exclusion list `X` and search S-1; `proposal.md`, "How the search of AC-1 and AC-2 is read"; `proof/search.txt`. S-1 as written fails on the merged tree because of `openspec/changes/flow-readout-openspec-only/proof/own-files.txt:17-19`. Why it matters: AC-2 cannot be proven as the plan states it, and the verifier would have to widen the search or excuse a hit on its own. Smallest correction: decide how a record of another change is read, and write it. The general form covers the next sibling too: in `X`, leave out `openspec/changes/` whole (replacing the two entries for the archive and this change's folder), and say in the proposal's reading that change folders are records, those in flight included; the allowed list then stays at seven. The narrow form lists that file and its three lines as one more allowed hit, with the counts in D-12 and task 5.5. In either case, run S-1 to S-3 again on the merged tree into `proof/search.txt`.

## 10. Optional improvements (within scope)
- [ ] Low: `design.md` D-12 still dictates "applies the four overrides below", while the page reads "applies its overrides" (`proof/deviations.md`, point 1, kept out of the design to keep the approval). The design is being edited, so write the page's words there.
- [ ] Low: `design.md` D-13 row G-9 writes the mutation as `execGit(root, ['fetch', 'origin'])`, but the signature is `execGit(args, options)`. `proof/mutations.md` records the form that ran.

## 11. Explicitly out of scope
- [ ] Editing the other change's record.
- [ ] `guard.mjs#listRoadmapsAt` left with only its own test (already a Workflow follow-up).

## 12. Mandatory review questions
1. Is the problem objectively defined? Yes.
2. Is the result measurable? Yes, except that AC-2's search fails as written (section 9).
3. Are error behaviors defined? Yes, for the parity check, the kit and the harness's error row.
4. Are edge cases covered? Not the record of a change in flight under the search.
5. Are dependencies clear? Yes.
6. Are contracts defined? Yes.
7. Can two developers interpret this differently? Yes: one fails AC-2 on the three lines, another treats them as history like the archive.
8. Are any decisions implicit instead of written? Whether other changes' folders count in the search.
9. Do the tasks fully deliver the intended outcome? Yes for the product; the proof of AC-2 needs section 9.
10. What will be discovered too late if implementation starts now? The failing S-1, at the verifier's run.

## 13. Final conclusion
- Can we start? Not the evidence stage under this verdict.
- What must be fixed? The one item of section 9.
- Main risk if ignored? AC-2 reads failed in the evidence, or is passed against the plan's own rule.
