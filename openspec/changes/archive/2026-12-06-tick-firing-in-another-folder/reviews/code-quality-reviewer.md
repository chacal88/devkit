Verdict: approved
Commit: 8ff108a502ce79353a63d24a9e990e23683faa2c

## Quality review — tick-firing-in-another-folder (round 1)

### Findings
- [praise] plugins/openspec/hooks/tick-gate.mjs:103-119 — The combined condition is split so opt-in is read from the named root, and the mismatch block precedes any run-file read; the session local is hoisted once and reused by both new branches and the old ones.
- [praise] plugins/openspec/hooks/tick-gate.test.mjs (folder-mismatch AC-1..AC-6) — Tests pin each side of the split: opted-in vs not opted-in root, the three prompt forms, no project, another project, linked worktree, symlinked alias, own folder and subfolder, and task-id-unread at home vs elsewhere; the real-hook run in proof/real-hook.txt shows the block and the log line on the real hook.
- [praise] docs/adr/0051-tick-firing-in-another-folder.md — The accepted record names the exact sentences of ADR 0004 and 0044 it amends, leaves both unedited, records the owner's acceptance verbatim, and explains its unnumbered state by ADR 0034.
- [nit] plugins/openspec/hooks/tick-gate.mjs:107-109 — The task-id-unread branch stays silent from another folder while the new branch blocks; the ADR records this asymmetry as neutral, but a roadmap line would give it an owner.

### Summary
- 1 findings (0 blocking, 0 important, 1 nit) + 3 praise; open: F4; fixed: none; refuted: none
