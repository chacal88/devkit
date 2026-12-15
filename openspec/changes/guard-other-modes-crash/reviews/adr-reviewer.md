Verdict: approved
Commit: 57a7c0a65c138539a2c40fec97324181efe87bab

## ADR review — guard-other-modes-crash

### Findings
- [nit] docs/adr/guard-edit-agent-crash-fails-closed.md:4 — The `Accepted by:` line points to approval.md with no commit, and that file now holds a later re-approval's words (attempt 6); name the commit and attempt that accepted the record (1151cd3c, attempt 1).
- [nit] docs/adr/guard-edit-agent-crash-fails-closed.md:94 — The consequence that a project that did not adopt devkit sees no change is wider than decision 7 (an edit crash in a devkit session blocks a write into a project that did not adopt devkit); narrow it to sessions whose own project did not adopt devkit.

ADRs reviewed: ADR [guard-edit-agent-crash-fails-closed] (`docs/adr/guard-edit-agent-crash-fails-closed.md`), ADR 0058 (`docs/adr/0058-guard-bash-crash-fails-closed.md`), ADR 0004 (`docs/adr/0004-devkit-per-project.md`), ADR 0011 (`docs/adr/0011-the-change-coordinator-is-the-owners-session.md`), ADR 0052 (`docs/adr/0052-lite-plan-approval.md`), ADR 0034 (`docs/adr/0034-release-at-merge.md`).

Re-review of round 1 (range 35ba5682..HEAD). The round changed `plugins/openspec/hooks/guard.mjs` (each command after a pipe or an ampersand read on its own, the base's reading kept as a floor when the reader is not sure, `gh pr merge` judged on every merge in an unsure command), its tests, `scripts/test-map.json`, `CLAUDE.md`, `CONTRIBUTING.md`, `docs/openspec-flow.md` and the change's specs. It did not touch the ADR record, so both round-1 nits stay open as they stood.

No locked ADR is violated, no superseder is needed and no open decision is touched. The crash rule of ADR 0058 and the new record is unchanged by the round; the new readers only widen what the shell-write and merge guards judge, never narrow it. ADR 0034 (release at merge) is served: the merge rule judges more merges, not fewer, and no version is bumped or ADR numbered. ADR 0052 decision 2 is not touched. No ADR declares the shell-write destination or the `gh pr merge` reading rules, so the change set sits in specs, not in a locked decision.

### Summary
- 2 findings (0 blocking, 0 important, 2 nit) + 0 praise; open: F1, F2; fixed: none; refuted: none
