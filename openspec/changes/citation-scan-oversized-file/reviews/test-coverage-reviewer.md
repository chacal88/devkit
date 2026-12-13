Verdict: approved
Commit: 5b21722c3a729d9c5ce96191b75e5deac044cbcb

## Coverage analysis — citation-scan-oversized-file (scoped re-review, a86ce845..HEAD)

### Findings
- [important] plugins/openspec/hooks/deliver-check.mjs:2976 — [6] No test expected a citation from any hunk but a file's first; `review-1 AC-6 citation: a citation added in a second hunk of a file is refused` (release-note.test.mjs) now does, and mutation M9 is recorded red. · fixed in cb090d3ed4cf694dd13981b75f7b30006cc16b29
- [nit] plugins/openspec/hooks/deliver-check.mjs:2976 — [3] No test held that the no-newline marker stays out of a hunk's text; `review-1 AC-6 citation: a wrapped citation across the no-newline marker is refused` now does, and mutation M10 is recorded red. · fixed in cb090d3ed4cf694dd13981b75f7b30006cc16b29
- [nit] plugins/openspec/hooks/deliver-check.mjs:3008 — [3] A failing `ls-tree` still has no test (declared in H-5 and evidence limit b): a change that turned that failure into an empty answer would skip the unreadable file and leave the suite green; the code today throws, so this is a note only.
- [praise] plugins/openspec/hooks/release-note.test.mjs:1670 — T22 injects the runner, so the status 0 with ENOBUFS case goes red on any platform when `&& !r.error` is removed, and it also asserts that a clean status 0 still returns the text.

In-scope surfaces: plugins/openspec (devkit-openspec hooks: `repoReader.file` in `deliver-check.mjs` and test T22), change records.

Blocking gaps (8-10 without a plan): 0

Seams checked (by reading; mutation runs by this reviewer: 0, no test was run):
- `repoReader.file` refuses a result with `error` -> T22 (`AC-1 reader: a git show result that carries an error is no file text, whatever its status`); red before the fix and under M11 (158 tests, 157 pass, 1 fail, recorded in `proof/`)
- `repoReader.file` answers null -> release state error in `citationsOf` -> T1 and T2 (real git, file over the buffer). The path through `ls-tree` to the error is unchanged by the fix. Under macOS these reach it by status null; the status 0 variant is pinned at the reader by T22
- a clean status 0 still returns the text -> second assertion of T22

### Well covered
- The bug fix has a literal reproduction of the result shape (status 0, `ENOBUFS`, output in `stdout`), shown red on the reader before the fix. The runner is replaced through `useGit` and restored in `finally`, so the assertion is on what `repoReader.file` does with an external response, not on the mock.

### Notes
- No Linux run has happened since the fix (evidence limit f); only the pull request's CI can show the four over-buffer tests green there.
- The other reads of the change (`read` in `citationsOf`) already test `r.error`; the fix adds no other condition.
- The merge of origin/main (train 139) is not this change's work; in `release-note.test.mjs` the range adds only T22 and its import.
- The recorded runs (447 of 447 on fake and real git, own-files gate 5028 of 5028 on ba9d64b1) were read from `proof/`, not re-run.
- No new gap, mock-only test, fragile test or impossible fixture found in what changed.

### Summary
- 3 findings (0 blocking, 1 important, 2 nit) + 1 praise; open: F3; fixed: F1, F2; refuted: none
