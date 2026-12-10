Verdict: approved
Commit: 272425ad351a5ebd4e21bfbdaca1a97e6edb5300

## Coverage analysis — archive-home-path-scrub

### Findings
- [praise] plugins/openspec/hooks/check-home-path.test.mjs:221-249 — P-1..P-5 go through the real check.py process on a scratch root and assert exit code plus exact file:line; proof/red.txt shows them red (5 fail) without the code change.
- [nit] plugins/openspec/hooks/check-home-path.test.mjs:129-135 — AC-3 keeps I4 (node_modules) only for an active change; SKIP_DIRS inside archive/ is not pinned, though the shared loop condition makes it the same branch.

In-scope surfaces: scripts/check.py (check_changes_home_path), plugins/openspec/hooks/check-home-path.test.mjs, CONTRIBUTING.md (text), archive scrub (text, verified by proof/scrub.txt: whole-file 537/537, line-match 3164/3164, mismatches=0).
Blocking gaps (8-10 without a plan): 0
Seams checked: archive skip removed from the loop -> caught by P-1..P-4 (forms) and P-5 (non-md extension), red proven in proof/red.txt; the $HOME written form in archive -> P-6; the old AC-3 archive case I1 was removed, so no test pins the old behaviour; no new test file, so test-map.json is unchanged (mutation runs: 0).

### Well covered
- Archive now refused for every form (mac, linux, win backslash, win slash) with the exact line reported: P-1..P-4.
- Any extension in archive is read: P-5 (.jsonl).
- Written form passes in archive: P-6.

### Summary
- 1 findings (0 blocking, 0 important, 1 nit) + 1 praise; open: F2; fixed: none; refuted: none
