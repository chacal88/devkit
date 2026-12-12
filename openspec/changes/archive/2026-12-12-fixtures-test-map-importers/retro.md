<!-- devkit-stage retro result=passed attempt=1 commit=624b1fcf -->
## Retro: fixtures-test-map-importers

1. Went wrong: the roadmap line named two missing importers of one fixtures key, while the same gap held 16 importers in 7 keys and no guard covered them; the proof files the conducting session wrote itself (mutations, selection cost, greps) lacked the commit line the plan asks for, which the verifier reported.
2. Better next time: before planning a review nit that names instances, count the whole class on the tree and put the rule's guard in the same change; start every proof file with its commit line when it is written.
3. Remember: measure the class a nit belongs to, not only the instances it names.

| # | Learning | kind | action | scope |
|---|---|---|---|---|
| 1 | Two review nits are left open: the runner key's guard entry is pinned by no test, and the floor reads one suite folder | project-rule | followup | project |
| 2 | The live readers outside the split families have no guard and no roadmap line | project-rule | followup | project |
| 3 | A proof file the session writes itself needs its commit line from the start | process-friction | memory-only | user |

## Proposed updates

### `openspec/roadmaps/suite.md` (project-rule)
A new round with the follow-up of the two review nits.
- before: no line for the two nits
+ after: `## Round 81: follow-ups of fixtures-test-map-importers` and `- [ ] fixtures-key-floor-nits (after: fixtures-test-map-importers) — review nits of fixtures-test-map-importers (2026-12-12), none blocking: in scripts/test-map.json the entry of plugins/openspec/hooks/guard.test.mjs under the key scripts/test-suite.mjs is pinned by no test, and the fixtures-key floor of guard.test.mjs reads only plugins/openspec/hooks/ while the runner follows a -fixtures.mjs module under every suite folder. Test: dropping the entry fails a test, and a fixtures module in another suite folder with a key that misses an importer fails the floor.`
Handed to the archive PR of request-file-test-barrier-bound, which edits openspec/roadmaps/suite.md; not in this branch.
- Answer: approved
- Applied: yes

### `openspec/roadmaps/suite.md` (project-rule)
A second line under the same round for the live readers outside the split families.
- before: no line for the live readers outside the split families
+ after: `- [ ] live-reader-guard-outside-families (after: fixtures-test-map-importers) — declared by the retro of fixtures-test-map-importers (2026-12-12), left open by split-parts-guard-reach: the live-reader guard of plugins/openspec/hooks/guard.test.mjs covers only the split test families; find the live reads of openspec/roadmap.md, openspec/config.yaml and docs/adr in the other test files and guard them, or state that there is none. Test: a live read added to a test outside the families, whose map key misses it, fails a test.`
Handed to the archive PR of request-file-test-barrier-bound, which edits openspec/roadmaps/suite.md; not in this branch.
- Answer: approved
- Applied: yes

### user memory (memory-only)
A proof file the session writes itself starts with its commit line, as the plan's test-run rules say, when it is written and not after the verifier reports it.
- before: no memory line on the commit line of session-written proof files
+ after: one memory line with that sentence
Added to the session's memory of proof files.
- Answer: approved
- Applied: yes
