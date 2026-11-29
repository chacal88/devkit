# Release note

packs:
- devkit-openspec: minor
- devkit-core: patch
- devkit-compozy: patch

marketplace: minor

## a merge of the base stales only on the branch's own lines, and the suite holds its pace

- **devkit-openspec**: a merge of the base, and the base commits it brings in, stale the evidence
  and the reviews on an own file only when the merge changed the lines the branch changed there
  (ADR [fast-suite-own-files-by-content], amending ADR 0025). A base edit to other lines of a shared
  document, a stack's merge that re-brings the branch's text, or base commits that change a line and
  put it back no longer restart the evidence and the review. A moved, binary or deleted own file, a
  file resolved by hand, or a failed git read still stales them. `deliver-check` and its `--ci` entry
  give the same verdict. The `unit-tests` stage of the `devkit` and `devkit-lite` scripts runs the
  project's declared `devkit.tests.unit` command, not "the whole suite" (ADR [fast-suite]).
- **devkit-core**: the test runner runs the declared unit command as the project declares it.
- **devkit-compozy**: the CompozyOS test-runner agent regenerated from that text.
- Repository: `node scripts/test-suite.mjs` runs at most three quarters of the cores at once and
  holds the next file while the load average is at or above the core count (`--concurrency=<n>`
  fixes the pool), the fake `gh` of the tests answers without a Node start, `gitRepo()` copies one
  repository template, the slowest test files are split, and the keys of the six hub scripts in
  `scripts/test-map.json` list only the tests that import or run them (four of the six still
  list more than half the suite's files, so the direct tier below is what shortens a phase gate). A
  change to a test file or a
  fixtures module also runs the map's new `scanners`, a change to `openspec/roadmap.md` or
  `openspec/config.yaml` runs every test that reads it, and every agent file maps to its readers.
  A phase gate runs `node scripts/test-suite.mjs --own-files --direct`, the direct tier: an own file
  with a `direct` entry in the map runs only the test files written for it, an own test file runs
  itself and the scanners, and any other own file runs what `--own-files` runs (ADR [fast-suite]).
  The last phase's gate, the evidence and a run after a base merge run the full `--own-files`, and
  the train still runs the whole suite. `openspec/config.yaml`'s `Gates:` line tells each plan which
  command each gate names.
  The whole suite, a typical change's direct gate and its evidence gate take the minutes the
  documents state; the whole
  suite stays above 5 minutes, whose floor at the runner's cap `CONTRIBUTING.md` gives, and the
  direct gate of a change on `change-loop.mjs` stays above 2 minutes, since it cannot end before its
  largest test file (a later change, `slow-files-split-2`, splits the four slowest).
