Verdict: approved
Commit: d103352e6ff7ae8207d4d9e10e0264921a6efd3e

## Quality review — coordination-panels (round 1)

### Findings
- [praise] plugins/openspec/hooks/roadmap-loop.mjs:49 (boardPlaces), change-loop.mjs stateEntryOf/stateFactsOf — One placing of the board feeds both the text rows and the JSON board, and the state entry/facts lookup is one exported helper used by the state command and the board: no second copy of the mechanism.
- [praise] plugins/panel/hooks/reads.ts:44 (slotsOf), register.tsx:117 (readOnce) — A single 4-process cap shared by every read of a refresh, one read at a time via inFlight, last good state kept per id, rate-limit pause: bounded and failure-tolerant; the one @ts-ignore (register.tsx:404) carries its reason.
- [nit] plugins/panel/hooks/register.tsx:253-263 — pressed() fires void openDetail/showChange/openDocument/openStage/closeDetail with no catch; a rejecting $.ui.open or $.fs call becomes an unhandled rejection with no diagnosable line. Suggest a shared .catch that does nothing visible but cannot escape.
- [nit] plugins/panel/hooks/register.tsx:205-227 — openPane's void readNow($, lang, true) returns an already running read when one is in flight (close then reopen during a read), so the opening branch read is skipped and the panel first shown is the stale one until the next read. Suggest remembering isOpening on the shared promise and re-running once.
- [nit] plugins/panel/hooks/register.tsx:130-133 — The pause early-return precedes the branch read, so a pane reopened inside the 15-minute rate-limit pause never re-picks the session's change panel, though the branch read is local git, not GitHub. Suggest reading the branch before the pause check.
- [nit] plugins/panel/hooks/register.tsx:273 — path = folderOf(root, id)/file joins a checker-supplied flow-stage file with no containment check (a '..' segment would read outside the change folder). Read-only and checker-sourced, so low risk; reject a file containing '..' or a leading '/'.
- [nit] plugins/panel/hooks/register.tsx:292 — openStage titles the second pane with the internal pane id DETAIL when no change is shown; unreachable today (the press exists only on the change panel) but would render an internal id. Fall back to a label from text.
- [nit] plugins/openspec/hooks/change-loop.mjs (stateFactsOf), roadmap-loop.mjs:998 — In the board path stateFactsOf calls listRoadmaps(mainRoot) once per open line in session mode, re-parsing every roadmap file per change; small N (places) and the live refresh is 10.1 s of 15 s, but it is an N+1 on the board's hot path. Suggest passing the parsed lines in like roadmapIds.
- [nit] plugins/panel/hooks/{pane.tsx,commands.ts,conducted.ts,steps.ts,sessions.ts,report.ts,detail.ts}, types/index.d.ts:5 — The old pane's modules and types stay as dead code (register.tsx imports none), and detail.ts, report.ts and pane.tsx are edited to re-export from lines.ts and look.ts only to keep them compiling. Declared and bounded by the coordination-cleanup item, so not blocking.

### Summary
- 7 findings (0 blocking, 0 important, 7 nit) + 2 praise; open: F3, F4, F5, F6, F7, F8, F9; fixed: none; refuted: none
