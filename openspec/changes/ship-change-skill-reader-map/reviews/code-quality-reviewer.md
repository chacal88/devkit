Verdict: rejected
Commit: 19e8e498a5106c422ec9c7df36be7c97d5933e36

## Quality review — ship-change-skill-reader-map (round 2)

### Findings
- [important] plugins/openspec/hooks/test-map-documents.test.mjs:136 — An exported helper that reads the skill through an unexported module constant, or that is exported by a list, was silently not found and neither shape was stated as a limit; both are now named in the skillHelpers comment and in the proposal's Limit item, the second option the finding offered. · fixed in 013ee277
- [important] plugins/openspec/hooks/guard.test.mjs:2915 — The resolve( arm of INLINE_ROOT_JOIN and the export let and function* arms of EXPORTED_HELPER had no test; x-inline-resolve and the shipLet and shipEach rows were added, each red under its mutation (proof/mutations-phase3.txt MB-12, MA-7, MA-8). · fixed in 013ee277
- [nit] plugins/openspec/hooks/test-map-documents.test.mjs:115 — A statement runs up to the next declaration line, so a doc comment above that declaration is attributed to the previous export and can make it a helper; unchanged, and tasks.md leaves it to the retro.
- [nit] plugins/openspec/hooks/guard.test.mjs:2913 — Static reads not named in the limits: new URL, template string, '../../..' and folder constant are now named, but resolve(REPO_ROOT, 'openspec', 'config.yaml') still reads nothing (probed: {}; no such reader on the tree by grep) and is not named - fix: add it to the static-forms line.
- [nit] plugins/openspec/hooks/guard.test.mjs:2926 — liveDocumentReads repeats the closure, roots and readers walk of liveReaders and defines a live read a second time, so the two guards can drift; unchanged, and tasks.md leaves it to the retro.
- [important] plugins/openspec/hooks/guard.test.mjs:2917 — Most declared variants of the new p4 form (H-3) have no test: with let|var, async, the bare-identifier parameter or the ...name arm removed, or with the 'never a quoted part' rule removed, the tree gives no new problem and T-4a/T-4b use only one const (path) reader (probed on copied functions; dropping ...name silently loses release-note.test.mjs as a config reader) - fix: add T-4a rows for a (...p) reader and a let or var 'async p =>' reader, and a T-4b row whose join is followed by a quoted part.
- [praise] plugins/openspec/hooks/guard.test.mjs:2941 — One pattern per prefix, with the reason in a comment, so a test with no prefix reads nothing instead of matching every bare document string through an empty alternation.
- [praise] openspec/changes/ship-change-skill-reader-map/proof/mutations-phase3.txt:1 — Each row added for round 1 is proved by its own mutation with the restored file's sha256 recorded, and the rows that pin existing behaviour are declared green in the red run instead of being passed off as red.

### What was checked
- No test file and no suite was run, as the round asked. The gate results come from `proof/gate-evidence.txt` (8 files, 580 pass, exit 0 at 013ee277) and `evidence.md`.
- A scratch probe outside the tree evaluated the copied functions of the guard over the tree's suite files: 18 readers of `openspec/config.yaml`, 4 of `openspec/roadmap.md`, 19 ADR files, no key problem. These match the H-6 bullet, and leaving p4 out loses exactly the two reads the plan states.
- The count of 11 of the 18 config readers outside `delivery.live` matches `openspec/config.yaml`.
- Outside the change folder the diff touches only the four declared files.

### Summary
- 6 findings (0 blocking, 3 important, 3 nit) + 2 praise; open: F3, F4, F5, F6; fixed: F1, F2; refuted: none
