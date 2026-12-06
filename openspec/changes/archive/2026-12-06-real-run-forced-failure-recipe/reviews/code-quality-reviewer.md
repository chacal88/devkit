Verdict: approved
Commit: b00706fec38412c030c868ab2f42833870d7a7b1

## Quality review — real-run-forced-failure-recipe (round 1)

### Findings
- [praise] CONTRIBUTING.md:27 — The recipe is grounded in the archived compozy-driver-gaps real run (Map keys must be unique at line 81, cmp/git diff restore check); the grep of that archive confirms the quoted error and that chmod/chflags were undone.
- [praise] scripts/test-map.json — The map is edited in the same commit as the new test and the two template keys, as CLAUDE.md requires; the plugin and openspec/schemas template copies are byte-identical (diff -r prints nothing).
- [nit] plugins/openspec/hooks/forced-failure-recipe.test.mjs:63 — The AC-3 test only exercises the local missingPhrases helper against its own phrase lists, so it cannot fail when a real text loses a phrase; AC-1 and AC-2 already cover that. Also the helper and phrase lists are exported with no consumer.
- [nit] openspec/changes/real-run-forced-failure-recipe/evidence.md:32 — The note says task 2.2 is not ticked, but tasks.md:147 shows it ticked [x]; reconcile the note with the file.

### Summary
- 2 findings (0 blocking, 0 important, 2 nit) + 2 praise; open: F3, F4; fixed: none; refuted: none
