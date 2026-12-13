Verdict: approved
Commit: 9a042306e4b2d0b6bfa29f8bb758db523a26affc

## Quality review — specs-strict-map-every-spec (round 2)

### Findings
- [important] plugins/openspec/hooks/test-map-documents.test.mjs#skillReaders — skillReaders missed a reader that goes through the exported shipSkill() helper (deliver-check-archive-review-fix.test.mjs), so leaving it out of the ship-change key kept T-5 green, against AC-4. · fixed in 03dda0546ded4dd81857ba24de3db0e8fc623cb2
- [nit] openspec/changes/specs-strict-map-every-spec/tasks.md H-2 — H-2 said deliver-check-archive-phase.test.mjs reads the skill through a helper the rule does not see, but it holds no read of the skill. · fixed in 03dda0546ded4dd81857ba24de3db0e8fc623cb2
- [nit] plugins/openspec/hooks/guard.test.mjs#specs-strict-map-every-spec AC-9 — The AC-9 test pinned the opening delimiter but not the closing clause 'DEVKIT_EVIDENCE_EOF alone on its line', so the verify row could lose the terminator rule and stay green. · fixed in 03dda0546ded4dd81857ba24de3db0e8fc623cb2
- [praise] plugins/openspec/hooks/test-map-skills.test.mjs:53 — specsLeftOut asks the real selectTests in both tiers, adds a not-yet-made capability and is pinned by synthetic rows for the narrowing exact key and direct entry, so it tests behaviour and not the map's spelling.
- [nit] openspec/changes/specs-strict-map-every-spec/tasks.md:280 — The risks row still says the 8 kept entries cover 'the helper the rule does not see', but no such helper is left: the only listed non-reader, deliver-check-archive-phase.test.mjs, reads nothing of the skill; suggest saying the floor rule lets the key keep entries the rule does not find.

### Summary
- 4 findings (0 blocking, 1 important, 3 nit) + 1 praise; open: F5; fixed: F1, F2, F3; refuted: none
