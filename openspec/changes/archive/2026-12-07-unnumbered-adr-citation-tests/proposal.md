<!-- devkit-stage proposal result=passed attempt=1 commit=6c41380032e20b020346f02e35adf19d3aef3706 -->
# Proposal

Change: `unnumbered-adr-citation-tests` · Date: 2026-12-07 · Owner: the coordinator, under the owner's delegation · Script: `devkit-lite` (no `design.md`) · PRD / tech spec: n/a · Requirements: [requirements.md](requirements.md) · Plan base: `origin/main` 1f341437.

## Why

The train's join numbers a change's unnumbered ADR and rewrites `ADR [<slug>]` to `ADR <NNNN>` in every tracked text file outside `openspec/changes/` but test files (ADR 0034 decision 3, ADR 0040 decision 1; `holdsCitations` and `rewriteCitations` of `plugins/openspec/hooks/deliver-check.mjs`), so a test that reads such a document and pins only the slug form is green on its branch and red on the train's head. `push-after-refused-commit` hit it (2026-12-06): T14 of `refused-commit.test.mjs` went red only on the simulated train head (ADR 0046); nothing on the branch says so before that late, costly run.

## What Changes

- New suite test file `plugins/openspec/hooks/unnumbered-adr-citations.test.mjs`. For each unnumbered record in a folder of `ADR_DIRS` (`docs/adr`, `docs/decisions`; a `.md` file directly in the folder whose name does not start with four digits and a dash, the index `README.md` / `index.md` aside), it lists the test files under `plugins/` and `scripts/` that hold the record's bracketed slug (`[<slug>]`, or its RegExp-escaped form `\[<slug>\]`), hold no numbered form (no call of `rewriteCitations` and no `\d{4}` alternative), and name as a string literal the path of a real file of the tree that cites the record (`ADR [<slug>]`) and that `holdsCitations` keeps in scope. Its repository case fails on a non-empty list, one line per entry naming the test file, the slug and the document. It reads `holdsCitations`, `rewriteCitations` and `ADR_DIRS` from `deliver-check.mjs` and edits none of them.
- `scripts/test-map.json`, in the same commit: the new file joins `files["plugins/openspec/hooks/deliver-check.mjs"]` (it imports the script) and `scanners` (it reads every test file under `plugins/`, so a change that adds or edits a test file runs it at every gate, ADR 0037).
- `plugins/openspec/hooks/test-suite.test.mjs`: the two cases that pin those lists take the new file (`fast-suite AC-8 ...` pins `map.scanners`; `test-map-hub-links AC-4 ...` pins the `deliver-check.mjs` key through `KEPT_HUB_READERS`).
- No product script, ADR, schema or document changes. No test that cites a numbered ADR is rewritten.

## Acceptance criteria

- AC-1: `slug-only-test-fails`: with an unnumbered ADR on the branch and a document citing it, a test file that reads that document and holds only the slug citation is listed and the suite test fails, naming the test file and the slug.
- AC-2: `both-forms-pass`: a test file that reads the document and holds the slug form and the numbered form (or `rewriteCitations`) passes.
- AC-3: `numbered-only-not-this-tests-job`: a test file holding only a numbered citation is not listed (it already fails on the branch).
- AC-4: `main-passes`: with no unnumbered ADR in the tree the test passes, and it passes on the repository at the change's head.
- AC-5: `no-false-list-of-fixtures`: a test file that holds the slug only as data it writes into a fixture repository and reads no real document citing the record is not listed.
- AC-6: `map-and-checks`: the new file is in `scripts/test-map.json`; `python3 scripts/check.py` and the `--own-files` run pass.

## Non-goals

- Rewriting the existing tests that cite numbered ADRs.
- Changing the join, `rewriteCitations`, `holdsCitations` or the train.
- Detecting a citation by anything but the `ADR [<slug>]` form (the `<slug>.md` file form is out of scope).

## Capabilities

### New Capabilities

### Modified Capabilities
- `test-suite`: one ADDED requirement, the suite check that fails a test file pinning only the slug form of an unnumbered ADR's citation in a document it reads (beside the existing "Production scripts reach git only through the seam" check).

## Impact

- `plugins/openspec/hooks/` (tests only): one new test file; `test-suite.test.mjs` takes the new file in two pinned lists.
- `scripts/test-map.json`: one `files` value and one `scanners` value.
- Packs: none released (`release.md`: `packs: []`).
- Dependencies: ADR 0034 decision 3 and ADR 0040 decision 1 (the rewrite this guard anticipates), ADR 0036 and ADR 0037 (the map, its `scanners` and `direct` tiers), ADR 0046 (the train-head gate that found T14 late). All accepted; no open decision is touched. No ADR is needed: the change applies these decisions and amends none.
- Overlap: none with `change-loop.mjs`, `deliver-check.mjs` (read only) or `scripts/test-suite.mjs`.

## Exit criteria

- `openspec validate unnumbered-adr-citation-tests --type change --strict` passes.
- Phase gate: `node scripts/test-suite.mjs --own-files --direct && python3 scripts/check.py`; evidence gate after the last base merge: `node scripts/test-suite.mjs --own-files && python3 scripts/check.py`, each selective part its own `pass` row of `evidence.md` with its `selected` and `suite:` lines.
