# Release note

packs: []

## A suite test fails a test that pins only the slug citation of an unnumbered ADR

- Repository: `plugins/openspec/hooks/unnumbered-adr-citations.test.mjs` lists, for each unnumbered ADR of
  `docs/adr/` or `docs/decisions/`, the test files that name a document citing it as `ADR [<slug>]` and hold
  only that slug form, with no `rewriteCitations` call and no `\d{4}` alternative, and fails naming the test
  file, the slug and the document. Such a test is green on its branch and red on the train's head, where the
  join rewrites the document's citation to the number. The file is in `scripts/test-map.json` under the
  `deliver-check.mjs` key and the `scanners`, so a change that adds or edits a test file runs it at every
  gate. No pack changes.
