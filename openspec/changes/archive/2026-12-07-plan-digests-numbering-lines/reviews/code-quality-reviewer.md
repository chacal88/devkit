Verdict: approved
Commit: d36fc6479393e83b921e6fed79ba0b4bba53e319

## Quality review — plan-digests-numbering-lines (round 1)

### Findings
- [nit] plugins/openspec/hooks/release-note.test.mjs:369-378 — F4 is named "a git error" but copies the repo without `.git`, so `changeRoot` is null and the readers never reach a failing git call (the `catch` arms of blobAt, committedAt and planBaseline). It pins "no repository", not "git fails mid-read" · fix: also point one reader at a corrupt `.git` (or an unknown `since` revision) so a catch arm is exercised.
- [nit] plugins/openspec/hooks/deliver-check.mjs:3121-3125, 3130-3139 — coveredPlan and coveredReadiness each run several git processes whenever the recorded value differs from the files (every call of planRevision and approvalState while a plan is genuinely changed). Bounded and only on mismatch, so no gate; worth a memo only if these readers show up on a hot hook path.
- [praise] plugins/openspec/hooks/deliver-check.mjs:3255-3258 — numberingOnly reuses citationLinesNumbered (the one rule the step itself uses to judge numbering) instead of a second matcher, and digestPlan applies it per entry, so a real edit in one file cannot hide behind a numbering-only file (R5-R7 pin it).
- [praise] plugins/openspec/hooks/deliver-check.mjs:3182-3196 — committedAt is extracted from planRevisedSince and shared by the three readers; every git failure, uncommitted or changed approval.md, and missing root degrade to the files as they are with no throw (F1-F3). `planDigest(dir)` default call is unchanged.
- [praise] plugins/openspec/hooks/release-note.test.mjs:223-245 — the test block states its invariant, layer and suite, and labels which cases fail on the old one-sided mask (R1-R3) versus guards that hold before and after (R4-R7, F1-F4), as the project's test rule asks.

### Summary
- 5 findings (0 blocking, 0 important, 2 nit) + 3 praise; open: none. Reviewed the deliver-check.mjs and release-note.test.mjs diff, cross-read against evidence.md (gate rows carry `selected` and `suite:` lines; scope row confirms no test-map edit, which is right as no file is added or moved). Run no test suite, per the instruction; read the logic for correctness and edges (null baseline, new or deleted file, tasks.md checkbox reading on both sides, uncommitted approval) and found no defect.
