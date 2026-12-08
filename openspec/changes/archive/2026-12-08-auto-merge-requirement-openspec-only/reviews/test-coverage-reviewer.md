Verdict: approved
Commit: 68ee035843cb5b74215c34de82763e1aca1f68b4

## Coverage analysis — auto-merge-requirement-openspec-only (origin/main...HEAD)

### Findings
- [nit] plugins/openspec/hooks/delivery-train-next.test.mjs:836-841 — The scenario pin checks only the four scenario names, not their WHEN/THEN; a rewritten THEN (e.g. disable instead of enable on the openspec-only archive) stays green. Behavior itself is held by the existing 'train AC-22 openspec-only' tests (lines 740, 757).
- [nit] scripts/test-map.json — No map entry ties openspec/specs/delivery-train/spec.md to delivery-train-next.test.mjs, so a later edit to only that spec is not selected by --own-files; only the whole suite (train, main) catches a drop of the exception. Inherited, not a gap of this change.
- [praise] openspec/changes/auto-merge-requirement-openspec-only/proof/red.txt — The pin was shown red for both reads (delta deleted so canonical is read, and exception paragraph removed from the delta), each with exactly one failing test; whitespace is normalised so it does not break on line rewrapping.

In-scope surfaces: plugins/openspec hooks test (spec-text pin), delivery-train spec delta.
Blocking gaps (8-10 without a plan): 0
Seams checked: spec text -> pin T1 (exact exception sentence, caught by includes assert); delta-or-canonical file choice -> caught by red.txt R1/R2; conducted-run openspec-only enable-auto-merge behavior (unchanged by this diff) -> caught by existing 'train AC-22 openspec-only' tests (mutation runs: 0).

### Well covered
- The exception sentence in the requirement, in the delta while active and in the canonical spec after archive, with red evidence for both paths.
- The unchanged runtime behavior (enable-auto-merge for an openspec/-only PR in a conducted run, boarding for mixed PRs) is already pinned at delivery-train-next.test.mjs:740 and :757.

### Summary
- 2 findings (0 blocking, 0 important, 2 nit) + 1 praise; open: F1, F2; fixed: none; refuted: none
