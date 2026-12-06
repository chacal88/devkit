Verdict: approved
Commit: cdf2a445e08e86a84c0078a8b1a6e33fa2395a6f

## Coverage analysis — criteria-reader-shapes-and-root-fixture (round 1, origin/main...HEAD, two test files)

In-scope surfaces: plugins/openspec/hooks (deliver-check-items.test.mjs, roadmap-named.test.mjs)
Blocking gaps (8-10 without a plan): 0
Seams checked: criteriaIds line pattern `^[-*][ \t]+(?:\*\*)?AC-n` (deliver-check.mjs:912) → caught by the new `item 4: criteriaIds reads no id from a numbered item, ...` test (mutations (a) leading-whitespace, (b) numbered, (c) table pipe each turned it red, proof/mutation-criteria-ids.txt); unreadable-action fixture → caught by `round-29 AC-4 an alpha change whose action cannot be read ...` (the old chmod fixture fails as uid 0, the directory fixture passes as uid 0 in docker, proof/root-run.txt, proof/mutation-root-fixture.txt) (mutation runs: 0 by this review; the change's own recorded runs read)

### Findings
- [nit] fixture comment: roadmap-named.test.mjs (`realGit(t); // R-unreadable ...`) says the fake gives the same outcome but the test still forces real git; the comment is the only record, harmless but it keeps the test off the fake path.

### Well covered
- Reader shapes: each of the three shapes is asserted alone (one line each) plus the combined input with a real item, so a loosened pattern for any one shape fails on its own line and the real item guards against a reader that returns nothing.
- Root runner: the fixture no longer depends on file mode; a directory in place of `.openspec.yaml` fails the read with EISDIR for any uid, with root evidence recorded.
- Scope: deliver-check.mjs untouched; no test-map edit needed (no file added or moved).
