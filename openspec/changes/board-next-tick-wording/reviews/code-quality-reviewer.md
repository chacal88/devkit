Verdict: rejected
Commit: 616b42fb4ed5e7d4539ab0553b70df8fbc58faf9

## Quality review — board-next-tick-wording (round 1)

### Findings
- [important] plugins/openspec/hooks/roadmap-loop.mjs:647 — A named roadmap's change reaches this row through line 495 and reads `type /devkit roadmap again ... - roadmap <name>`, but the bare command runs openspec/roadmap.md (docs/openspec-flow.md:313), so it starts no session for that item; no test or real run covers this row, though tasks.md H-2 declares it. Fix: for a named run, say `/devkit roadmap {name}` (pass the name from line 495 as a parameter, default run unchanged), with a test of the named-roadmap row; this revises the spec delta, H-2 and H-3.
- [nit] plugins/openspec/hooks/roadmap-loop.mjs:647 — While an items run is `stopping` (other claims still live), a ready item with a session reads `goes on in its own session`, but orderReady (run-file.mjs:456) orders nothing then; the spec delta allows it, so optionally say so or record it as a follow-up.
- [praise] plugins/openspec/hooks/run-file.mjs:452 — The board reuses the exported `sessionOfItem`, the same predicate orderReady and wakeDue read, instead of writing a second rule for a live session.
- [praise] plugins/openspec/hooks/roadmap-loop-sessions.test.mjs:1302 — The tests cover each declared no-session variant in both languages, pin the task-run row byte for byte and assert that the JSON state and reason do not change, with the red run recorded before the code.

### Summary
- 2 findings (0 blocking, 1 important, 1 nit) + 2 praise; open: F1, F2; fixed: none; refuted: none
