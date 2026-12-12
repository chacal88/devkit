<!-- devkit-stage evidence result=passed attempt=1 commit=13c29b9111a3a9fcfe61b0ef4a8af68deb431014 -->
Commit: 13c29b9111a3a9fcfe61b0ef4a8af68deb431014

# Evidence

Change: `sweep-absence-phrase-test` · Date: 2026-12-12 · Script: `devkit-lite`

## Verification

The verifier ran no test file. The test runs below were made earlier under the machine's test slot, and the verifier
read their saved output under `proof/`. The verifier itself ran `python3 scripts/check.py`,
`openspec validate sweep-absence-phrase-test --type change --strict`, git reads, greps and a read of the map's entries.

The final evidence gate ran at `6d6f763a` (header of `proof/evidence-gate-own-files.txt`). From there to the verified
commit, `git diff --stat 6d6f763a HEAD` lists only `merge-check.json` of this change (7 lines), and
`git diff --name-only 6d6f763a -- plugins docs scripts` and the untracked list of those folders are empty. So no product
file changed after the gate. The uncommitted work is all under `openspec/` (the ticks of 1.8 and 1.9 in `tasks.md` and
the three `proof/evidence-*` files). `origin/main`, as last fetched (`d38f61f0`), is merged at `ab29120f`.

History of the gate: the first evidence gate was red (4690 of 4691 tests,
`proof/evidence-gate-own-files-first-red.txt`). A second map pin that the plan had missed, the `direct` entries list in
`test-suite.test.mjs`, did not yet name the new test. Commit `d3c71948` fixed it, the plan was re-approved
(`6d6f763a`), and the gate then ran green.

### Gates

| Gate | Command | Result |
| --- | --- | --- |
| 1.8 evidence gate | `node scripts/test-suite.mjs --own-files` | pass: run with `TMPDIR=/var/tmp/d`, concurrency 3, at `6d6f763a`, exit 0; the 69 `selected` lines, `removed-reader-prose.test.mjs` among them, are in `proof/evidence-gate-own-files.txt`; `suite: 69 files, 4691 tests, 4691 pass, 0 fail, 1297.6s, concurrency 3` |
| 1.9 gate | `python3 scripts/check.py` | train: proven by the train record (`devkit.delivery.train` on `origin/main` names it as a part and this change does not edit that key; `proof/evidence-check.txt` also holds `all checks passed`, `exit: 0`, and this verification ran it again: exit 0) |

### Other recorded runs

| Run | What was run and where | Result |
| --- | --- | --- |
| 1.2 map entries | The seven lines of `proof/map-entries.txt`: the new test in the `files` entry of the four scanned paths and in the `direct` entry of the three scripts, each line reading `true true`; the verifier read the same seven memberships from `scripts/test-map.json` | pass: 7 of 7 |
| 1.3 red on the base comment | The new test file alone, before the comment fix (`proof/red.txt`) | pass: red as the plan expects, exit 1, 7 tests, 6 pass, 1 fail; the failing test is AC-3, naming `plugins/openspec/hooks/deliver-check.mjs:3253` and the text `the conductor's reason` |
| 1.5 green after the fix | Three runs in `proof/green.txt`: the new test, `test-map-documents.test.mjs`, and the `test-map-hub-links` tests of `test-suite.test.mjs` | pass: exit 0 in each; 7 of 7, 10 of 10 and 6 of 6 |
| 1.6 mutation, both excuses off | Scratch edit of the new test, restored after (`proof/mutation-no-excuse.txt`) | pass: red as the plan expects, exit 1, 5 pass, 2 fail (AC-2, and AC-3 naming `docs/openspec-flow.md`) |
| 1.6 mutation, comment lines not joined | Same, `proof/mutation-no-join.txt` | pass: red as the plan expects, exit 1, 4 pass, 3 fail (the wrapped phrase, AC-2 and the unclosed block comment) |
| 1.6 mutation, quotes ignored | Same, `proof/mutation-no-quotes.txt` | pass: red as the plan expects, exit 1, 6 pass, 1 fail (the string literal) |
| 1.7 scope and validation | `proof/scope.txt`; the verifier re-ran `openspec validate` | pass: the four product files the plan names and no other under `plugins/`, `docs/`, `scripts/`; the change is valid |

One difference from the text of `tasks.md`: the runs of 1.3, 1.5 and 1.6 used `TMPDIR=/var/tmp/d`; task 1.6 writes
`/var/tmp/ds`. The `cmp` of the restored file and the 7-passing run after the last restore, which task 1.6 asks for,
are appended at the end of `proof/mutation-no-quotes.txt`.

### Acceptance criteria

| AC | Criterion | What was done and observed, and where the proof is | Result |
| --- | --- | --- | --- |
| AC-1 | A test fails, naming the file and the text around the hit, when the flow page or a comment of one of the three scripts holds "the conductor's" or "conductor reads" naming a removed reader, a phrase wrapped over two lines included | Tests of `removed-reader-prose.test.mjs`, green in the evidence gate. Each scanned file: a hit added in turn to `docs/openspec-flow.md`, `deliver-check.mjs`, `release-merge.mjs` and `delivery-row.mjs` yields one new hit naming that file. Each phrase, with the text around it: full-line, block, trailing, document and upper-case cases. Wrapped: over line comments, a block comment and the document. An unclosed block comment is read; a string literal is not. A real failure on a repository file is in `proof/red.txt`, and `proof/mutation-no-join.txt` shows the wrapped case turning red without the join | pass |
| AC-2 | The same test passes on the text that names the roadmap conductor of ADR 0044 | The AC-2 test, green in the gate: "the conductor's tick" and "roadmap conductor reads", each in a comment and in the document, plus the wrapped "the conductor's / tick"; a text holding an excused form and a removed reader yields one hit. The repository scan passes while the flow page holds "by the conductor's tick (ADR 0044)". `proof/mutation-no-excuse.txt` shows the test turning red without the excuses | pass |
| AC-3 | The test passes on the repository's files, the stale comment of `deliver-check.mjs` corrected | The AC-3 test was red on the base comment (`proof/red.txt`) and green after the fix (`proof/green.txt`, then the evidence gate). The diff against `origin/main` changes one comment line of `deliver-check.mjs`, to "the loop's and the checker's reason"; the remaining "conductor's" in that script is the string `TRAIN_WAIT`, which names the roadmap conductor's tick | pass |
| AC-4 | `scripts/test-map.json` selects the new test when any of the four scanned files changes | Per file, the map's `files` entry holds the new test (`proof/map-entries.txt`, read again by the verifier): `docs/openspec-flow.md` yes; `deliver-check.mjs` yes; `release-merge.mjs` yes; `delivery-row.mjs` yes. The `direct` entry holds it for the three scripts. The gate's `selected` line shows the new test selected by `deliver-check.mjs`, the only one of the four this change edits; the other three rest on the check of the map's text. The tests of `test-suite.test.mjs` that pin these lists against the map are green in the gate | pass |

Outcome: verified. No defect found in the delivered behaviour; the difference from the task text is listed above.
