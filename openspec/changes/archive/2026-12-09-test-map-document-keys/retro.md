## Retro: test-map-document-keys

1. Went wrong: the change added the suite's 101st test file. `nestedTmpLimit(fileCount)` drops from 12 to 11 bytes at 101 files, so two tests of `test-suite.test.mjs` (a literal in T-2, the number in the `CONTRIBUTING.md` run-root paragraph pinned by T-5) failed on the tree the train joined, although the change's own gates were green: main held 99 files when they ran, and a sibling change landed a file first. Train 108 left the change red and it needed a fix cycle and a third review pass.
2. Better next time: a change that adds a test file reads the count thresholds the suite's tests pin (`nestedTmpLimit` changes at 101) after its last merge of the base, and a test that pins a number derived from the file count derives it from the function instead of a literal.
3. Remember: the suite's file count is an input of two tests; a new test file can turn them red only on the joined tree.

| # | Learning | kind | action | scope |
|---|---|---|---|---|
| 1 | A new test file crosses the 100-file threshold of `nestedTmpLimit` and breaks the tests that pin its number, visible only after a sibling change lands | process-friction | rule | project |
| 2 | The new document-keys test reads documents, so it should run whenever a test file is added or moved, as the other map scanners do | tooling | regression-gate | project |

## Proposed updates

### `docs/conventions.md` (project-rule)
A change that adds a test file under the suite's folders checks, after its last merge of the base, the file-count thresholds the suite's tests pin (`nestedTmpLimit` is 12 up to 100 files and 11 from 101); a test that pins a number derived from that count calls the function instead of a literal. One sentence in the test rules of the conventions (the owner's scope: the rule goes to `docs/conventions.md`, not to `CLAUDE.md`).
- before: (no rule on the suite's file count)
+ after: one new bullet after the one on error codes of failed filesystem calls: "A change that adds a test file under the suite's folders checks, after its last merge of the base, the file-count thresholds the suite's tests pin (`nestedTmpLimit` is 12 up to 100 files and 11 from 101); a test that pins a number derived from that count calls the function, never a literal."
- Answer: approved
- Applied: yes

### `scripts/test-map.json` (regression-gate)
Add `plugins/openspec/hooks/test-map-documents.test.mjs` to the map's `scanners`, so adding or moving a test file runs the check that every document a test reads is keyed or listed as left out (the plan names this as the follow-up).
- before: `scanners` lists the existing scanner tests and not `plugins/openspec/hooks/test-map-documents.test.mjs`
+ after: `scanners` also lists `plugins/openspec/hooks/test-map-documents.test.mjs`
- Answer: rejected: a scanners entry changes what the gate selects and needs its own red and green, so it goes to the roadmap line test-map-documents-scanner and not to an archive commit
