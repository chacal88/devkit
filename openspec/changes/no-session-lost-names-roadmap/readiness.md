<!-- devkit-stage readiness result=passed attempt=4 commit=4f93585c7d7c400656aa4db63368978b61fe2174 -->
# Readiness review: no-session-lost-names-roadmap

## 1. Decision
- Status: APPROVED
- Confidence: medium
- Ready to implement: yes

Fourth round, on the plan as revised after the merge of `origin/main` `b3470f61`, at `4f93585c`. Phases 1 to 3 are committed; the question is whether the plan is true of the merged code and whether task 4 onward can be run without a question. `openspec validate no-session-lost-names-roadmap --type change --strict` passes, with one INFO (the archive-order point of section 10). `python3 scripts/check.py` passes. `openspec/config.yaml` `rules.readiness` is met (written by the reviewer only).

Limit of this review: no test file and no gate was run (the caller's restriction: a gate is running on this machine), so nothing is said about the merged tree being green; 4.7 decides that.

Note for the conducting session: `approval.md` records the plan digest of the plan before this revision. This review does not renew the owner's approval.

## 2. Scope validation
Classification: correct

Ten acceptance criteria for six absorbed roadmap lines and the change's own; non-goals explicit. The revision adds no scope: the only behavior that moved is the stopping row of a run with a task an earlier version left, which follows from `tick-leftover-code-removal`.

## 3. Proposal review
No findings. The statement that the `roadmap-coordination` and `change-state` deltas start from `tick-leftover-code-removal`'s texts was re-derived requirement by requirement: against those texts the deltas differ only by this change's own sentences and scenarios. The `roadmap-conductor` delta differs from the main spec only by this change's own, and `tick-leftover-code-removal`'s conductor delta modifies none of its three requirements. `change-coordination` adds a new requirement only.

## 4. Design review
No open findings. Claims checked on the merged code:
- `roadmap-loop.mjs:641` `roadmapCommandOf(name, round = null)`; `:650-655` the `ready` branch of `stateRow` reads `stopping` from `f.run`, names no tick and reads no task.
- `roadmap-loop.mjs:956-979` the `afterClaimRead` seam and its one caller.
- `roadmap-loop.mjs:1531-1557` `runCmd`'s callback: a `stop` returns before the round lines, the round is set or removed per queue id, and the pruning loop holds `titles`; `:1584` `legacyStop` writes only `stopping`; `:1701` the lost line's command.
- `run-file.mjs:267` the round read back; `change-loop.mjs:2484` the index rule; `change-loop.mjs:349`, `:407`, `:694`, `:752` the four texts.
- `conductCmd` on the merged code (`unsent-order-redo`): a stopping run still returns before orders and wake-ups (`roadmap-loop.mjs:1808`), so cases 6 and 9 of 4.3 hold.

## 5. Specs review
No findings.

## 6. Tasks review
No blocking findings. Re-run on the merged tree: 4.1 (changed paths as listed; 7 added lines in `scripts/test-map.json`; `test-slots.mjs` unchanged; no hunk inside `testRunCmd`), 4.2 (0 and 0), and the counts of 1.3, 1.4 and 2.1 (`sessions T-43` 13, 10 on the base; `lost-names` 19 after N24). H-13's pattern still selects 26 tests; the three other tests that write a marked title near an `M` or a machine name use the fixed machine `box-a`. The test names H-11 and H-12 cite still exist.

Ordering rules, each with a combined real-run case in 4.3: the last typed run over an earlier round (case 5), a stop keeps the round (case 8), no session over stopping (case 6, row of `c`), stopping over a live session (case 6, row of `b`), stopping over a leftover task (case 7), the early return over a due repeat (case 9).

Every AC has a task and a way to be verified; 4.3, 4.5, 4.6 and 4.7 are executable as written.

## 7. Omission detection
No findings.

## 8. Execution risks (top 5 failures)
1. Cause: `tick-leftover-code-removal` is not archived when this change is. Impact: `openspec archive` refuses the `roadmap-coordination` delta ("MODIFIED failed ... not found"). Prevention: archive that change first, as the proposal assumes (section 10).
2. Cause: the merged tree was not tested when the plan was revised. Impact: a red evidence gate from a rule of the base joined with this change. Prevention: 4.7 runs after the last merge.
3. Cause: a scratch change of 4.3 that the loop cannot read gets no order and no claim since `unsent-order-redo`. Impact: cases 6, 8 and 9 do not set up. Prevention: make each scratch change readable; `conduct` prints a `roadmap-blocked` line naming the unreadable one.
4. Cause: the base advances between 4.1 and 4.4. Impact: `git diff origin/main` in 4.1 lists files of the base and reads as a failed check. Prevention: compare with `origin/main...HEAD`, or run 4.1 before fetching.
5. Cause: the long-name proof was taken before the merge (`9d61ccf0`), and the merge edited four of the five title test files. Impact: AC-9 proven on an older tree. Prevention: the merge changed no title line of this machine's name (checked in the diff); repeat 3.4 if a later merge does.

## 9. Mandatory fixes before implementation
None.

## 10. Optional improvements (within scope)
- [ ] Low, `tasks.md` `## Workflow follow-up`: name the precondition the proposal states, that `tick-leftover-code-removal` is archived before this change is. An edit of `tasks.md` moves the plan digest, so make it only before the new approval.
- [ ] Low, `tasks.md` 3.4: after the merge, a second long-name run would tie the AC-9 proof to the delivered tree.

## 11. Explicitly out of scope
- [ ] The other messages that say the bare `/devkit roadmap`, and the number of places across a re-typed command (`proposal.md`, non-goals).
- [ ] `testRunCmd` and `test-slots.mjs`.

## 12. Mandatory review questions
1. Is the problem objectively defined? Yes (`proposal.md`, Why).
2. Is the result measurable? Yes: literal texts, counts and named tests per AC.
3. Are error behaviors defined? Yes: invalid round dropped, ignored `lost`, locked run file, unreadable change.
4. Are edge cases covered? Yes (H-12).
5. Are dependencies clear? Yes; the archive order is stated in the proposal.
6. Are contracts defined? Yes: the item record's `round`, the message keys, the command form.
7. Can two developers interpret this differently? Not on what remains (checks, real run, gates).
8. Are any decisions implicit instead of written? None found. The AC-4 open case is written as an inherited reading for the plan approval.
9. Do the tasks fully deliver the intended outcome? Yes.
10. What will be discovered too late if implementation starts now? Only a test of the merged tree that is red, which 4.7 shows before the pull request.

## 13. Final conclusion
- Can we start? Yes, at task 4.1, once the revised plan has its approval.
- What must be fixed? Nothing is mandatory.
- Main risk if ignored? Archiving this change before `tick-leftover-code-removal`, which `openspec archive` would refuse.
