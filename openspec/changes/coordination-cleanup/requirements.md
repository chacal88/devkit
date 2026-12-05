<!-- devkit-stage requirements result=pending attempt=1 commit=none -->
# Requirements

## Request

> coordination-cleanup (after: coordination-panels, compozy-driver) — remove what the new coordination replaced: the old next-step scripts, the child-session code and the old panel, and finish the documentation (D-11) Carried from coordination-panels' archive (2026-11-30): the description of `devkit-panel` in `plugins/panel/.claude-plugin/plugin.json` and `.claude-plugin/marketplace.json` still names buttons that fill the prompt, and the panels are read-only now: rewrite it here (coordination-panels edited no manifest so that its pull request could ride the train). In the panel pack, `grammar.ts` stays, or its two expressions `SECTION_RE` and `TASK_RE` with their parity check, because `phases.ts` reads them; `lines.ts` and `look.ts` hold the helpers the old files re-export; `pane.tsx`, `commands.ts`, `conducted.ts`, `report.test.tsx` and the old fixtures go with the old pane.

## Assumptions

<!-- Each confirmed by the owner. Literal paths, fields, names. -->
- 

## Acceptance criteria

<!-- Stable ids, observable and testable. -->
- AC-1: 

## Out of scope

- 
