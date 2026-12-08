Verdict: approved
Commit: d9ecca13fe2ca78f4129d5ac39864e2a1bf27cd9

## Quality review — test-map-adr-amendments (round 1)

### Findings
- [praise] plugins/openspec/hooks/test-suite.test.mjs:2573-2595 — One case covers both tiers, the exact selection with its by-path, the key's exact list, the not-slow guard and the negative without the key, reusing realSelection and suiteFiles instead of a new helper.
- [praise] scripts/test-map.json:155 — Key follows the form of the ADR 0001-0003/0048 keys and leaves the slow change-loop-remote-state-locate test unlisted, as test-map-hub-links requires; the omission is stated in requirements.md.
- [nit] plugins/openspec/hooks/test-suite.test.mjs:2592 — The negative asserts count: 1 for kind none, which pins the own-path count; fine today, but only kind would be less brittle.


### Summary
- 1 findings (0 blocking, 0 important, 1 nit) + 2 praise; open: F3; fixed: none; refuted: none
