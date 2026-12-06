Verdict: approved
Commit: 735b34f72e8ab54d2a482cbc9dc6aed381138f1f

## Quality review — own-files-deleted-path (round 1)

### Findings
- [praise] scripts/test-suite.mjs:286 — baseReader goes through the one git seam (execGit/spawnGit of guard.mjs, resolved via realpath of deliver-check's folder), reads the tip of origin/<base> once, and treats any stderr line as a failed search, so a git failure falls back to the whole suite instead of a silent empty selection.
- [praise] scripts/test-suite.mjs:138 — selectTests keeps the new rule behind base !== null and !exists(path), so every existing branch (S1-S8, train, direct tier) is untouched; the rule reports resolved and unresolved paths separately and the whole-suite reason names only the unresolved ones.
- [nit] scripts/test-suite.mjs:303 — named() uses git grep -F on the full path, so a longer path that has the deleted path as a prefix (x.mjs vs x.mjs.bak) also matches; it can only over-select tests, which is safe, and the design documents full-path matching.
- [nit] scripts/test-suite.mjs:14 — The header comment line added for the rule runs very long and was merged mid-sentence into the S8 line; wrapping it would read better. No behaviour impact.
- [nit] scripts/test-suite.mjs:286 — The reader trusts a local refs/remotes/origin/<base> that may be stale since no fetch runs; a stale tip can only miss a newer map entry and falls to name search or the whole suite. The ADR already states the tip is read as is.

### Summary
- 3 findings (0 blocking, 0 important, 3 nit) + 2 praise; open: F3, F4, F5; fixed: none; refuted: none
