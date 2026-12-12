Verdict: approved
Commit: 81a624d5d64ba48b7056751ae1f6840c73f753a0

## Coverage analysis — sweep-absence-phrase-test (origin/main...HEAD)

### Findings
- [nit] scripts/test-map.json:186 — [4] AC-4, flow-page link: drop removed-reader-prose.test.mjs from files['docs/openspec-flow.md'] and no test goes red (the key keeps other readers, and M8 and DIRECT_ENTRIES pin only the three scripts), so a flow-page edit would skip the new test in the selective gate; the train's whole suite still catches it. Write in: plugins/openspec/hooks/test-suite.test.mjs:1539, add 'removed-reader-prose' to the 'docs/openspec-flow.md' readers list.
- [nit] plugins/openspec/hooks/removed-reader-prose.test.mjs:33 — [4] No case covers the backslash-escape skip of trailingComment: with it removed, the line const a = 'it\'s'; // the conductor's reason gives 0 hits instead of 1 (probed in memory) and no case holds an escaped quote. Write in: the same file, one assertOneHit line in the 'a string literal of a script is not read' test.
- [nit] plugins/openspec/hooks/removed-reader-prose.test.mjs:76 — [4] Only the first excuse has the 'excuse does not hide another hit' case: if the 'conductor reads' excuse widened to any block containing 'roadmap ', the text 'the roadmap conductor reads it; the conductor reads it' would give no hit and every test would stay green. Write in: the same file, the AC-2 test, one mixed block for 'conductor reads'.
- [nit] plugins/openspec/hooks/removed-reader-prose.test.mjs:37 — [2] Two silent misses are neither pinned by a case nor listed in the header's limits: a trailing comment with no space before // (x();// the conductor's reason) is not read, and the unbounded prefix excuse also passes "the conductor's ticket" (line 75); both give 0 hits when probed.
- [praise] plugins/openspec/hooks/removed-reader-prose.test.mjs:169 — The added-hit test drives the real scan over each of the four real files and requires exactly one new hit naming that file, so dropping a file from the scan or misrouting the doc and script readers turns it red.

In-scope surfaces: `plugins/openspec/hooks` (one comment of `deliver-check.mjs`, the new test, the pins of `test-suite.test.mjs`), `scripts/test-map.json`
Blocking gaps (8-10 without a plan): 0

Seams checked (mutation runs: 1, an in-memory probe of the reader helpers, no file written and no test file run):
- comment fix in `deliver-check.mjs` -> caught by `removed-reader-prose AC-3` (red at the base comment, `proof/red.txt`)
- map `files` of `deliver-check.mjs` -> caught by `test-map-hub-links AC-4` (`KEPT_HUB_READERS`, exact list)
- map `direct` of the three scripts -> caught by `fast-suite AC-8 the repository's map gives each hook script its direct entry`
- map `files` of `release-merge.mjs` and `delivery-row.mjs` -> caught by the repository `mapProblems` test (M8: a `direct` name must be listed in `files`); tasks.md says no test pins these two, which understates the coverage
- map `files` of `docs/openspec-flow.md` -> gap (F1)
- scan of each of the four files -> caught by the added-hit test
- comment forms and line join -> caught by the AC-1 and unclosed-block cases (`proof/mutation-no-join.txt`)
- the two excuses -> caught by AC-2 and AC-3 (`proof/mutation-no-excuse.txt`), scope of the second excuse open (F3)
- quote spans -> caught by the string-literal case (`proof/mutation-no-quotes.txt`), escape branch open (F2)

Suite result was taken from the saved evidence gate (69 files, 4691 pass, 0 fail); nothing was re-run.

### Well covered
- A hit in each comment form and in the flow page, upper case and the typographic apostrophe: the first AC-1 case.
- A phrase wrapped over two lines, with the negative of a code line ending the block: the wrap case.
- A non-empty read of each script: the AC-3 test asserts at least one comment block per script.

### Summary
- 4 findings (0 blocking, 0 important, 4 nit) + 1 praise; open: F1, F2, F3, F4; fixed: none; refuted: none
