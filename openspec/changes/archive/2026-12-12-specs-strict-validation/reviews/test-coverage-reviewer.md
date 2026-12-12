Verdict: approved
Commit: 6ac8128a5a99fbf832f5e781510ab3c07861b7c0

## Coverage analysis — specs-strict-validation (88c6e65b..HEAD)

### Findings
- [nit] plugins/openspec/hooks/specs-strict.test.mjs:14 — The test needs the real openspec CLI on PATH; a machine without it goes red (run.error assert), not skipped. This is correct for a gate, and CI installs 2.0.0 (ci.yml:23), so only a note for local runs.
- [nit] openspec/changes/specs-strict-validation/tasks.md (AC-2) — Scenario preservation (every old scenario unchanged, 44 requirements gone) is proven only by one-off proof files, not by a standing test; acceptable for a one-time migration, and the strict test guards the 500-char rule going forward.
- [praise] plugins/openspec/hooks/specs-strict.test.mjs:12 — One test asserts exit 0 and no [WARNING] on the real CLI; breaking any canonical spec (over 500 chars, missing SHALL, no scenario) turns it red. Shown red on base (red-strict.txt).
- [praise] plugins/openspec/hooks/change-loop-declared-ends.test.mjs:898 — The seam readers of renamed headings are updated: T87 now reads the new heading, and the other 43 old headings have no remaining literal reader in plugins/scripts/.compozy (grep). The six reader files pass in readers.txt (649 tests).

In-scope surfaces: plugins/openspec hooks tests, canonical specs under openspec/specs, scripts/test-map.json.
Blocking gaps (8-10 without a plan): 0
Seams checked: renamed requirement headings read by tests -> caught by change-loop-declared-ends T87 pin and the six reader files in proof/readers.txt (the only other grep hit, train-head-gate.test.mjs:913, reads ADR 0046 text, not the spec); strict validation of canonical specs -> caught by specs-strict.test.mjs; test-map entries for each of the 15 specs -> map to specs-strict.test.mjs, so --own-files selects it when a spec changes (mutation runs: 0)

### Well covered
- Canonical specs strict-valid with no warning: specs-strict.test.mjs.
- Renamed heading T87 pin: change-loop-declared-ends.test.mjs:898.

### Summary
- 2 findings (0 blocking, 0 important, 2 nit) + 2 praise; open: F1, F2; fixed: none; refuted: none
