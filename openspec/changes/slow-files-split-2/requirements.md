<!-- devkit-stage requirements result=pending attempt=1 commit=none -->
# Requirements

## Request

> slow-files-split-2 (after: fast-suite) — the direct tier of a change on `change-loop.mjs` (`node scripts/test-suite.mjs --own-files --direct`) took 394.9 s beside another gate, against the 120 s that fast-suite's AC-3 asked, because a run cannot end before its largest selected file (fast-suite's `proof/gate-pair.txt`, task 3.9): `change-loop-compozy` 383 s, `change-loop-declared` 342 s, `change-loop-remote-state` 324 s and `change-loop-remote` 295 s. Split those four files of `plugins/openspec/hooks/` at their section headings into `<name>-<part>.test.mjs` parts of at most 120 s each, with shared helpers in `<name>-fixtures.mjs`, the same test names and the same test count, and update `scripts/test-map.json` (`files`, `slow` and `direct`) and the tests that pin the split stems, so that the direct tier of a change on `change-loop.mjs` gets near 150 to 180 s, measured the same way as fast-suite's `proof/gate-pair.txt`.

## Assumptions

<!-- Each confirmed by the owner. Literal paths, fields, names. -->
- 

## Acceptance criteria

<!-- Stable ids, observable and testable. -->
- AC-1: 

## Out of scope

- 
