Verdict: approved
Commit: f2375e2b477c241b586ca8b320a69845866f76bd

## Coverage analysis — list-roadmaps-at-unused (origin/main...HEAD)

### Findings

In-scope surfaces: devkit-openspec hooks (`plugins/openspec/hooks/guard.mjs`, `plugins/openspec/hooks/roadmap-named.test.mjs`)
Blocking gaps (8-10 without a plan): 0
Seams checked (read only, mutation runs: 0; no test file or suite run by this review):
- removed export `listRoadmapsAt` -> no importer: a search of the checkout outside `openspec/changes/` hits only the roadmap line in `openspec/roadmaps/coordinator.md`, so no behavior is left to protect
- `roadmapsFrom`, now called by `listRoadmaps` alone -> caught by the `D-1 listRoadmaps ...` tests of `roadmap-named.test.mjs`

No coverage gap. The diff only deletes a function with no production caller and the three tests of that function, and it adds no behavior.

### Well covered
Each assertion the removed tests made on code that stays has a remaining test in `plugins/openspec/hooks/roadmap-named.test.mjs`:
- default listed first, then the named roadmaps, with their items -> `D-1 listRoadmaps lists the default first, then the named roadmaps by code point` (line 112)
- an invalid file name reported with `why: 'name'` -> `D-1 listRoadmaps names a file with an invalid name and ignores other files and sub-folders` (line 120)
- default file and no folder lists the default alone -> `D-1 listRoadmaps of a project with no folder lists the default alone` (line 138)
- neither file gives empty lists -> `D-1 listRoadmaps of a project with no roadmap at all lists nothing` (line 152)

The fourth assertion, committed content read instead of the working tree, belonged only to the removed function. Recorded results, not re-run here: the test file alone 111/111 (114 on the base, three fewer), and the own-files gate 5096/5096 over 74 files.

### Summary
- 0 findings (0 blocking, 0 important, 0 nit) + 0 praise; open: none; fixed: none; refuted: none
