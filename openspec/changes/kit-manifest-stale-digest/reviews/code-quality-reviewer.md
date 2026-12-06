Verdict: approved
Commit: 1fd1adfe48e6ab1658c0b721cab3b497aed5dae3

## Quality review — kit-manifest-stale-digest (round 1)

### Findings
- [nit] plugins/compozy/kit/scripts/gen-agents.mjs:34 — sha256 helper duplicates the one in install-kit.mjs:51; the two must stay byte-identical for digests to match, so a shared export would be safer (optional).
- [nit] plugins/compozy/kit/scripts/gen-agents.mjs:208 — Manifest keys are joined into a path unchecked (a key like ../x reads outside .compozy/); read-only and the manifest is repo-owned, so low risk.
- [praise] plugins/compozy/kit/scripts/gen-agents.mjs:190 — installedKitProblems is a pure, exported, read-only function returning null for a root with no .compozy/, and the manifest-missing/unreadable edge cases are covered; each guard has a mutation-proven test and a repair round-trip test.


### Summary
- 2 findings (0 blocking, 0 important, 2 nit) + 1 praise; open: F1, F2; fixed: none; refuted: none
