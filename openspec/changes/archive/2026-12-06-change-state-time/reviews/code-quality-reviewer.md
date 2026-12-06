Verdict: approved
Commit: 277fece775f43fedf9622510409ba65da7656448

## Quality review — change-state-time (round 1)

### Findings
- [praise] plugins/openspec/hooks/change-loop.mjs:998 — sinceOf is a pure, exported normaliser (Date.parse to ISO, else null), so no time is invented and changeState stays clock-free.
- [praise] plugins/openspec/hooks/roadmap-loop.mjs:2527 — Every writer of run.declared (reply, name-invalid, base-only) stamps `at`, and S11 deliberately leaves since null with a comment saying why.
- [nit] plugins/panel/hooks/roadmap-panel.ts:49 — A since in the future (clock skew) gives a negative elapsed and reads as 'now'; acceptable, but undocumented.

### Summary
- 1 findings (0 blocking, 0 important, 1 nit) + 2 praise; open: F3; fixed: none; refuted: none
