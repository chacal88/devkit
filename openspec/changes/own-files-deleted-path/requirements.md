<!-- devkit-stage requirements result=pending attempt=1 commit=none -->
# Requirements

## Request

> - [ ] own-files-deleted-path (after: helper-conductor) — found by helper-conductor's evidence gate (2026-11-30, `openspec/changes/helper-conductor/proof/gate-final-fake.txt` line 5): `node scripts/test-suite.mjs --own-files` selected the whole suite because no entry of `scripts/test-map.json` covers `plugins/openspec/skills/devkit-session/SKILL.md`, a file the change deleted; so the evidence gate, the direct tier and the real-git run each ran 80 files. A deleted path that no entry covers selects the tests the map's entry at `origin/<base>` named for it, else the tests whose files name the path at the base, and the whole suite only when both find nothing, saying which rule took it; with `selectTests` rows in `plugins/openspec/hooks/test-suite.test.mjs`. Related to `test-map-named-roadmaps` (`openspec/roadmaps/suite.md`), which is a kept file.

## Assumptions

<!-- Each confirmed by the owner. Literal paths, fields, names. -->
- 

## Acceptance criteria

<!-- Stable ids, observable and testable. -->
- AC-1: 

## Out of scope

- 
