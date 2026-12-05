Verdict: approved
Commit: c339d50f42a9b73579cfeb4d10469265217163d3

## Coverage analysis — project-archive-rewrite-links (origin/main...HEAD)

### Findings
- [nit] plugins/openspec/hooks/project-loop.mjs:584 — [3] The root argument of the new call is not pinned: every test runs `archive` with cwd equal to the slice checkout, so `rewriteArchivedLinks(start, slice)` or `(cwd, slice)` stays green, while `archive billing` run from the main checkout would move the folder and then exit 3 with `no archived folder of billing`; the code as written is correct. Write in: plugins/openspec/hooks/project-loop-rounds.test.mjs, a variant of T-1 that calls `lp(t.main, ['archive', 'billing'])` and reads the rewritten business.md in the worktree.
- [nit] plugins/openspec/hooks/project-loop.mjs:585 — [4] The catch-all is only exercised with the helper's ArchiveLinksError (two archived folders): narrowing it to `e instanceof ArchiveLinksError` and rethrowing the rest keeps T-2 green, and a read or write error after the move would then still exit 3 but without saying the folder was already moved, which proposal.md and tasks.md H-1 promise for any error. Write in: plugins/openspec/hooks/project-loop-rounds.test.mjs, beside T-2, with a non-helper failure (for example a dangling `.md` symlink in the slice folder, which makes statSync throw; not run here), asserting `already moved` in `error`.
- [praise] plugins/openspec/hooks/project-loop-rounds.test.mjs:414 — T-1 protects the new seam through `main`: it compares the whole archived business.md (left-the-folder link rewritten, in-folder and https links untouched), the exact key list, body and empty stderr, and red-1.txt shows it red on the link text before the code.
- [praise] plugins/openspec/hooks/project-loop-rounds.test.mjs:426 — T-2 protects the failure path: exit 3, the helper's message and `already moved` in `error`, the reply, stderr, the move not undone and both archived files unchanged; red-1.txt shows it red with exit 0 before the code.

In-scope surfaces: `plugins/openspec` hooks (`project-loop.mjs#archiveCommand`, `project-loop-rounds.test.mjs`), `scripts/test-map.json`.

Blocking gaps (8-10 without a plan): 0

Seams checked (mutation runs: 0):
- import and call of `rewriteArchivedLinks` after the move -> caught by T-1 (whole-file equality on business.md) and T-2 (exit code)
- root argument of the call -> caught when it points at no archived folder from the slice checkout; the choice between `root`, `start` and `cwd` is not distinguished (F1)
- failed rewrite becomes the usage error (exit 3, `error`, reply, stderr, move kept) -> caught by T-2
- catch breadth for errors other than the helper's own -> gap (F2)
- unchanged success output -> caught by T-1 (key list, deep equality, empty stderr) and by the existing `project-loop archive: with every stage settled it archives the folder on the branch`
- rewritten records against the ADR review staleness rule (`guard.mjs#sliceReviewStale`) -> read only: it compares commits under the design, ADR and decision folders, which the rewrite of the moved slice folder does not write
- `scripts/test-map.json` `files` entry for `archive-links.mjs` -> configuration, the added value is present; `direct` entry unchanged as planned

### Well covered
- Link rewrite on the slice archive (AC-1, AC-2) and unchanged output (AC-3): T-1.
- Failed rewrite after the move (AC-4): T-2.
- The helper's own link parsing is not changed by this diff and has its own suite, `archive-links.test.mjs`.

### Runs and evidence
- One name-filtered run of `project-loop-rounds.test.mjs` through `scripts/test-suite.mjs` (the two new tests and the two existing `project-loop archive` tests): 4 tests, 4 pass, 0 fail, exit 0.
- Saved evidence read: `red-1.txt` (both new tests red before the code), `real-run-success.txt` and `real-run-failure.txt` (real git and openspec on both paths), the tail of `gate-1.4.txt` (8 files, 498 pass) and of `gate-2.2.txt` (58 files, 3768 pass); `gate-2.2.txt` was not read whole, by instruction.

### Summary
- 2 findings (0 blocking, 0 important, 2 nit) + 2 praise; open: F1, F2; fixed: none; refuted: none
