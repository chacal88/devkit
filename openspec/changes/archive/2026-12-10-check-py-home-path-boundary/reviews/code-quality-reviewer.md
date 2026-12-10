Verdict: approved
Commit: 705f7cb768fb2338f7adafa45f538526da048ca4

## Quality review — check-py-home-path-boundary (round 1)

### Findings
- [praise] scripts/check.py:39-42 — The single HOME_PATH regex gains the case flag and a start-anchor group, and the comment names every anchor and each non-match. The scan loop is unchanged, so `^` per line is correct without re.M.
- [praise] plugins/openspec/hooks/check-home-path.test.mjs:134-212 — One test per spelling, per anchor and per mid-path negative, with whole-line assertions. Red mutations M0 to M3 are proven in proof/ and each half is pinned.
- [nit] scripts/check.py:42 — The anchor set leaves out `(`, `[`, `<`, `,` and `;`, so a path in a Markdown link or an angle bracket (`(/Users/bob/x)`) no longer matches where the base matched it. The owner's coordinator approved the set, so this is only recorded as a known narrowing of a public-repo leak guard.

### Summary
- 1 findings (0 blocking, 0 important, 1 nit) + 2 praise; open: F3; fixed: none; refuted: none
