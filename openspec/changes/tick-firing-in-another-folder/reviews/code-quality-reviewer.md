Verdict: approved
Commit: 3682eeff85f4ca30fb0c3e69d9ff879189ce8456

## Quality review — tick-firing-in-another-folder (round 1)

### Findings
- [praise] plugins/openspec/hooks/tick-gate.mjs:114-119 — The one combined condition is split so opt-in is read from the named root, not the session folder; the mismatch check sits before any run-file read, so a ready run cannot let a misplaced firing through.
- [praise] plugins/openspec/hooks/tick-gate.test.mjs (folder-mismatch AC-1..AC-6) — Tests pin each side of the split: opted-in vs not opted-in root, all three prompt forms (envelope, real firing, stored), cwd no-project, another project of either schema, linked worktree, root's own folder and a subfolder, and the unread-task-id branch at home vs elsewhere. Log line is asserted too.
- [praise] docs/adr/tick-firing-in-another-folder.md — The record names the two accepted ADR sentences it amends, leaves them unedited, and states its exceptions, rejected alternatives and review trigger; it answers the earlier F1/F2 without superseding anything.
- [nit] plugins/openspec/hooks/tick-gate.mjs:114 — The task-id-unread branch stays silent from another folder while the new branch blocks. The ADR records this as neutral and defers it; consider a roadmap line so the asymmetry has an owner.

### Summary
- 1 findings (0 blocking, 0 important, 1 nit) + 3 praise; open: F4; fixed: none; refuted: none
