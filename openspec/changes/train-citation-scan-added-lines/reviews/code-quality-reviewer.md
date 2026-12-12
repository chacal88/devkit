Verdict: approved
Commit: 4976e7e0c84dce3e0774eb0c5ff04385b6c2d3a0

## Quality review — train-citation-scan-added-lines (round 2)

### Findings
- [important] plugins/openspec/hooks/deliver-check.mjs:2961 — The citation gate failed open: `git diff -U0` honoured `diff.external`, `GIT_EXTERNAL_DIFF` and textconv, so an unlanded `ADR [other]` on an added line passed checker, step and join. · fixed in 546056f97deda297e7c8b548d6e69d986c6d6096
- [nit] plugins/openspec/hooks/deliver-check.mjs:2960 — `--numstat` called a file binary by gitattributes too (`-diff` or `binary`), so the added citations of a plain text file were no longer read. · fixed in 546056f97deda297e7c8b548d6e69d986c6d6096
- [nit] plugins/openspec/hooks/deliver-check.mjs:2951 — The path was passed as a glob pathspec, so a bracketed path could be skipped because of the numstat row of a binary sibling. · fixed in 546056f97deda297e7c8b548d6e69d986c6d6096
- [nit] plugins/openspec/hooks/deliver-check.mjs:2951,2960 — `-c color.diff=false` and the NUL-byte filter had no test. · fixed in 546056f97deda297e7c8b548d6e69d986c6d6096
- [praise] plugins/openspec/hooks/deliver-check.mjs:2934 — `addedLinesOf` tells headers from content by hunk position rather than by a `+++` prefix, so an added line starting with `++` is still read, pinned by a test and mutation M2.
- [praise] openspec/changes/train-citation-scan-added-lines/proof/red-new-tests.txt — The three AC-1 tests are recorded red on the base across checker, step and join, then green on fake and real git, with mutations turning the guard tests red.
- [nit] plugins/openspec/hooks/deliver-check.mjs:2953-2954 — No suite test pins the spawn-failure branch (`r.error`, e.g. ENOBUFS) or a failure of the `-U0` read alone (only the name list fails under `diff.orderFile`); the evidence verifier's unsaved probe covers both. Optional: add the probe's `git` wrapper case to release-note.test.mjs.
- [nit] plugins/openspec/hooks/deliver-check.mjs:2960 — `text !== null` also skips a file whose `git show` fails (e.g. head text over the 64 MiB buffer), a silent pass beside the new fail-closed diff; it behaves as the base did and evidence.md already names it as a follow-up.
- [praise] plugins/openspec/hooks/deliver-check.mjs:2950-2956,3029-3033 — The scan fails closed through the existing error state, so checker, step and join refuse with git's own message and no consumer needed new wiring.

### Summary
- 6 findings (0 blocking, 1 important, 5 nit) + 3 praise; open: F7, F8; fixed: F1, F2, F3, F4; refuted: none
