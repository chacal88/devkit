<!-- devkit-stage readiness result=passed attempt=12 commit=9f67b94df0ef671d44d4747f1214703e5173378c -->
# Readiness review: coordination-panels

## 1. Decision
- Status: APPROVED
- Confidence: high
- Ready to implement: yes. The only plan edit since attempt 11 changes where three test cases sit. It drops none of them. Each moved case now lands in the phase that builds what it needs. Nothing in the proposal, design or spec deltas changed. The Lows of attempt 11 stay open, and each can be fixed during implementation.

This is the twelfth round. The caller suggested no verdict. I judged the plan at `9f67b94d` and read `git diff 81086bdb HEAD`. The only plan file in that diff is `tasks.md`: ticks on 1.6c and 1.6d, the rewording of 1.6c, and one "Moved here from 1.6c" sentence each in 3.1 and 4.1. `approval.md` also changed: the re-approval was recorded after attempt 11.

Checks run at `9f67b94d`:
- `openspec validate coordination-panels --type change --strict --no-interactive`: `Change 'coordination-panels' is valid`, 0 errors.
- `python3 scripts/check.py`: `all checks passed`. The caller said task 1.7 is running, so I ran no suite file and no panel process.
- `openspec/config.yaml` `rules.readiness`: the only rule is "written only by the reviewer agent". Applied.

How each of the three moves was checked:
- "The shown or session's change read once when it is also in progress" moved from 1.6c to 4.1 (tasks.md:224). D-4 step 2 (design.md:227-228) states the dedup rule. A test needs the session's change from its branch (`changeOfBranch`, task 2.3) or a pressed change (phase 4). Task 4.2 implements "the one change's reads in `reads.ts`", so the case is tested in the phase that builds it.
- "The line without dots, stage count or who-acts text" for a line never read moved to 3.1 (tasks.md:195). It is drawn by `rows.tsx` and `roadmap-panel.ts`, which task 3.2 writes.
- "The acting count with a stuck line and a line never read" (D-13) was already in 3.1 (tasks.md:191-193, the spec scenario "A stuck line and a line never read"). The new wording of 1.6c points there.
- The new wording of 1.6c at the reads layer ("keeps that change's last good state, or with none only its error line naming the change") matches D-4's failure rule and D-5's error line `Could not read the state of <id>: <line>` (design.md:327). It changes no behaviour.
- D-15's case list (design.md:580-586) still names these cases without naming a task, so the move leaves D-15 accurate.

Claims checked against the code at `9f67b94d`:
- 1.6c's done condition holds. No `'--offline'` appears in `plugins/panel/hooks/reads.ts` or `register.tsx`. `stateArgv` (`plugins/panel/hooks/reads.ts:38`) builds `state --change <id> --lang <l>`.
- The anchors confirmed in attempts 8 to 11 were not touched by this diff, so I did not re-check them.

## 2. Scope validation
Classification: correct. Unchanged since attempt 11.

## 3. Proposal review
No findings.

## 4. Design review
- Low, Fix during implementation (carried). D-11 #1 (design.md:418) does not say where `<stage>` and `<who>` come from when a read of the session's change fails and that change is not shown. It also does not say what the line is when no earlier answer exists.

## 5. Specs review
- Low, Fix during implementation (carried). No scenario under "The band shows one line" (devkit-panel spec.md:177-190) covers the band's line without the bracket. Task 4.1 pins it.
- Low, Nice to have (carried). The header at spec.md:201 still says "one change's files".

## 6. Tasks review
No findings. The three moved cases are named in the tasks that test them (3.1, 4.1). Each runs before or in the same phase as the code it checks (3.2, 4.2). All come before the evidence gate. 1.6c and 1.6d are ticked, and their done conditions are stated.

## 7. Omission detection
No findings.

## 8. Execution risks (top 5 failures)
1. In phase 3, the session's change may be read twice on a refresh until 4.2 adds the dedup. The output stays correct, but the run uses one more process against the cap of 4. 4.1 pins the dedup.
2. The band draws an empty `<stage>` on a first failed read of the session's change (section 4's Low).
3. Online `state --change` reads on the 5-minute poll can hit the GitHub rate limit. D-4 pauses the reads, and task 1.7 records the calls.
4. The refresh may run over the 15 s bound when a pressed change is shown, because that refresh has two step-1 reads. Tasks 1.7 and 6.1 measure it.
5. The headless pane may not count as open, so the reads at turn end would not repeat. Task 1.7 records this.

## 9. Mandatory fixes before implementation
None.

## 10. Optional improvements (within scope)
- [ ] Low, Fix during implementation. design.md:418 (D-11 #1): name where `<stage>` and `<who>` come from, and the line with no earlier answer.
- [ ] Low, Fix during implementation. devkit-panel spec.md:177-190: add one scenario for the band's line without the bracket.
- [ ] Low, Nice to have. devkit-panel spec.md:201: the header says "one change's files".
- [ ] Low (carried). ADR decision 3 permits a stage-header read that no task does.

## 11. Explicitly out of scope
- [ ] The `devkit-panel` manifest description (`coordination-cleanup`).
- [ ] The owner's one look at the pane on the desktop surface (Workflow follow-up).
- [ ] The Board A extras and the other follow-up lines (Workflow follow-up).

## 12. Mandatory review questions
1. Is the problem objectively defined? Yes.
2. Is the result measurable? Yes.
3. Are error behaviors defined? Yes, except one Low gap (the band's stage on a first failed read).
4. Are edge cases covered? Yes. Each of the three moved cases is still tested.
5. Are dependencies clear? Yes. Each moved case sits in the phase that builds what it needs.
6. Are contracts defined? Yes.
7. Can two developers interpret this differently? Only on the Low in section 4.
8. Are any decisions implicit instead of written? No.
9. Do the tasks fully deliver the intended outcome? Yes.
10. What will be discovered too late if implementation starts now? Nothing material.

## 13. Final conclusion
- Can we start? Yes. Implementation is in phase 1 (task 1.7).
- What must be fixed? Nothing before implementation.
- Main risk if ignored? The band draws an empty stage for the session's change on a first failed read.
