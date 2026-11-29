Verdict: approved
Commit: 093315054d8b791a3d0ecda8872dfe015d461825

## ADR review — helper-conductor, task 7.20a (ADR 0041 revision, design D-38)

ADRs reviewed: ADR 0002 (`docs/adr/0002-merge-without-the-owner-opt-in.md`), ADR 0003 (`docs/adr/0003-auto-merge-the-archive-pr.md`), ADR 0016, ADR 0021 (`docs/adr/0021-a-roadmap-run-opens-every-change-at-its-start.md`), ADR 0022 (`docs/adr/0022-reviewed-changes-leave-on-a-delivery-train.md`) decisions 9-11, ADR 0041 (`docs/adr/0041-helper-conductor.md`) decisions 4, 6, 12 and its Amends list.

### Findings
- [nit] docs/adr/0041-helper-conductor.md, the ADR 0022 decision 9 bullet of Amends (the line holding the merge text) — a very long unwrapped line breaks the wrapping of the bullet; wrap it.
- [nit] docs/adr/0041-helper-conductor.md, Status — the record returns to `proposed` while `openspec/changes/helper-conductor/approval.md` still reads as the earlier approval; the Revised line says the approval is recorded again, so make sure the plan approval is re-recorded before merge (ADR 0041's own rule).

Checks that passed:
- No accepted record is edited: `git diff 913fb492` over ADR 0002, 0003 and 0022 is empty. The amendment of ADR 0022 decision 9 is stated in ADR 0041's Amends list, and ADR 0022's header already says "Amended by ADR 0041".
- (a) Direct merge: consistent with ADR 0022 decision 10 (`--merge`), decision 11 (ruleset and strict rule still gate it; `--match-head-commit` pins the head) and decision 9 (anything not CLEAN keeps auto-merge and the wait). ADR 0002's rejected alternative "the skill merges directly" is distinguished with reason (GitHub's ruleset is the gate, a moved head is refused). ADR 0002's Decision and ADR 0003 for a change's own PR and for a non-train archive PR stay unchanged. Bounds (train's own PR only, CLEAN only, no --admin, no force, record in the merge body, train file unedited) agree across ADR 0041 (Amends, decision 12, Consequences, review trigger, Alternatives) and design D-38 bounds 1-5.
- (b) Decision 12: replaces only the train claim's stale rule; the change claim keeps two hours; takeover needs no departure lock and no @train ledger entry, and re-driving starts no second departure. The stop-refusal and heartbeat parts match D-38 rule 3. No other ADR fixes the train claim's stale bound.
- (c) Decision 6: the exception is narrow (retro.md findings and proposals, result=pending, only for the change whose live claim the tick holds). It keeps ADR 0021's rule that retro answers stay the owner's or a delegation the owner wrote, and it does not conflict with ADR 0003's retro-then-answers flow.
- No open decision is touched and no REQUIRES SUPERSEDER case arises.

### Summary
- 2 findings (0 blocking, 0 important, 2 nit)
