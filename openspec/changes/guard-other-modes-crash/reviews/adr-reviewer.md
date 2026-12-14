Verdict: approved
Commit: 35ba5682d5de713d40d6704a012c7a45dd7af411

## ADR review — guard-other-modes-crash

### Findings
- [nit] docs/adr/guard-edit-agent-crash-fails-closed.md:4 — The `Accepted by:` line points to approval.md with no commit, and that file now holds a later re-approval's words; the words that accepted the record (`C 1, A 1, B 1`) are at commit 1151cd3c, attempt 1. Fix: name that commit and attempt, as `docs/adr/0052-lite-plan-approval.md` does (the edit is outside openspec/, so weigh it against staling the evidence).
- [nit] docs/adr/guard-edit-agent-crash-fails-closed.md:94 — The consequence that a project that did not adopt devkit sees no change is wider than decision 7 of the same record, which says an `edit` crash in a devkit session blocks a write into a project that did not adopt devkit. Fix: narrow the sentence to sessions whose own project did not adopt devkit.

ADRs reviewed: ADR [guard-edit-agent-crash-fails-closed] (`docs/adr/guard-edit-agent-crash-fails-closed.md`), ADR 0058 (`docs/adr/0058-guard-bash-crash-fails-closed.md`), ADR 0004 (`docs/adr/0004-devkit-per-project.md`), ADR 0011 (`docs/adr/0011-the-change-coordinator-is-the-owners-session.md`), ADR 0052 (`docs/adr/0052-lite-plan-approval.md`), ADR 0034 (`docs/adr/0034-release-at-merge.md`), ADR 0036 (`docs/adr/0036-a-change-runs-only-the-tests-its-files-map-to.md`), ADR 0046 (`docs/adr/0046-train-head-gate.md`)

No locked ADR is violated, no superseder is needed, and no open decision is touched.

### Conformance checked
- Crash rule: `edit` and `agent` go through the same dispatch and `crashExit` as `bash` (ADR 0058 and the new record, decisions 1 to 4). `DEVKIT_BYPASS` still exits first. `ask` is unchanged (decision 5). `guardEdit` is synchronous, so the new `process.exit` after it cuts no pending lock.
- Fail-open reads of ADR 0011: the catches inside `lock` and `siblingApprovalViolation` are untouched.
- Opt-in (ADR 0004): a crash in a session whose project did not opt in still exits 1; the other new readers run only where the guard already judged.
- Sibling archive exemption: no ADR declares the sibling rule, and ADR 0052 decision 2, which closes product code on the change's own unapproved plan, is not touched.
- Release (ADR 0034): the diff bumps no version and numbers no ADR; `release.md` is present and its hash matches the approval's `Release note` line; the record is unnumbered and cited `ADR [<slug>]`, accepted before its delivery.
- Tests and proof (ADR 0036, ADR 0046): no test file is added; the own-files gate and the `train head` row are recorded in `evidence.md`, and the base they name is the current merge base.

### Summary
- 2 findings (0 blocking, 0 important, 2 nit) + 0 praise; open: F1, F2; fixed: none; refuted: none
