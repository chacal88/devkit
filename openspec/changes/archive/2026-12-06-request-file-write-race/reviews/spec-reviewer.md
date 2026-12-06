Verdict: approved
Commit: 6f9db46baabbfaeb08152d2f952b143388bfbcf2

## Spec review — request-file-write-race

### Findings
- [nit] plugins/openspec/hooks/request-file.test.mjs:236-240 — The race barrier child spins on existsSync(theirs) with no ceiling; if the sibling child dies before writing its ready file, the survivor spins until the test timeout. Correctness does not depend on timing; only a failure mode.

In-scope specs: openspec/changes/request-file-write-race/requirements.md (AC-1 to AC-6; the change has no spec delta and openspec/specs has no request-file capability), proposal.md, tasks.md H-2 and H-4.

### Coverage
| Requirement | Status |
|-------------|--------|
| AC-1 same gate, two processes keep both (T1, T6, T7) | covered |
| AC-2 different gates never share a number (T2, claim shared across gates) | covered |
| AC-3 listRequests and writeAnswer ignore claims (T3) | covered |
| AC-4 dead claim only skips its number (T4, T9) | covered |
| AC-5 next number above requests and claims (T5, nextNumber) | covered |
| AC-6 non-EEXIST thrown as before (T8, T9, createExclusive) | covered |

Timing judgement: the two-process race tests use a ready-file barrier (each child writes its file, waits for the other's), not a start instant, so the overlap does not depend on process start speed under load. The assertions (numbers 1 and 2, no lost draft) hold whatever the interleaving, since the exclusive creates make them deterministic. The EEXIST and EIO branches are driven by a deterministic fs.writeFileSync wrapper, with no timing. The older answer-race test keeps its 400 ms start instant, unchanged and out of scope.

Scope: the diff touches request-file.mjs and its test and adds change files. The claim file, the nextNumber scan and the createExclusive helper all derive from the Assumptions and AC-1 to AC-6. The existing listing test edit (.1.claim and .2.claim in the folder) follows from the claim design. No scope creep, no gaps.

### Summary
- 1 findings (0 blocking, 0 important, 1 nit) + 0 praise; open: F1; fixed: none; refuted: none
