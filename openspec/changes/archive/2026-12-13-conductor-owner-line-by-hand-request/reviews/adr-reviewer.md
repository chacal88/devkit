Verdict: approved
Commit: 4e165144c9375baef3ec2031ff436a33975f457b

## ADR review — conductor-owner-line-by-hand-request

### Findings
- [nit] openspec/changes/conductor-owner-line-by-hand-request/release.md:9 — The release note describes the behaviour as a tick's, and the proposal cites only ADR 0044, but ADR 0054 (`docs/adr/0054-roadmap-run-preopens-sessions.md`, decisions 1, 5 and 9) replaced ticks with item sessions for a typed run and kept ADR 0044 decision 7: an item's session calls the same `request`, so the code conforms and only the wording and citation lag (AC-5's tick run reached the leftover tick path by a hand-edited run file, as proof/setup.md states); fix by naming the item's session and citing ADR 0054 only if release.md is reopened anyway, since an edit stales the plan approval (ADR 0034 decision 2).

ADRs reviewed: ADR 0034 (`docs/adr/0034-release-at-merge.md`), ADR 0036 (`docs/adr/0036-a-change-runs-only-the-tests-its-files-map-to.md`), ADR 0037 (`docs/adr/0037-fast-suite.md`), ADR 0044 (`docs/adr/0044-helper-conductor.md`), ADR 0052 (`docs/adr/0052-lite-plan-approval.md`), ADR 0054 (`docs/adr/0054-roadmap-run-preopens-sessions.md`).

### Conformance
- ADR 0044 decision 7, kept by ADR 0054 decision 9: the five owner-wait gates can now be asked as a request file, so their owner lines can name it.
- ADR 0044 decision 6: `GATE_IDS` is unchanged, so no new gate becomes delegable; a request for one of the five is always a line for the owner.
- ADR 0034: the release is declared in `release.md`, its hash is recorded in `approval.md`, and the diff writes no version, changelog or ADR number.
- ADR 0036 and ADR 0037 decision 5: the direct tier ran at the phase gate and the own-files selection at the evidence gate.
- No open-decisions log was touched, and no ADR needs a superseder.

No test was run in this review.

### Summary
- 1 findings (0 blocking, 0 important, 1 nit) + 0 praise; open: F1; fixed: none; refuted: none
