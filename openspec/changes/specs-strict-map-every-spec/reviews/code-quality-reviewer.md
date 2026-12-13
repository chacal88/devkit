Verdict: rejected
Commit: 6bde9bda5091a487eecd4b6e618ea1ff4a075ea9

## Quality review — specs-strict-map-every-spec (round 1)

### Findings
- [important] plugins/openspec/hooks/test-map-documents.test.mjs:116 — skillReaders misses a reader that goes through the exported shipSkill() helper (deliver-check-archive-fixtures.mjs): deliver-check-archive-review-fix.test.mjs reads the ship-change skill that way and matches none of the three forms, so removing it from the skill's key (or adding a new test of this kind) leaves T-5 green, against AC-4 and release.md's 'fail when ... a reader of the skill is left out'; fix: also count a test that calls shipSkill( as a reader for this skill, with a row in T-4 and a floor assertion in T-5.
- [nit] openspec/changes/specs-strict-map-every-spec/tasks.md H-2 — H-2 says deliver-check-archive-phase.test.mjs reads the skill through a helper the rule does not see, but it imports no shipSkill/skillRow from the fixtures and holds no read of the skill; keeping it listed is harmless and no check depends on the sentence.
- [nit] plugins/openspec/hooks/guard.test.mjs#specs-strict-map-every-spec AC-9 — T-7 pins the opening <<'DEVKIT_EVIDENCE_EOF' but not the closing clause 'DEVKIT_EVIDENCE_EOF alone on its line', so the row could lose the terminator rule and stay green; one more entry in parts would hold it.
- [praise] plugins/openspec/hooks/test-map-skills.test.mjs:53 — specsLeftOut asks the real selectTests in both tiers, adds a not-yet-made capability and is pinned by synthetic rows for the narrowing exact key and direct entry, so it tests behaviour and not the map's spelling; mutations M1 to M3 show it red.

### Summary
- 3 findings (0 blocking, 1 important, 2 nit) + 1 praise; open: F1, F2, F3; fixed: none; refuted: none
