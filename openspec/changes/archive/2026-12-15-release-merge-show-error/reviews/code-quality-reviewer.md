Verdict: approved
Commit: f1be269af7498df2e875088e45800c0df1c33a1d

## Quality review — release-merge-show-error (round 1)

### Findings
- [praise] plugins/openspec/hooks/release-merge.mjs:224 — Minimal one-condition fix (`&& !r.error`) matching the roadmap line, with the comment updated to state the new rule; no other behaviour changes.
- [praise] plugins/openspec/hooks/release-merge.test.mjs:1900 — Injected runner via useGit makes the ENOBUFS case deterministic on fake and real git; tests name invariant, layer and suite, and cover both sides (error and non-zero status) with the error test red at the base.
- [nit] plugins/openspec/hooks/release-merge.test.mjs:1912 — The AC-2 test is labelled with a status-0 case already green at the base; it pins existing behaviour, which is fine, but is only covered through assignBlocking, not other show callers.

### Summary
- 1 findings (0 blocking, 0 important, 1 nit) + 2 praise; open: F3; fixed: none; refuted: none
