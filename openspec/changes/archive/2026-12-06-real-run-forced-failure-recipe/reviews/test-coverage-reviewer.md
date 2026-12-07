Verdict: approved
Commit: b00706fec38412c030c868ab2f42833870d7a7b1

## Coverage analysis — real-run-forced-failure-recipe

### Findings
- [nit] openspec/schemas/devkit/templates/tasks.md, openspec/schemas/devkit-lite/templates/tasks.md — The diff edits the root copies of both templates too, but the test reads only the plugins/openspec copies. If a root copy loses the comment line, no test goes red. No sync test pins them. Score 3. Add the two root paths to TEMPLATES in forced-failure-recipe.test.mjs, or name why they are not pinned.
- [nit] plugins/openspec/hooks/forced-failure-recipe.test.mjs:41 — Phrase pinning is substring based. The 'arm only when the view shows kind agent' condition and the 'cmp exits 0 / git diff prints nothing' restore check are not pinned. 'agent stage' matches any mention, so the arming rule could be dropped and the test would stay green. Score 3.
- [nit] plugins/openspec/hooks/forced-failure-recipe.test.mjs:63 — AC-3 tests the helper missingPhrases against the constant phrase lists, so it never reads the three files. Only AC-1 and AC-2 protect the files. AC-3 passes whatever the files say, so it tests the helper and not the texts. Score 2.
- [praise] proof/red.txt — AC-1 and AC-2 were shown red before the edits (0 !== 1 on the paragraph and on the template). The test-map entries for CONTRIBUTING.md and both plugin templates are added in the same commit.

In-scope surfaces: docs text (CONTRIBUTING.md), two plugin tasks templates, one new test file, scripts/test-map.json.
Blocking gaps (8-10 without a plan): 0
Seams checked: CONTRIBUTING paragraph holds the recipe -> caught by AC-1 (single paragraph containing the key, 9 phrases); plugin devkit and devkit-lite template comment line -> caught by AC-2 (one hit, not line 0, comment-wrapped, 8 phrases); root openspec/schemas template copies -> gap (F1, nit); test-map entries -> the suite's own map check refuses a missing file (evidence gate rows in evidence.md). Mutation runs: 0.

The change is prose-only and has no behavior seam. The tests are text-pin tests and are proportionate. No test tests a mock.

### Well covered
- The recipe in CONTRIBUTING.md: AC-1 goes red if the paragraph loses the second-key recipe, the Map keys error, the restore step or the chmod/chflags warning.
- The plugin template comment line: AC-2 goes red if the line is dropped, duplicated, moved to line 0 or unwrapped.

### Summary
- 3 findings (0 blocking, 0 important, 3 nit) + 1 praise; open: F1, F2, F3; fixed: none; refuted: none
