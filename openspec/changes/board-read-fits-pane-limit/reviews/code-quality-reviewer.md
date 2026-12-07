Verdict: approved
Commit: 075bd01127274d452d16f697f89989ec91d7e2b1

## Quality review — board-read-fits-pane-limit (round 1)

### Findings
- [praise] plugins/openspec/hooks/merge-setup.mjs:37-51,81-91 — Memo is fail-closed: allowlist of read shapes, only exit 0 remembered, unknown opts or non-string input skip the key, scope restored in finally; outside a scope the runner is unchanged.
- [praise] plugins/openspec/hooks/roadmap-loop.mjs:2879 — Scope opened by a two-line change at the --board dispatch only; injected gh stays unwrapped so OFFLINE_GH identity checks and status/next are untouched (AC-5 pinned by B tests).
- [praise] openspec/changes/board-read-fits-pane-limit/proof/board-timing.md — AC-4 backed by real alternating before/after runs with load recorded, gh call counts 93 to 40 and byte-identical board JSON, not only green tests.
- [nit] plugins/openspec/hooks/merge-setup.mjs:73 — readOnceOpen is exported but no production code calls it; only tests do. Harmless, but drop it or note it is test-facing.

### Summary
- 1 findings (0 blocking, 0 important, 1 nit) + 3 praise; open: F4; fixed: none; refuted: none
