Verdict: approved
Commit: 99f39b3ea03a49cd83079396f7556cc4fb8130c3

## Security audit: overlap-mediator (round 2)

### Findings
- [nit] run-file.mjs overlaps field / proposal Decisions 3 — The overlaps field extended ADR 0044 decision 8 and ADR 0013 decision 4 without an ADR; governance gap, not exploitable. · fixed in 99f39b3ea03a49cd83079396f7556cc4fb8130c3

Triaged scope: high = run-file.mjs (overlapFilePath, readOverlaps, updateOverlaps), roadmap-loop.mjs (overlaps and overlap-record verbs, staleOverlaps); low = tests, docs, proof.

Categories walked: injection, authn/authz/IDOR, exposure, crypto, secret, config.

Re-review: the run file is back to its closed field list, so the F1 governance gap is gone. The overlap map is now a separate file, `roadmap-overlaps[-name].json`. `overlapFilePath` derives its path from the run file path, which the code computes, and throws if the name does not start with `roadmap-run`. No request input reaches the path. The only callers of the three new exports are the overlap verbs (roadmap-loop.mjs lines 2216-2288). `readOverlaps` re-validates every entry through `overlapEntryOf`. `updateOverlaps` writes through a temp file and a rename under the existing lock mechanism, and removes the temp file on failure. The new file name has no `roadmap-run-` prefix, so run listings do not pick it up. `staleOverlaps` is pure and only deletes entries from the advisory map.

Discarded false positives: temp file named by pid in the git common dir (local owner directory, no privilege boundary); lock timeout error text (static message, no data).

Findings (TRUE POSITIVE): none.

### Summary
- 1 findings (0 blocking, 0 important, 1 nit) + 0 praise; open: none; fixed: F1; refuted: none
