<!-- devkit-stage requirements result=passed attempt=1 commit=152509db24219de229a45babdf64675e1c83f0c0 -->
# Requirements

## Request

> The citations of a change are the `ADR [x]` citations on the lines the branch adds (`git diff <merge-base>..<head>`, added lines, in the files that hold citations), not the whole text of every changed file: a branch that edits a file already holding an illustrative citation on the base is no longer refused by the delivery step or the train join for a citation it never wrote. The citation still standing (`citedAt`), the rewrite and the numbers given back keep reading whole files. Test: a changed spec holding `ADR [feat]` on the base with a new unrelated line passes; a branch that adds a line citing `ADR [other]` with no `docs/adr/NNNN-other.md` on the base is still refused; the existing scanner tests stay green.

## Assumptions

- Grill: answered by the coordinator, who holds the owner's delegation for routine choices in this round; the owner approved this change today as its own change (train 121 refused PR 577 at the join for illustrative citations it never wrote: four canonical specs hold 55 examples; train 70 refused PR 318 the same way).
- The defect is one function: `citationsOf` in `plugins/openspec/hooks/deliver-check.mjs` reads `reader.file(head, path)` for every changed file that `holdsCitations`. Both the delivery step (`deliver-check`, which skips the refusal when the project runs a train) and the train join (`release-merge.mjs`, via `state.citations.unlanded`) read its result, so one edit fixes both.
- The change reads the added lines only: `git diff <mergeBase>..<head>` of each file that `holdsCitations`, the lines starting `+` but not `+++`. The note's changelog text (`noteText`) is still read whole. A removed line's citation is not read. A rename counts as the file changed under its new name (`--no-renames` as today: an added file is all added lines).
- `citedAt`, the rewrite of the step and the join, the numbers given back and `maskRelease` keep reading whole files; no other function changes.
- The spec delta MODIFIES the requirement "A citation lives in every text file but tests and fixtures" in `change-delivery`: its "read for the citations of a change" clause names the added lines; every existing scenario stays and one is added for the example-on-the-base case. No canonical spec and no doc holding `ADR [x]` examples is edited by this change (its own PR is joined by the old scanner); deltas under `openspec/changes/` are fine.
- The tests pinning `citationsOf` and `unlanded` are listed in the plan before any test is edited: `release-merge.test.mjs`, `delivery-train-boarding.test.mjs`, `deliver-check-own-files.test.mjs`, `release-note.test.mjs`; the plan says which, if any, pin the whole-file read and move to the added-line read in the same commit. One test per guard, negatives included: an added line cited is refused; a base-only example passes; a removed line's citation is not read.

## Acceptance criteria

<!-- Stable ids, observable and testable. -->
- AC-1: A branch that edits a file already holding `ADR [feat]` on the base, adding only an unrelated line, has no unlanded citation (the step does not block, the join does not refuse).
- AC-2: A branch that adds a line citing `ADR [other]`, with no `docs/adr/NNNN-other.md` on the base, is still refused with `ADR [other] is cited but has not landed on main`.
- AC-3: A citation only on a line the branch removes is not read.
- AC-4: `citedAt`, the rewrite and the numbers given back still read whole files; the existing scanner tests stay green (the four test files named above).
- AC-5: The `change-delivery` requirement names the added lines and keeps every scenario, with one new scenario.

## Out of scope

- Any other reader of citations (`citedAt`, the rewrite, the give-back, `maskRelease`).
- Editing the canonical specs or docs that hold illustrative `ADR [x]` examples.
- The train's other scans.
