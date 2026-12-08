Verdict: approved
Commit: 8728f535e67729b0f42d02aa8fe8176ef7feaed2

## Coverage analysis — grill-answer-closes-requirements-header

### Findings
- [nit] plugins/openspec/hooks/change-loop.mjs recordAnswer (writeFileSync before updateRunRecord) — Header is closed on disk before the run record is written; if updateRunRecord fails, requirements.md stays passed with no recorded answer. No test pins the order or the file-absent (unreadable requirements.md) refusal path; T4 covers only headerless/malformed/failed/not-applicable.
- [praise] change-loop-compozy-record.test.mjs T1-T6 — Seam covered end to end through main: T1 asserts line 1, same attempt, HEAD sha, rest byte-for-byte, recorded answer and the next/view leaving the grill; T2 guards no-flag; T3 passed header; T4 refusals with nothing written; T5 CRLF/single-line/other-stage; T6 gate refusal and USAGE.

In-scope surfaces: plugins/openspec/hooks (change-loop.mjs), plugins/core skill doc.
Blocking gaps (8-10 without a plan): 0
Seams checked: --close flag parse via changeOptions -> recordAnswer: caught by T1/T6; closeRequirementsHeader rewrite: caught by T1/T5; headOf(root) commit value: caught by T1 (compares git rev-parse HEAD); view leaves grill after close: caught by T1; no-flag write: caught by T2; non-grill gate refusal: caught by T6; USAGE text: T6 (mutation runs: 0)

### Well covered
- Close semantics, passed keep, every refusal, usage error: T1-T6.
- SKILL.md one-line instruction is prose, not testable; acceptable.

### Summary
- 1 findings (0 blocking, 0 important, 1 nit) + 1 praise; open: F1; fixed: none; refuted: none
