Verdict: rejected
Commit: 6bde9bda5091a487eecd4b6e618ea1ff4a075ea9

## Coverage analysis — specs-strict-map-every-spec (af08db81...HEAD)

### Findings
- [important] plugins/openspec/hooks/test-map-documents.test.mjs:116 — [6] The AC-4 pin misses a reader that exists today: deliver-check-archive-review-fix.test.mjs reads the skill only through shipSkill() (deliver-check-archive-fixtures.mjs:55), which none of the three read forms matches, so dropping it from the ship-change key (or adding a new test that imports shipSkill and leaving it out) keeps T-5 green and an edit of the skill no longer selects its assertions; write in test-map-documents.test.mjs: count an import and use of shipSkill from that fixtures module as a read, with a synthetic row in T-4
- [nit] plugins/openspec/hooks/guard.test.mjs:1953 — [4] The AC-9 test is satisfied by the first of the two evidence.md paths in the verify row: changing the target of the `cat >` command (for example to /tmp/evidence.md), or removing the closing-delimiter clause or 'the same file, with the same content', leaves it green; assert the whole `cat > <worktree>/openspec/changes/<id>/evidence.md <<'DEVKIT_EVIDENCE_EOF'` run as one part
- [nit] openspec/config.yaml:70 — [3] No test goes red if the AC-8 rule (name edits by file#function, message key or test name, never a line number) is deleted or reworded; its only proof is the one-off grep and instructions output in proof/config-rule.txt
- [praise] plugins/openspec/hooks/test-map-skills.test.mjs:134 — The AC-1/AC-2 pin runs the real selectTests over every canonical spec and a not-yet-made one in both tiers, was red on the base map, and T-1 covers the shadowing exact key, direct entry and empty list cases

In-scope surfaces: scripts/test-map.json, the suite tests under plugins/openspec/hooks, the change-planner text and its two copies, the ship-change verify row, CONTRIBUTING.md, openspec/config.yaml.

Blocking gaps (8-10 without a plan): 0

Seams checked (read only, mutation runs by this reviewer: 0; no test file was run, the results are the ones recorded in proof/):
- folder key `openspec/specs/` -> caught by test-map-skills T-2 (AC-1/AC-2); exact-key shadowing and direct-tier shadowing by T-1 rows r3 and r5.
- edit of the map selects the spec pin -> caught by test-map-skills T-3.
- ship-change key lists its readers -> caught by test-map-documents T-5 for readers that use one of the three read forms; gap for the shipSkill() reader (F1). Checked by re-applying the three regular expressions in a read-only script: of the key's entries, deliver-check-archive-phase and deliver-check-archive-review-fix are not detected, and review-fix calls shipSkill().
- CONTRIBUTING.md macOS sentence -> test-suite `suite-tmpdir-nested-root AC-3 T-5`.
- planner TMPDIR clauses and rule bullet in the three copies -> deliver-check-records `plan-short-tmpdir` and `specs-strict-map-every-spec AC-7`.
- verify row shell route -> guard `specs-strict-map-every-spec AC-9` (partial, F2).
- openspec/config.yaml line-number rule -> no test (F3).

### Well covered
- Every spec, and a new capability's spec, selects specs-strict.test.mjs in the full and the direct tier (test-map-skills T-2).
- The three planner copies are asserted one by one, and the bullet's place is pinned.
- The recorded selections differ from the base only by the specs that selected nothing and now select specs-strict.test.mjs.

### Summary
- 3 findings (0 blocking, 1 important, 2 nit) + 1 praise; open: F1, F2, F3; fixed: none; refuted: none
