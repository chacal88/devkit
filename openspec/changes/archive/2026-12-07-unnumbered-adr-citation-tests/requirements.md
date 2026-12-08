<!-- devkit-stage requirements result=passed attempt=1 commit=none -->
# Requirements

## Request

> unnumbered-adr-citation-tests (after: push-after-refused-commit) — found by push-after-refused-commit (2026-12-06): T14 of `refused-commit.test.mjs` held the citation `(ADR 0048)` and went red only on the simulated train head, where the join numbers the ADR and rewrites its citations in documents. A test that reads a document citing the change's own unnumbered ADR holds the slug form and the numbered form; a suite test lists the tests that read such a citation and fails one that holds only the slug.

## Assumptions

- Classification: domain=process type=test flags=[] (taken from the roadmap line; no product behaviour changes).
- Script `devkit-lite`, reason `small`: the change adds one suite test file and edits tests that need it; it touches no product code and no contract.
- The hazard: the train's join numbers a change's unnumbered ADR (`docs/adr/<slug>.md` becomes `docs/adr/<NNNN>-<slug>.md`) and `rewriteCitations` in `plugins/openspec/hooks/deliver-check.mjs` rewrites `ADR [<slug>]` in tracked text files outside `openspec/changes/`. A test that reads such a document and pins the slug form passes on the branch and fails on the simulated train head; one that pins only the number fails on the branch.
- The new suite test lives in `plugins/openspec/hooks/` beside the others and is listed in `scripts/test-map.json` in the same commit (`CLAUDE.md` rule).
- The test reads the working tree: for each unnumbered record in `docs/adr/` and `docs/decisions/` (`ADR_DIRS`) it takes the tracked documents that cite it (`ADR [<slug>]`, as `holdsCitations` scopes them) and the test files (`*.test.*`) that read one of those documents and hold the slug citation as a literal. On `main` no record is unnumbered, so the test finds none and passes; it bites on a branch that carries its own unnumbered ADR.
- A test file "holds both forms" when it also builds or matches the numbered form (a call of `rewriteCitations` or a `\d{4}` alternative), as T14 of `refused-commit.test.mjs` does today.
- No ADR is needed: the change adds a guard that applies ADR 0034 decision 3 and ADR 0040 decision 1 unchanged and amends none.
- Overlap named for the coordinator: none with `change-loop.mjs`, `deliver-check.mjs` (read only, no edit) or `test-suite.mjs`.

## Acceptance criteria

- AC-1: `slug-only-test-fails`: with an unnumbered ADR on the branch and a document citing it, a test file that reads that document and holds only the slug citation is listed and the suite test fails, naming the test file and the slug.
- AC-2: `both-forms-pass`: a test file that reads the document and holds the slug form and the numbered form (or `rewriteCitations`) passes.
- AC-3: `numbered-only-not-this-tests-job`: a test file holding only a numbered citation is not listed (it already fails on the branch).
- AC-4: `main-passes`: with no unnumbered ADR in the tree the test passes, and it passes on the repository at the change's head.
- AC-5: `no-false-list-of-fixtures`: a test file that holds the slug only as data it writes into a fixture repository and reads no real document citing the record is not listed.
- AC-6: `map-and-checks`: the new file is in `scripts/test-map.json`; `python3 scripts/check.py` and the `--own-files` run pass.

## Out of scope

- Rewriting the existing tests that cite numbered ADRs.
- Changing the join, `rewriteCitations` or the train.
- Detecting a citation by anything but the `ADR [<slug>]` form.

## Questions asked

Taken from the roadmap line and the files (ADR 0034, ADR 0040, `deliver-check.mjs`, T14 of `refused-commit.test.mjs`); the owner types nothing in this session and the coordinator answers under the owner's delegation. No open question.
