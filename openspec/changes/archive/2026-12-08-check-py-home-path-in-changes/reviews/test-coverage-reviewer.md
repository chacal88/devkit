Verdict: approved
Commit: 35d3ec5919b0edca2cd710f5ac4e7dc6e3f534a6

## Coverage analysis — check-py-home-path-in-changes

### Findings
- [praise] plugins/openspec/hooks/check-home-path.test.mjs:50-119 — Every branch of check_changes_home_path (regex forms, name class, archive skip, SKIP_DIRS, any extension, one problem per line, undecodable bytes) has an assertion; proof/red.txt shows red runs for base, missing call, missing name class and missing archive skip.
- [nit] scripts/check.py:442-444 — The early return when openspec/changes is absent has no dedicated test; harmless (other check.py scratch-root tests run without that folder) and not a gap worth blocking.

In-scope surfaces: scripts/check.py run as a process, the suite's test map and its direct-entry pin.
Blocking gaps (8-10 without a plan): 0
Seams checked: main() call of check_changes_home_path -> caught by every AC-1 test (mutation M1 red); archive skip -> AC-3 I1 and the archive-notes test (M3 red); name class -> AC-2 K1-K6 (M2 red); SKIP_DIRS on relative path -> AC-3 I4; non-UTF-8 bytes -> AC-2 K8; test-map entries (direct and files) -> OTHER_DIRECT_ENTRIES pin in test-suite.test.mjs, which names the new test file (mutations: 0 run by me, 4 recorded in proof/red.txt).

### Well covered
- Each refused form (/Users, /home, C:\\Users, C:/Users) is asserted by exact path:line output, not just exit code.
- The passing forms ($HOME, ~, <name>, bare /home/, empty file, binary bytes) assert both exit 0 and the exact 'all checks passed' output, with no traceback.
- The fixture builds every refused form from one name constant, so the test file does not trip its own check.

### Summary
- 1 findings (0 blocking, 0 important, 1 nit) + 1 praise; open: F2; fixed: none; refuted: none
