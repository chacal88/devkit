Verdict: rejected
Commit: 2265d4ddd12f404a9bb48c9b4ae2c5d9d13a3a82

## Quality review — train-citation-scan-added-lines (round 1)

### Findings
- [important] plugins/openspec/hooks/deliver-check.mjs:2949 — The citation gate now fails open: `git diff -U0` honours `diff.external`, `GIT_EXTERNAL_DIFF` (user-level too, e.g. difftastic) and textconv, so no `@@`/`+` line is parsed and an unlanded `ADR [other]` passes checker, step and join (reproduced: with `diff.external=true` or `GIT_EXTERNAL_DIFF=true` the patch is empty, exit 0; a textconv rewrites the added text), while the base code read the blob and was unaffected; tasks.md H-1 names a repository setting as a limit but not that the check silently turns off. Fix: pass `--no-ext-diff --no-textconv` (add both to the diff flag table of scripts/git-fake.mjs, a plan revision) with a real-git test that sets `diff.external`.
- [nit] plugins/openspec/hooks/deliver-check.mjs:2954 — `--numstat` calls a file binary by gitattributes too (`*.md -diff` or `binary` prints `-\t-` for a plain text file), so its added citations are no longer read although the base code read and refused them; either keep the NUL-byte notion of binary or state this in the comment and release note.
- [nit] plugins/openspec/hooks/deliver-check.mjs:2954-2955 — The path is passed as a glob pathspec: `--numstat -- '[ab].md'` also returns the row of a changed binary `a.md`, which skips `[ab].md` and its citations (reproduced; matters only for bracketed paths with a matching sibling); one `-U0` and one `--numstat -z` call over all paths, matched by exact name, would fix it and drop the two spawns per file.
- [nit] plugins/openspec/hooks/deliver-check.mjs:2949,2956 — Two guards have no test although requirements.md asks one per guard: `-c color.diff=false` (without it `color.diff=always` yields no parsed line) and the NUL-byte filter on the added text (reachable only with a NUL beyond git's first 8000 bytes).
- [praise] plugins/openspec/hooks/deliver-check.mjs:2933-2942 — `addedLinesOf` tells headers from content by hunk position rather than by a `+++` prefix, so an added line starting with `++` is still read, and a dedicated test with mutation M2 pins it.
- [praise] openspec/changes/train-citation-scan-added-lines/proof/red-new-tests.txt — The three AC-1 tests are recorded red on the base across checker, step and join, then green on fake and real git, with mutations turning the guard tests red.

### Summary
- 4 findings (0 blocking, 1 important, 3 nit) + 2 praise; open: F1, F2, F3, F4; fixed: none; refuted: none
