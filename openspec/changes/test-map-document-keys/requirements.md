<!-- devkit-stage requirements result=passed attempt=1 commit=110482ee479227c1d3c672fec549d37664c554b5 -->
# Requirements

## Request

> test-map-document-keys (after: test-map-adr-amendments) — declared by the retro of test-map-adr-amendments (2026-12-08): the change mapped only ADR 0017, so an edit of any other document that a test reads still selects no test (rule S6 of `scripts/test-suite.mjs`); a test of the test map: every `docs/**/*.md` path a test reads is a key in `scripts/test-map.json` or is listed as deliberately left out (such as the slow reader kept out under the `test-map-hub-links` rule); its test: a document read by a test and absent from both is reported, red when the rule is removed

## Assumptions

- Grill: answered by the coordinator, who holds the owner's delegation for routine choices in this round.
- A "document a test reads" is a tracked `docs/**/*.md` file whose path appears in a `*.test.mjs` file under `plugins/` or `scripts/`, either as one literal `docs/...md` string or as the argument form `'docs', 'sub', 'name.md'`. Paths that name no file on disk (the fixture documents the tests write into temporary folders) do not count. Reads built at run time (a folder listing, a name prefix) are not found; that limit is written in the test's header.
- On main today (grep, 2026-12-08): 27 of the 64 documents under `docs/` are read by a test; 15 have an exact key in `scripts/test-map.json` and 12 have none.
- Each of the 12 is resolved in this change. A document with a fast reader gets its key, listing the fast readers only (a document key lists no slow test: the `test-map-hub-links` rule pinned by `plugins/openspec/hooks/test-suite.test.mjs`). A document read only by slow tests is left out on purpose, listed with its reason.
- The deliberate exclusion list lives in the new test file, `plugins/openspec/hooks/test-map-documents.test.mjs`, as one constant: each entry is a document path and the reason. An entry is stale, and reported, when the document gains a key, is no longer read, or has a fast reader.
- "Key" means an exact key of `files`, listing at least one suite test (the criterion of `plugins/openspec/hooks/test-map-skills.test.mjs`); a folder key does not count.
- No change to `scripts/test-suite.mjs`: rule S6 stays as it is; the map and the new test close the gap.

## Acceptance criteria

- AC-1: On main with this change, every document a test reads is an exact key of `files` in `scripts/test-map.json` or is an entry of the exclusion list, and the new test passes.
- AC-2: A document read by a test and in neither place is reported by the test with its path (red with a document unkeyed and unlisted, green when keyed or listed); a key with an empty list counts as absent.
- AC-3: The check is red when its rule is removed: with the checker neutralised the test of AC-2 fails, shown once by a scratch edit.
- AC-4: An exclusion entry that has a key, is read by no test, or is read by a fast test is reported as stale.
- AC-5: The 12 documents the test reported on main before any map edit are listed in the plan, and each ends with a key or an exclusion entry in this change.
- AC-6: No behaviour changes: `scripts/test-suite.mjs` and every other test are untouched, and the hub-links pin (a document key lists no slow test) still passes.

## Out of scope

- Documents outside `docs/` (root Markdown files, `openspec/`), and runtime-built reads.
- Making the slow readers fast, or keying a slow-only document to an unrelated test.
- Any change to the selection rules S1–S8.
