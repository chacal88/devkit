Verdict: approved
Commit: 4ee2c7663b81a860052aedc17665b018d8da2982

## Quality review — ship-change-skill-reader-map (round 3)

### Findings
- [important] plugins/openspec/hooks/test-map-documents.test.mjs:136 — An exported helper that reads the skill through an unexported module constant, or that is exported by a list, was silently not found and neither shape was stated as a limit; both are now named in the skillHelpers comment and in the proposal's Limit item, the second option the finding offered. · fixed in 013ee27771687b0dd1f4a862768f8decde1060dc
- [important] plugins/openspec/hooks/guard.test.mjs:2915 — The resolve( arm of INLINE_ROOT_JOIN and the export let and function* arms of EXPORTED_HELPER had no test; x-inline-resolve and the shipLet and shipEach rows were added, each red under its mutation (proof/mutations-phase3.txt MB-12, MA-7, MA-8). · fixed in 013ee27771687b0dd1f4a862768f8decde1060dc
- [nit] plugins/openspec/hooks/test-map-documents.test.mjs:115 — A statement runs up to the next declaration line, so a doc comment above that declaration is attributed to the previous export and can make it a helper; unchanged, and tasks.md leaves it to the retro.
- [nit] plugins/openspec/hooks/guard.test.mjs:2913 — resolve(REPO_ROOT, 'openspec', 'config.yaml') reads nothing and is not named among the static forms the guard does not see (grep finds no such reader on the tree) - fix: add it to the static-forms line.
- [nit] plugins/openspec/hooks/guard.test.mjs:2926 — liveDocumentReads repeats the closure, roots and readers walk of liveReaders and defines a live read a second time, so the two guards can drift; unchanged, and tasks.md leaves it to the retro.
- [important] plugins/openspec/hooks/guard.test.mjs:2917 — Most declared variants of the p4 reader form had no test; T-4a now has ...p, let with async p, and var rows and T-4b a quoted-part row, and a probe on copied functions turns T-4 red with each of let, var, const, async, the bare name, ...name and the quoted-part rule removed. · fixed in abe2348b49177f3382aa5b1f58b6c82cb4d54296
- [praise] plugins/openspec/hooks/guard.test.mjs:2941 — One pattern per prefix, with the reason in a comment, so a test with no prefix reads nothing instead of matching every bare document string through an empty alternation.
- [praise] openspec/changes/ship-change-skill-reader-map/proof/mutations-phase3.txt:1 — Each row added for round 1 is proved by its own mutation with the restored file's sha256 recorded, and the rows that pin existing behaviour are declared green in the red run instead of being passed off as red.
- [nit] openspec/changes/ship-change-skill-reader-map/evidence.md:21-26 — evidence.md says main was merged three times and that the phase 1 gate ran before every merge of main, but 611b6882 (merge of 7f88c314, train 141) is a fourth merge and is the parent of fbf17316, where that gate ran; no gate or AC result depends on it - fix: name that merge or say 'after the plan approval'.
- [praise] plugins/openspec/hooks/guard.test.mjs:2981 — The round-2 fix pins each p4 variant with a synthetic row inside the existing test, three reads and one non-read, with no change to the guard's code and one mutation per variant.

### What was checked
- Scope of this re-review: the previous findings and the lines the branch changed since 19e8e498. The only code change is `abe2348b` (test rows in `plugins/openspec/hooks/guard.test.mjs`); the merge `03fe0e3e` brings main's work, which is not this change's. Outside `openspec/`, `git diff --name-only origin/main...HEAD` names the four declared files.
- No test file and no suite was run. The gate results are the recorded ones: evidence gate at `abe2348b`, 8 files, 580 tests, 580 pass, exit 0, and `scripts/check.py` all passed (`proof/gate-evidence.txt`).
- A probe in the scratch folder evaluated copies of the guard's functions and of the T-4a and T-4b rows, with one p4 variant removed at a time. Unaltered, both parts pass, the tree has 18 readers of `openspec/config.yaml`, 4 of `openspec/roadmap.md`, 19 ADR files read and no key problem. Each removal of `let`, `var`, `const`, `async`, the bare-name parameter, `...name`, the quoted-part rule or p4 as a whole turns T-4a or T-4b red.
- The `guard.test.mjs` sha256 recorded after the phase 4 mutations equals that of the file in the tree.

### Summary
- 7 findings (0 blocking, 3 important, 4 nit) + 3 praise; open: F3, F4, F5, F9; fixed: F1, F2, F6; refuted: none
