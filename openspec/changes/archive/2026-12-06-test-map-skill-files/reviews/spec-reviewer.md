Verdict: approved
Commit: 6e6e238f685eabfd1a2898dc3c6b420020d3e7df

## Spec review — test-map-skill-files

### Findings
- [nit] openspec/changes/test-map-skill-files/requirements.md — requirements.md counts 26 unmapped SKILL.md files; the plan base has 25 (32 tracked, 7 already mapped). The proposal states and explains this, so only a note.

In-scope specs: openspec/changes/test-map-skill-files/requirements.md and proposal.md (AC-1 to AC-3), openspec/specs/test-suite/spec.md (no requirement on the map or on S-rules; skip_specs: true is consistent), docs/adr/0026 (the suite runs each file in its own process; the new test follows that).

### Coverage
| Requirement | Status |
|---|---|
| AC-1 every-skill-mapped (25 exact keys, each with at least one suite test; 8 point to reader tests, 17 to the new test) | covered |
| AC-2 unmapped-skill-refused (fixture tree; a skill with no key, a folder key only or an empty list is refused, naming the path; a mapped one passes) | covered |
| AC-3 one-test-selected (the `selectTests` case, plus proof/ac-3-one-skill.txt) | covered |
| New test linked via the lists of scripts/test-map.json and scripts/test-suite.mjs | covered |
| release.md packs: [] and skip_specs: true | covered |

The diff holds only the new test, the map keys, and change-folder files. No hook, skill text or existing test is edited, so I found no scope creep.

### Summary
- 1 findings (0 blocking, 0 important, 1 nit) + 0 praise; open: F1; fixed: none; refuted: none
