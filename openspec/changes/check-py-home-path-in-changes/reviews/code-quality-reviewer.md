Verdict: approved
Commit: 35d3ec5919b0edca2cd710f5ac4e7dc6e3f534a6

## Quality review — check-py-home-path-in-changes (round 1)

### Findings
- [praise] plugins/openspec/hooks/check-home-path.test.mjs:18 — Fixtures build every refused form from one NAME constant, so the test file passes its own check; each variant (mac, linux, two Windows forms) and each pass case has a test, and proof/red.txt shows one mutation per guard (call, name class, archive skip).
- [nit] scripts/check.py:41 — HOME_PATH is case-sensitive and unanchored: /users/<name> (macOS is case-insensitive) is missed, and a mid-path match such as a URL segment /home/x would be refused. Acceptable for a first guard; consider re.I or a leading boundary if false results appear.
- [nit] scripts/check.py:446 — parts[0] == 'archive' skips only the top-level archive folder, as intended and tested (archive-notes is read); the file is read whole and decoded with errors=replace, so binary files cannot crash it.


### Summary
- 2 findings (0 blocking, 0 important, 2 nit) + 1 praise; open: F2, F3; fixed: none; refuted: none
