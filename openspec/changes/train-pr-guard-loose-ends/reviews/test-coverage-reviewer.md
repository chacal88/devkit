Verdict: approved
Commit: 3525965fc5571e734e318b29a55b2c7d4df94e97

## Coverage analysis — train-pr-guard-loose-ends (round 1)

In-scope surfaces: plugins/openspec/hooks (guard.mjs bash dispatch, trainRecordProblem), roadmap-conductor spec delta
Blocking gaps (8-10 without a plan): 0
Seams checked (read only, no test run, no mutation run; proof/ outputs read): 
- commonDirOf null -> absent message -> block exit 2: caught by the new test "a project folder with no readable .git is refused naming the record" (asserts commonDirOf(root)===null, exit 2, the exact absent message, no several-changes text). Green at proof/guard-test-real.txt:211. Dropping the `if (common === null) return absent` line sends gitRead on a bogus dir; the catch returns the same `absent`, so that line is only partly pinned (see nit).
- dispatch awaits guardBash then exits (exit 2 via block, exit 0 on allow): caught by the three existing train-pr tests (deny: absent record; deny: guard.mjs alone without deliver-check; allow: valid record) plus the new rejection test.
- rejection while judging -> not exit 0: caught by "a rejection while judging the train's record does not exit 0" (stub deliver-check.mjs throws; asserts status is neither 0 nor 2 and stderr has the error). A `.catch(() => {})` or a swallowed rejection in the dispatch turns it red.
- AC-3 spec scenario "The record reader cannot be loaded": the behavior is already pinned by the unedited test at guard.test.mjs ("could not be loaded beside guard.mjs ("); the scenario text matches the code message.

### Findings
- [nit] the awaited dispatch itself is not pinned: reverting the line to `guardBash(readStdin())` leaves every test green. Node exits 1 on an unhandled rejection with or without the await, so the new rejection test passes on both sides of the change. It guards against a later swallow, not against the revert. The change is behavior-neutral by its own plan, so no 8-10 gap; the fact is worth a line in the test comment so nobody reads it as a proof of the await.
- [nit] the commonDirOf null test cannot tell the `common === null` guard from the `gitRead` catch, because both return `absent`. It does cover the plan's AC-1 literally. Only the other null paths (a `.git` file with a gitdir pointer to a missing folder, a `.git` file with no pointer) have no test; trivial, inherited.
- [nit] the rejection test asserts only `status != 0 && != 2` and the message text. Exit 1 is today's Node default, so it depends on the runtime's unhandled-rejection mode; a runner started with `--unhandled-rejections=warn` would turn it red, which is the right direction.

### Well covered
- Absent record refusal for a root outside any git repository (AC-1): exact message asserted, and the several-changes text excluded.
- Fail-closed on a throwing record reader (AC-2): real subprocess with a stub sibling, asserting exit status and stderr.
- Existing deny and allow paths of train pr stay green as the regression net for the dispatch change.
