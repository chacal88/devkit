<!-- devkit-stage requirements result=passed attempt=2 commit=6c52fde84ab603b08f8b545cc84188d3e16d29f8 -->
# Requirements

## Request

> declared by the retro of test-map-document-keys (2026-12-09): adding or moving a test file does not run the document-key check; `scripts/test-map.json` lists `plugins/openspec/hooks/test-map-documents.test.mjs` under `scanners`. Test: the map's scanner list names it, red when dropped.

## Assumptions

- Grill: answered by the coordinator, who holds the owner's delegation for routine choices in this round.
- Being a scanner means rule S8 of `scripts/test-suite.mjs`: the file runs whenever any test file or fixtures module under `plugins/` is added, moved or deleted (G1 to G3), in every `--own-files` run, besides its own selection.
- `scripts/test-map.json` lists five scanners today (`git-seam`, `guard`, `test-suite`, `test-tmp`, `unnumbered-adr-citations`, all under `plugins/openspec/hooks/`); this change adds `plugins/openspec/hooks/test-map-documents.test.mjs` as the sixth, since its document-key check reads every test file under `plugins/` and `scripts/`.
- The pin already exists: `plugins/openspec/hooks/test-suite.test.mjs`, test `fast-suite AC-8 the repository's map lists the scanners, the live files' readers and every agent file` (`deepEqual` on `map.scanners`, five names). This change edits that assertion to the six names, in the map's order (`git-seam`, `guard`, `test-map-documents`, `test-suite`, `test-tmp`, `unnumbered-adr-citations`); that edit is the pin, red when the entry is dropped. No new test is added (option (a) of the reopened question, answered by the coordinator's delegation).
- No change to `scripts/test-suite.mjs`; no selection rule changes.

## Acceptance criteria

<!-- Stable ids, observable and testable. -->
- AC-1: `scanners` in `scripts/test-map.json` names `plugins/openspec/hooks/test-map-documents.test.mjs`, and the edited pin passes.
- AC-2: The pin is red when that entry is dropped from the map (shown once by a scratch edit under the slot).
- AC-3: `node scripts/test-suite.mjs --own-files --direct` on the branch selects the documents test because the map changed; the `selected` line is the proof.

## Out of scope

- Any change to rule S8 or to `scripts/test-suite.mjs`.
- A second, duplicate pin in `test-map-documents.test.mjs`.
