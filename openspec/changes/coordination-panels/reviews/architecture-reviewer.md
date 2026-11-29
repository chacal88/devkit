Verdict: approved
Commit: d103352e6ff7ae8207d4d9e10e0264921a6efd3e

## Architecture review — coordination-panels (round 1)

### Findings
- [nit] plugins/panel/hooks/change-panel.ts:14 — Shared panel helpers live in sibling screen modules: change-panel imports errorLine/footerLine from roadmap-panel and deliveryWord from help-panel; band imports statesOf from roadmap-panel; stage-detail and document-screen import docLabel/titleParts/flowStageOf from change-panel. A flow needs hops across screens (low locality); a small shared home (lines.ts exists) would fit.
- [nit] plugins/panel/hooks/phases.ts:5 — New live code (phases.ts, project.ts) imports SECTION_RE, TASK_RE and isChangeId from grammar.ts, a file coordination-cleanup is to delete. The hand-off is written (tasks.md 615) but the roadmap line of coordination-cleanup (openspec/roadmaps/coordinator.md:4) does not say grammar.ts must stay; a cleanup that deletes the old files as listed would break the new pane.
- [nit] plugins/panel/types/index.d.ts:1 — PanelsState, PanelsFlow and PanelsBoard re-declare the shape of outputs the openspec pack prints (the JSON board, the state entry, flow-check --json). ADR 0042 accepts this, versions the outputs and names the review trigger; no shared contract home exists in this repo, so it is context only.
- [praise] plugins/openspec/hooks/change-loop.mjs:2121 — One owner for the state entry: stateEntryOf and stateFactsOf are built once and used by both the state command and the JSON board rows; one classifier (boardPlaces) feeds the text and the JSON board; flow-check adds titleText/reasonText beside unchanged title/reason, so existing consumers stay compatible; helpers moved out of the old pane files by cut (re-exported), not copy.

Analyzed: owners (state entry in change-loop stateEntryOf/stateFactsOf; board classification in roadmap-loop boardPlaces; stage results in flow-check; pane reads only through the command boundary and the change's own files); boundaries (panel pack to openspec pack through three JSON commands with version, ADR 0042 amending 0017 decision 1; old pane files kept on purpose, register.tsx imports none of them); contract consumers enumerated (status --board is new; state command output unchanged; flow-check --json gains fields only, English title/reason intact; text board built by the same boardPlaces; panel types mirror the three outputs); deletion tests (lines.ts passes: holds the cut helpers the old files re-export; look.ts passes: same; phases.ts passes: fence-aware tasks parser mirroring deliver-check; reads.ts passes: owns the process cap and time limits; band.tsx, help-panel.ts, document-screen.ts are small but each is one screen of the approved mock and their callers would grow, so they pass; none judged shallow enough to reject).

Structural decisions (new JSON contract between packs, new read exceptions to ADR 0017) are recorded in ADR 0042, number given by hand with the exception written. No blocking or important finding; the suite and checks were read from proof files, not re-run.

### Summary
- 3 findings (0 blocking, 0 important, 3 nit) + 1 praise; open: F1, F2, F3; fixed: none; refuted: none
