Verdict: approved
Commit: 36c2bc1ac0cbacc6a759ea8794fced5c7892a522

## ADR review — lite-plan-approval-loose-ends

ADRs reviewed: ADR 0052 (`docs/adr/0052-lite-plan-approval.md`), ADR 0016 (`docs/adr/0016-stage-roles-write-their-own-files.md`), ADR 0021 (`docs/adr/0021-a-roadmap-run-opens-every-change-at-its-start.md`), ADR 0011 (`docs/adr/0011-the-change-coordinator-is-the-owners-session.md`)

### Findings
- [nit] `openspec/changes/lite-plan-approval-loose-ends/proposal.md` — ADR 0052 decisions 1-4 are the governing record
  - What is wrong: nothing violates it; the design could cite decision 2 and decision 3 beside the guard test (AC-4) so a reader sees why a stale `Plan:` keeps code open (the guard reads only `Status`; staleness belongs to the loop and checkers).
  - Fix: optional, keep the citation in the proposal's AC-4 line.

Checked, no violation:
- Decision 1 and 6 (flow by version, flows 1 and 2 unchanged): `changeApproval` in `plugins/openspec/hooks/deliver-check.mjs` picks by-plan only when `isLiteApprovalFlow` / `asksLiteApproval` holds, else by readiness. This is the same selection as before at the four sites, so a flow 1 or 2 lite change and other scripts are read as before. The schema bump to `version: 3` in `plugins/openspec/schemas/devkit-lite/schema.yaml` and `openspec/schemas/devkit-lite/schema.yaml` matches the flow's version, adds no stage and edits no `flow.json`.
- Decision 2 (guard): the diff leaves `liteApprovalViolation` in `plugins/openspec/hooks/guard.mjs` untouched. The new `guard.test.mjs` test pins existing behaviour and is consistent with decision 2 (closed until the approval is recorded) and decision 3 (staleness is read by the loop and checkers).
- Decision 3 and 4 (`record-approval`, loop, CompozyOS): `record-approval` still writes `Plan:` and no `Readiness:` line on the by-plan path, through the helper. The new `change-loop-compozy.test.mjs` test covers the ask path for the short script, as decision 4 asks.
- ADR 0016 decision 2 and ADR 0021: the by-flow-version reading is kept; the change adds no role limit.
- ADR 0011 (fail-open): `changeApproval` adds no new throwing path. The `askedOnly` branch returns null when the flow declares neither a readiness nor the short script's approval, as `collectState` did.
- No ADR is accepted, edited or superseded; no open decision is touched.

### Summary
- 1 finding (0 blocking, 0 important, 1 nit)
