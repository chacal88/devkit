Verdict: approved
Commit: d2364ccb6cc4a90e5dc56e1445d93731605eaa97

## Coverage analysis — multi-roadmaps (origin/main...HEAD)

### Findings
- [nit] plugins/openspec/hooks/guard.test.mjs (D-13/D-14 text pins) — Tests pin exact long literal sentences of SKILL.md, config.yaml and the flow page; a legitimate reword turns them red with no behaviour change.
- [nit] plugins/openspec/hooks/roadmap-named.test.mjs:663 — DEFAULT_RUN_FILE is a hand-written JSON literal of the run-file schema; it can drift from emptyRun() silently.

In-scope surfaces: plugins/openspec/hooks suite (guard, roadmap-loop, run-file, change-loop, conduct-check, deliver-check, status-line), skill/config/doc text pins, scripts/test-map.json.
Blocking gaps (8-10 without a plan): 0
Seams checked (read only, 0 mutation runs): runFileOfChange selection and its change-loop callsites; roadmap-loop runFilePath callsites; run line to roadmapRunOf to stop hook; hand-off and subagent-stop isolation; status-line coordinates; qualified after tokens in conduct-check; tick-roadmap, archive record and train join in deliver-check; duplicate-id blocking (AC-9). All map to named tests in roadmap-named.test.mjs. The cross-process flow is covered by proof/live-session.txt and proof/verify-runs.txt, not by unit tests.

### Well covered
- Naming and parsing (isRoadmapName, roadmapPath, isRoadmapFile, roundLabelOf): table tests with accepted and refused names.
- listRoadmaps and listRoadmapsAt: invalid, unreadable, empty, no folder, no default, committed revision versus working tree.
- Lock isolation (D-3): alpha lock independent of a held default lock, and the default lock still blocks the default.
- Round and count selection (AC-3) and stop isolation (AC-4).
- Negative paths: unknown roadmap or round, malformed label, a roadmap with no round labels, and an invalid-name run file ignored.
- Fewest-open machine choice (AC-6), with otherOpen present and absent.
- Status output (AC-7, AC-14), including today's board when no named file exists.
