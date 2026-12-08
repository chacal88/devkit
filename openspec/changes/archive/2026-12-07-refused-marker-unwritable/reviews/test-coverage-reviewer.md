Verdict: approved
Commit: f4335128e4bacec3b2c07d98c312d7cbdd892309

## Coverage analysis — refused-marker-unwritable (stale-only re-check, 9bec0395..HEAD)

### Findings
- [nit] plugins/openspec/hooks/deliver-check.mjs refusedCommits (combined rev-parse) — Shared rev-parse for --git-common-dir and --show-toplevel: a failing --show-toplevel (bare repo) drops the common-dir marker too; no test pins it. Still open; tasks.md sends it to a follow-up roadmap line.

In-scope surfaces: docs/adr (one header line), openspec change files. No file under plugins/ or scripts/ changed since 9bec0395.
Blocking gaps (8-10 without a plan): 0
Seams checked: none new; the seams of the previous round (agent command to marker path T9, marker folder to checker T1-T8, agent text T12/T13) are untouched by the diff (mutation runs: 0).

### Well covered
- The ADR 0017 header line is a docs-only change; the previous round's pins (T11 ADR amendment, T13 digest) are unaffected since no code or test changed.

### Summary
- 1 findings (0 blocking, 0 important, 1 nit) + 0 praise; open: F1; fixed: none; refuted: none
