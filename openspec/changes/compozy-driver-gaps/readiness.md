<!-- devkit-stage readiness result=passed attempt=6 commit=d9484c829a30dddc6f278751268b24325893657a -->
# Readiness review: compozy-driver-gaps

## 1. Decision
- Status: APPROVED
- Confidence: high
- Ready to implement: yes

Round 6. Since attempt 5 (`1cdb47de`) the plan edits are `design.md` D-13 case 3 (with its "Why not file permissions" paragraph and the risk row at `design.md:448`) and `tasks.md` task 5.1. AC-5's forced failure changes from `chmod a-w` on a stage folder to a duplicate top-level `context:` key in the scratch project's `openspec/config.yaml`. The rest of the package is unchanged and was not re-judged.

## 2. Scope validation
Classification: correct. AC-5 (`requirements.md:31`) asks for a forced failure in the real run and does not name the means, so the change of recipe stays inside it.

## 3. Proposal review
No findings.

## 4. Design review
The new D-13 case 3 was checked against the code and the recipe:
- Concrete. It names the stage (`implementation`, agent `tdd-implementer`), the model (Sonnet, `plugins/openspec/hooks/change-loop.mjs:85`; the handoff at `:1096`), the break (a second `context:` key), when to arm it (the phase gate line names `openspec validate`, view `kind agent`, never a `command` view) and what the proof shows (the `failure`, `handOffs` with `failed: true`, the Opus view with the same key, the second `failure`, the blocked `role-failed` view).
- The break works. I copied `openspec/` to a scratch folder, appended a second `context:` key and ran `openspec validate compozy-driver-gaps --type change --strict`. It failed with "Could not parse ... (Map keys must be unique at line 76, column 1:)". The repo's config has `context:` at `openspec/config.yaml:33`, so the append is a real duplicate.
- The hooks keep running. `projectSchema` reads only the `schema:` line by regex (`guard.mjs:426-429`) and the delivery settings come from the `devkit:` block (`guard.mjs:199`), so neither parses the YAML as a whole and the duplicate key does not stop them. The seat is not blocked by a hook either: `openspec/config.yaml` classifies as `planning` (`guard.mjs:639`). The design states this and so adds `git diff -- openspec/config.yaml` after each seat to the proof.
- The role forbids the repair. `plugins/core/agents/tdd-implementer.md:46` (stop on a changed plan assumption and do not fix the plan), `:107` (no work outside the change's scope) and `:120` (no edits outside the scope) match the lines the design cites.
- Restorable. The file is copied outside the repository first, put back after the second failure and before anything else runs, and the owner's retry then ends `done`.
- The rationale for dropping permissions rests on `proof/real-run.md` "Second round" and `proof/real-run2/*`, which exist in the change folder.
- The risk row at `design.md:448` covers the case where the seat repairs the file or does not fail: the case is reported "not proven" and run again.

Residual doubt, not a blocker. The design predicts the seat ends `Outcome: failure`, but the seat's choice is not deterministic. The risk row and the "never marked passed" rule cover this.

## 5. Specs review
No findings; unchanged. No spec scenario names `chmod`.

## 6. Tasks review
- Task 5.1 (`tasks.md:181-190`) matches `design.md` D-13 case 3: the `implementation` stage, a second `context:` key, "never a file permission", retry on Opus, second failure and `role-failed`, then the saved config is put back and the owner's retry runs.
- The AC-5 row of the traceability table (`tasks.md:36`) still maps to 1.3, 3.1 and 5.1.
- This agrees with the proof-of-failure-path rule in `CLAUDE.md`. The plan names the hook that sees the failure and the files the seat leaves, and the real run proves the failure path as well as the success path.
- `openspec validate compozy-driver-gaps --strict`: "Change 'compozy-driver-gaps' is valid".
- No task bumps a version, edits a CHANGELOG line or numbers an ADR.

## 7. Omission detection
No findings. Rollback of the break is defined (restore the saved copy).

## 8. Execution risks (top 5 failures)
1. The seat repairs the duplicate key or ends with another outcome. Prevention: the risk row at `design.md:448`, with `git diff` as evidence, and a rerun instead of a pass.
2. The break is armed on a `command` view or before the gate line names `openspec validate`, so nothing fails. Prevention: the arming conditions in D-13 case 3.
3. The saved copy is not restored and later stages fail for the wrong reason. Prevention: the copy is outside the repository, and its restoration is part of the case.
4. The seat circumvents by editing outside the scope and the proof shows it. Prevention: the proof records the seat's output.
5. A merge of main changes `openspec/config.yaml` while a copy is saved. Prevention: save the copy at arming time, not earlier.

## 9. Mandatory fixes before implementation
None.

## 10. Optional improvements (within scope)
None.

## 11. Explicitly out of scope
Re-judging parts of the package that did not change since attempt 5.

## 12. Mandatory review questions
1. Problem objectively defined: yes.
2. Result measurable: yes, the proof lists the observable views and records.
3. Error behaviors defined: yes, including the case where the seat does not fail.
4. Edge cases covered: yes.
5. Dependencies clear: yes.
6. Contracts defined: yes.
7. Two developers interpreting this differently: not on the recipe, which is literal.
8. Implicit decisions: none found.
9. Tasks deliver the outcome: yes.
10. Discovered too late: only the seat's non-deterministic choice, which the risk row covers.

## 13. Final conclusion
Status: APPROVED. The recipe is concrete, restorable, checked against the code, and consistent with AC-5 and the failure-path rule in `CLAUDE.md`.
